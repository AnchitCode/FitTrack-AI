const crypto = require("crypto");
const { AIProviderFactory, AIProviderError } = require("./aiProvider");
const { EXPLANATION_RESPONSE_SCHEMA, PROPOSAL_RESPONSE_SCHEMA } = require("./aiResponseSchemas");
const AIProposal = require("../models/AIProposal");
const AIProposalEvent = require("../models/AIProposalEvent");
const { validateProposal } = require("./proposalValidator");
const UserFitnessProfile = require("../models/UserFitnessProfile");
const WorkoutPlan = require("../models/WorkoutPlan");
const NutritionTarget = require("../models/NutritionTarget");
const WeeklyReview = require("../models/WeeklyReview");
const { adapter, GLOBAL_CONCURRENCY } = require("../middleware/aiRateLimiter");

const PROMPT_VERSION = "1.0";

function generatePrompt(review, profile, type) {
  const isExplain = type === "explain";

  // Sanitize review data: strip any fields that could leak PII
  const safeReview = {
    nutrition: review.nutrition || {},
    workouts: review.workouts || {},
    weight: review.weight || {},
    vision: review.vision || {}
  };

  if (isExplain) {
    return `
You are FitTrack AI, a strict, deterministic fitness advisory coach.
Your job is to analyze the user's Weekly Review and provide a structured explanation JSON.

USER PROFILE: Goal: ${profile.goal}, Experience: ${profile.experienceLevel}
WEEKLY REVIEW:
Nutrition: ${JSON.stringify(safeReview.nutrition)}
Workouts: ${JSON.stringify(safeReview.workouts)}
Weight: ${JSON.stringify(safeReview.weight)}
Vision: ${JSON.stringify(safeReview.vision)}

RULES:
1. Output MUST be valid JSON.
2. Return an object with EXACTLY these keys: "summary", "positives", "concerns", "nextStep", "disclaimer".
3. "summary" must be a string (max 500 chars).
4. "positives" must be an array of 1-3 short strings (max 250 chars each).
5. "concerns" must be an array of 1-3 short strings (max 250 chars each).
6. "nextStep" must be a string (max 300 chars).
7. "disclaimer" must be a string (max 250 chars).
8. Do not include any other keys.
`;
  }

  return `
You are FitTrack AI, a strict, deterministic fitness advisory coach.
Your job is to analyze the user's Weekly Review and provide a structured JSON response for a ${type}.

USER PROFILE: Goal: ${profile.goal}, Experience: ${profile.experienceLevel}
WEEKLY REVIEW:
Nutrition: ${JSON.stringify(safeReview.nutrition)}
Workouts: ${JSON.stringify(safeReview.workouts)}
Weight: ${JSON.stringify(safeReview.weight)}
Vision: ${JSON.stringify(safeReview.vision)}

RULES:
1. Output MUST be valid JSON.
2. Provide an "explanation" object with EXACTLY these keys: "summary", "positives", "concerns", "nextStep", "disclaimer".
   - "summary" is a string (max 500 chars).
   - "positives" is an array of 1-3 short strings (max 250 chars each).
   - "concerns" is an array of 1-3 short strings (max 250 chars each).
   - "nextStep" is a string (max 300 chars).
   - "disclaimer" is a string (max 250 chars).
3. Provide a "proposalType" which MUST be exactly one of: "workout_adjustment", "nutrition_recalculation".
4. Provide a "proposedChanges" array of objects.
   - Each object MUST have an "operation" from this exact list:
     ["REPLACE_EXERCISE", "ADJUST_SETS", "ADJUST_REPS", "MOVE_WORKOUT_DAY", "REPEAT_PLAN_WEEK", "TRIGGER_NUTRITION_RECALCULATION"]
   - Each object MUST have a "payload" object with specific arguments for that operation.
5. If you suggest a nutrition change, ONLY use TRIGGER_NUTRITION_RECALCULATION with a payload { "reason": string }.
6. Only return one resource type per proposal.

FORMAT EXPECTED:
{
  "explanation": { "summary": "...", "positives": ["..."], "concerns": ["..."], "nextStep": "...", "disclaimer": "..." },
  "proposalType": "...",
  "proposedChanges": [ { "operation": "...", "payload": { ... } } ]
}
`;
}

// Ensure AI_ENABLED is enforced
function checkAiEnabled() {
  if (process.env.AI_ENABLED !== "true") {
    throw new AIProviderError("ai_disabled", 503);
  }
}

