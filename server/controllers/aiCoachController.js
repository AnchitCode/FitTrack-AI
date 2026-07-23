const mongoose = require("mongoose");
const crypto = require("crypto");
const { generateAIProposal, generateExplanation } = require("../services/aiCoachEngine");
const { AIProviderError } = require("../services/aiProvider");
const AIProposal = require("../models/AIProposal");
const AIProposalEvent = require("../models/AIProposalEvent");
const WorkoutPlan = require("../models/WorkoutPlan");
const NutritionTarget = require("../models/NutritionTarget");
const UserFitnessProfile = require("../models/UserFitnessProfile");
const WeeklyReview = require("../models/WeeklyReview");

const { generateNutritionTarget } = require("../services/nutritionEngine");
const { generateWorkoutPlan } = require("../services/planEngine");
const { getAIStatusForUser } = require("../services/aiAccessService");

exports.getAIStatus = (req, res) => {
  const status = getAIStatusForUser(req.user);
  res.status(200).json(status);
};

function handleError(err, res, next) {
  if (err instanceof AIProviderError) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  const badRequestMessages = [
    "Proposal not found", "Only pending proposals", "Proposal has expired",
    "Proposal is stale", "has changed since proposal generation",
    "Duplicate request", "Idempotency-Key", "already in progress"
  ];

  if (badRequestMessages.some(m => err.message.includes(m))) {
     return res.status(400).json({ message: err.message });
  }

  next(err);
}

// Helper to atomically expire if needed
async function expireIfNeeded(proposal, session) {
  if (proposal.status === "pending" && proposal.expiresAt < new Date()) {
     proposal.status = "expired";
     proposal.activeGenerationKey = null; // Clear lock
     await proposal.save({ session });
     await AIProposalEvent.create([{
       proposalId: proposal._id,
       userId: proposal.userId,
       eventType: "EXPIRED"
     }], { session });
     return true;
  }
  return false;
}

exports.explainReview = async (req, res, next) => {
  try {
    const { reviewId } = req.body;
    if (!reviewId) return res.status(400).json({ message: "reviewId is required." });

    const result = await generateExplanation(req.user.id, reviewId);
    res.status(200).json({ explanation: result.explanation, metadata: result.metadata });
  } catch (err) {
    handleError(err, res, next);
  }
};

exports.generateProposal = async (req, res, next) => {
  try {
    const { reviewId } = req.body;
    const type = req.body.proposalType || req.body.type;
    const generationRequestId = req.headers['idempotency-key'] || req.body.generationRequestId;

    if (!reviewId) return res.status(400).json({ message: "reviewId is required." });
    if (!type) return res.status(400).json({ message: "type or proposalType is required." });
    if (!generationRequestId) return res.status(400).json({ message: "Idempotency-Key header or generationRequestId is required." });

    const result = await generateAIProposal(req.user.id, reviewId, type, generationRequestId);
    res.status(200).json(result.proposal);
  } catch (err) {
    handleError(err, res, next);
  }
};

exports.getProposals = async (req, res, next) => {
  try {
    const proposals = await AIProposal.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.status(200).json(proposals);
  } catch (err) {
    next(err);
  }
};

exports.getProposalById = async (req, res, next) => {
  try {
    const proposal = await AIProposal.findOne({ _id: req.params.id, userId: req.user.id });
    if (!proposal) return res.status(404).json({ message: "Proposal not found." });

    // We can do an atomic check on fetch to clean up expired ones
    if (await expireIfNeeded(proposal)) {
      // it was expired just now
    }

    res.status(200).json(proposal);
  } catch (err) {
    next(err);
  }
};

exports.previewProposal = async (req, res, next) => {
  try {
    const proposal = await AIProposal.findOne({ _id: req.params.id, userId: req.user.id });
    if (!proposal) return res.status(404).json({ message: "Proposal not found." });

    if (await expireIfNeeded(proposal)) {
       return res.status(400).json({ message: "Proposal has expired." });
    }

    if (proposal.status !== "pending") {
      return res.status(400).json({ message: `Cannot preview proposal in state: ${proposal.status}` });
    }

    // Determine staleness
    const profile = await UserFitnessProfile.findOne({ userId: req.user.id });
    if (proposal.profileUpdatedAt.getTime() !== profile.updatedAt.getTime()) {
       return res.status(400).json({ message: "Proposal is stale due to profile update." });
    }

    const review = await WeeklyReview.findById(proposal.reviewId);
    if (!review || proposal.reviewCalculationVersion !== review.calculationVersion) {
       return res.status(400).json({ message: "Proposal is stale due to WeeklyReview recalculation." });
    }

    const preview = {
      warnings: [],
      diff: proposal.proposedChanges
    };

    if (proposal.proposalType === "workout_adjustment") {
      const currentPlan = await WorkoutPlan.findOne({ _id: proposal.workoutPlanId, userId: req.user.id });
      if (!currentPlan || currentPlan.version !== proposal.workoutPlanVersion) {
        preview.warnings.push("Your workout plan has changed since this proposal was generated.");
      }
    }

    if (proposal.proposalType === "nutrition_recalculation") {
      const currentTarget = await NutritionTarget.findOne({ _id: proposal.nutritionTargetId, userId: req.user.id });
      if (!currentTarget || currentTarget.version !== proposal.nutritionTargetVersion) {
        preview.warnings.push("Your nutrition target has changed since this proposal was generated.");
      }
    }

    res.status(200).json(preview);
  } catch (err) {
    next(err);
  }
};