async function generateAIProposal(userId, reviewId, type, generationRequestId) {
  checkAiEnabled();

  const review = await WeeklyReview.findById(reviewId);
  if (!review || review.userId.toString() !== userId.toString()) {
    throw new Error("Review not found or unauthorized.");
  }

  const activeGenerationKey = `${userId.toString()}_${reviewId.toString()}_${type}`;

  // 1. Stuck recovery: If an existing generating placeholder is expired, fail it explicitly.
  const stuckProposals = await AIProposal.find({
    userId,
    activeGenerationKey,
    status: "generating",
    leaseExpiresAt: { $lt: new Date() }
  });

  for (const stuck of stuckProposals) {
    stuck.status = "failed_generation";
    stuck.activeGenerationKey = null;
    stuck.providerMetadata = { resultStatus: "error", error: "generation_timeout" };
    await stuck.save();

    await AIProposalEvent.create({
      proposalId: stuck._id,
      userId,
      eventType: "GENERATION_FAILED",
      details: { error: "generation_timeout" }
    });
  }

  // 2. Atomic placeholder insertion to prevent concurrent provider calls
  let placeholder;
  try {
    const profile = await UserFitnessProfile.findOne({ userId });
    const expiresAt = new Date(Date.now() + (process.env.AI_PROPOSAL_EXPIRY_HOURS || 72) * 60 * 60 * 1000);
    const leaseExpiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minute lease

    placeholder = await AIProposal.create({
      userId,
      reviewId,
      proposalType: type,
      generationRequestId,
      activeGenerationKey,
      ownerRequestId: generationRequestId,
      leaseExpiresAt,
      profileUpdatedAt: profile.updatedAt,
      expiresAt,
      status: "generating"
    });
  } catch (err) {
    if (err.code === 11000) {
      // It's either a duplicate generationRequestId OR a duplicate activeGenerationKey.
      const existingReq = await AIProposal.findOne({ userId, generationRequestId });
      if (existingReq) {
        if (existingReq.status === "pending") {
          return { success: true, proposal: existingReq }; // Idempotent success
        }
        if (existingReq.status === "generating") {
          throw new Error("A proposal generation is already in progress.");
        }
      }

      const existingActive = await AIProposal.findOne({ userId, activeGenerationKey });
      if (existingActive) {
        throw new Error("There is already a pending proposal for this review and type.");
      }
      throw new Error("Duplicate request or active proposal exists.");
    }
    throw err;
  }

  // 3. We hold the lock. Now gather full data.
  const profile = await UserFitnessProfile.findOne({ userId });
  const workoutPlan = await WorkoutPlan.findOne({ userId, isActive: true });
  const nutritionTarget = await NutritionTarget.findOne({ userId, isActive: true });

  await AIProposalEvent.create({
    proposalId: placeholder._id,
    userId,
    eventType: "GENERATION_STARTED",
    details: { reviewId, type, generationRequestId }
  });

  const provider = AIProviderFactory.getProvider();
  const prompt = generatePrompt(review, profile, type);

  const ownerToken = crypto.randomUUID();
  let providerResult;
  let lockAcquired = false;
  try {
    // Acquire Global Semaphore
    lockAcquired = await adapter.acquireGlobalLock(ownerToken, GLOBAL_CONCURRENCY);
    if (!lockAcquired) {
      throw new AIProviderError("Global concurrency limit reached", 429);
    }

    providerResult = await provider.generate(prompt, { responseSchema: PROPOSAL_RESPONSE_SCHEMA });
  } catch (err) {
    // Release active-lock on failure
    placeholder.status = "failed_generation";
    placeholder.activeGenerationKey = null;
    placeholder.providerMetadata = { resultStatus: "error", error: err.message };
    await placeholder.save();

    await AIProposalEvent.create({ proposalId: placeholder._id, userId, eventType: "GENERATION_FAILED", details: { error: err.message } });
    throw err;
  } finally {
    if (lockAcquired) {
      await adapter.releaseGlobalLock(ownerToken);
    }
  }

  // Validate Lease
  const latestPlaceholder = await AIProposal.findById(placeholder._id);
  if (!latestPlaceholder || latestPlaceholder.ownerRequestId !== generationRequestId) {
    throw new Error("Lost lease ownership.");
  }
  if (latestPlaceholder.leaseExpiresAt < new Date()) {
    throw new Error("Lease expired before provider responded.");
  }

  const aiOutput = providerResult.data;
  const validation = validateProposal(aiOutput);

  if (!validation.isValid) {
    latestPlaceholder.status = "failed_validation";
    latestPlaceholder.activeGenerationKey = null; // Free lock
    latestPlaceholder.providerMetadata = providerResult.metadata;
    await latestPlaceholder.save();

    await AIProposalEvent.create({ proposalId: latestPlaceholder._id, userId, eventType: "VALIDATION_FAILED", details: { errors: validation.errors } });
    throw new Error(`AI output failed validation: ${validation.errors.join(", ")}`);
  }

  // Populate placeholder with generated data
  latestPlaceholder.workoutPlanId = workoutPlan ? workoutPlan._id : null;
  latestPlaceholder.workoutPlanVersion = workoutPlan ? workoutPlan.version : null;
  latestPlaceholder.nutritionTargetId = nutritionTarget ? nutritionTarget._id : null;
  latestPlaceholder.nutritionTargetVersion = nutritionTarget ? nutritionTarget.version : null;

  latestPlaceholder.reviewCalculationVersion = review.calculationVersion || null;
  latestPlaceholder.reviewGeneratedAt = review.createdAt || null;

  latestPlaceholder.explanation = aiOutput.explanation;
  latestPlaceholder.proposedChanges = aiOutput.proposedChanges;
  latestPlaceholder.status = "pending";
  // Maintain activeGenerationKey for pending state

  latestPlaceholder.providerMetadata = {
    ...providerResult.metadata,
    promptVersion: PROMPT_VERSION
  };

  await latestPlaceholder.save();

  await AIProposalEvent.create({
    proposalId: latestPlaceholder._id,
    userId,
    eventType: "GENERATION_COMPLETED",
    details: { generationRequestId, latencyMs: providerResult.metadata.latencyMs }
  });

  return { success: true, proposal: latestPlaceholder };
}