exports.rejectProposal = async (req, res, next) => {
  try {
    const proposal = await AIProposal.findOne({ _id: req.params.id, userId: req.user.id });
    if (!proposal) return res.status(404).json({ message: "Proposal not found." });

    // Rejection is state-idempotent without a key
    if (proposal.status === "rejected") {
      return res.status(200).json(proposal);
    }

    if (proposal.status !== "pending") {
       return res.status(400).json({ message: "Only pending proposals can be rejected." });
    }

    proposal.status = "rejected";
    proposal.activeGenerationKey = null; // Explicit clearing
    await proposal.save();

    await AIProposalEvent.create({
      proposalId: proposal._id,
      userId: req.user.id,
      eventType: "REJECTED"
    });

    res.status(200).json(proposal);
  } catch (err) {
    next(err);
  }
};

exports.approveProposal = async (req, res, next) => {
  const approvalRequestId = req.headers['idempotency-key'] || req.body.approvalRequestId;
  if (!approvalRequestId) {
    return res.status(400).json({ message: "Idempotency-Key header or approvalRequestId is required." });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const proposal = await AIProposal.findOne({ _id: req.params.id, userId: req.user.id }).session(session);
    if (!proposal) {
      throw new Error("Proposal not found.");
    }

    // Idempotent retry check inside transaction
    if (proposal.approvalRequestId === approvalRequestId && proposal.status === "approved") {
      await session.commitTransaction();
      session.endSession();
      return res.status(200).json(proposal);
    }

    if (proposal.status !== "pending") {
      throw new Error("Only pending proposals can be approved.");
    }

    if (await expireIfNeeded(proposal, session)) {
      throw new Error("Proposal has expired.");
    }

    const profile = await UserFitnessProfile.findOne({ userId: req.user.id }).session(session);
    if (proposal.profileUpdatedAt.getTime() !== profile.updatedAt.getTime()) {
      proposal.status = "stale";
      proposal.activeGenerationKey = null;
      await proposal.save({ session });
      throw new Error("Proposal is stale due to profile update.");
    }

    const review = await WeeklyReview.findById(proposal.reviewId).session(session);
    if (!review || proposal.reviewCalculationVersion !== review.calculationVersion) {
      proposal.status = "stale";
      proposal.activeGenerationKey = null;
      await proposal.save({ session });
      throw new Error("Proposal is stale due to WeeklyReview recalculation.");
    }

    proposal.approvalRequestId = approvalRequestId;

    let appliedResourceType = null;
    let appliedResourceId = null;
    let appliedVersion = null;

    if (proposal.proposalType === "nutrition_recalculation") {
      const currentTarget = await NutritionTarget.findOne({ _id: proposal.nutritionTargetId, userId: req.user.id }).session(session);
      if (!currentTarget || currentTarget.version !== proposal.nutritionTargetVersion || !currentTarget.isActive) {
        proposal.status = "stale";
        proposal.activeGenerationKey = null;
        await proposal.save({ session });
        throw new Error("Nutrition target has changed since proposal generation.");
      }

      const newTarget = await generateNutritionTarget(req.user.id);

      currentTarget.isActive = false;
      currentTarget.deactivatedAt = new Date();
      await currentTarget.save({ session });

      const savedNewTarget = await newTarget.save({ session });

      appliedResourceType = "nutritionTarget";
      appliedResourceId = savedNewTarget._id;
      appliedVersion = savedNewTarget.version;

    } else if (proposal.proposalType === "workout_adjustment") {
      const currentPlan = await WorkoutPlan.findOne({ _id: proposal.workoutPlanId, userId: req.user.id }).session(session);
      if (!currentPlan || currentPlan.version !== proposal.workoutPlanVersion || !currentPlan.isActive) {
        proposal.status = "stale";
        proposal.activeGenerationKey = null;
        await proposal.save({ session });
        throw new Error("Workout plan has changed since proposal generation.");
      }

      const newPlanObj = currentPlan.toObject();
      delete newPlanObj._id;
      delete newPlanObj.createdAt;
      delete newPlanObj.updatedAt;
      newPlanObj.version = currentPlan.version + 1;
      newPlanObj.isActive = true;
      newPlanObj.generatedFrom = {
        ...newPlanObj.generatedFrom,
        proposalId: proposal._id
      };

      for (const op of proposal.proposedChanges) {
        if (op.operation === "REPLACE_EXERCISE") {
          const day = newPlanObj.days.find(d => d._id && d._id.toString() === op.payload.dayId);
          if (day) {
             const exIndex = day.exercises.findIndex(e => e.id === op.payload.oldExerciseId);
             if (exIndex !== -1) {
                day.exercises[exIndex].id = op.payload.newExerciseId;
             }
          }
        }
      }

      currentPlan.isActive = false;
      currentPlan.deactivatedAt = new Date();
      await currentPlan.save({ session });

      const newPlan = new WorkoutPlan(newPlanObj);
      await newPlan.save({ session });

      appliedResourceType = "workoutPlan";
      appliedResourceId = newPlan._id;
      appliedVersion = newPlan.version;
    }

    proposal.status = "approved";
    proposal.activeGenerationKey = null; // Free lock
    proposal.appliedResourceType = appliedResourceType;
    proposal.appliedResourceId = appliedResourceId;
    proposal.appliedVersion = appliedVersion;

    await proposal.save({ session });

    await AIProposalEvent.create([{
      proposalId: proposal._id,
      userId: req.user.id,
      eventType: "APPROVED",
      details: { approvalRequestId, appliedResourceType, appliedResourceId, appliedVersion }
    }], { session });

    await session.commitTransaction();
    session.endSession();

    res.status(200).json(proposal);

  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    handleError(err, res, next);
  }
};