async function generateExplanation(userId, reviewId) {
  checkAiEnabled();

  const review = await WeeklyReview.findById(reviewId);
  if (!review || review.userId.toString() !== userId.toString()) throw new Error("Review not found or unauthorized.");
  const profile = await UserFitnessProfile.findOne({ userId });
  if (!profile) throw new Error("Profile not found.");

  const provider = AIProviderFactory.getProvider();
  const prompt = generatePrompt(review, profile, "explain");

  const ownerToken = crypto.randomUUID();
  let providerResult;
  let lockAcquired = false;
  try {
    lockAcquired = await adapter.acquireGlobalLock(ownerToken, GLOBAL_CONCURRENCY);
    if (!lockAcquired) {
      throw new AIProviderError("Global concurrency limit reached", 429);
    }
    providerResult = await provider.generate(prompt, { responseSchema: EXPLANATION_RESPONSE_SCHEMA });
  } finally {
    if (lockAcquired) {
      await adapter.releaseGlobalLock(ownerToken);
    }
  }

  const aiOutput = providerResult.data;

  // Strict structural check for standalone explanation
  const expectedKeys = ["summary", "positives", "concerns", "nextStep", "disclaimer"];
  if (!aiOutput || typeof aiOutput !== 'object') {
    throw new Error("Invalid explanation format from AI.");
  }

  // Reject unknown fields
  const keys = Object.keys(aiOutput);
  for (const key of keys) {
    if (!expectedKeys.includes(key)) {
      throw new Error(`Explanation contains unknown field: ${key}`);
    }
  }

  // Validate string fields
  const stringFields = { summary: 500, nextStep: 300, disclaimer: 250 };
  for (const [field, maxLen] of Object.entries(stringFields)) {
    if (typeof aiOutput[field] !== 'string') {
      throw new Error(`Explanation missing required string field: ${field}`);
    }
    if (aiOutput[field].length > maxLen) {
      throw new Error(`Explanation field ${field} exceeds ${maxLen} characters.`);
    }
  }

  // Validate array fields
  const arrayFields = { positives: 250, concerns: 250 };
  for (const [field, maxItemLen] of Object.entries(arrayFields)) {
    if (!Array.isArray(aiOutput[field])) {
      throw new Error(`Explanation missing required array field: ${field}`);
    }
    if (aiOutput[field].length > 3) {
      throw new Error(`Explanation field ${field} exceeds 3 items.`);
    }
    for (const item of aiOutput[field]) {
      if (typeof item !== 'string' || item.trim().length === 0) {
        throw new Error(`Explanation array ${field} contains invalid item.`);
      }
      if (item.length > maxItemLen) {
        throw new Error(`Explanation array ${field} item exceeds ${maxItemLen} characters.`);
      }
    }
  }

  // Do not persist explanations. Just return the validated object and metadata.
  return {
    success: true,
    explanation: aiOutput,
    metadata: providerResult.metadata
  };
}

module.exports = {
  generateAIProposal,
  generateExplanation,
  generatePrompt
};
