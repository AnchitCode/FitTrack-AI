/**
 * nutritionController.js — Phase 3C
 *
 * Handles nutrition target API endpoints:
 *   GET  /api/nutrition/targets        → get active target
 *   POST /api/nutrition/recalculate    → generate or regenerate target
 *   GET  /api/nutrition/today-progress → today's intake vs target
 */

const NutritionTarget = require("../models/NutritionTarget");
const UserFitnessProfile = require("../models/UserFitnessProfile");
const { getCurrentWeight } = require("../services/progressService");
const { generateNutritionTarget } = require("../services/nutritionEngine");
const { runSafetyChecks } = require("../services/safetyChecks");
const { getDailyNutritionTotals } = require("../services/progressService");

/**
 * GET /api/nutrition/targets
 * Returns the user's active nutrition target (or null if none exists).
 */
async function getTargets(req, res) {
  const target = await NutritionTarget.findOne({
    userId: req.user.id,
    isActive: true,
  });

  return res.json({ target: target || null });
}

/**
 * POST /api/nutrition/recalculate
 * Generates a new nutrition target from the user's fitness profile.
 * Deactivates any existing active target first.
 *
 * Prerequisites:
 *   - Onboarding must be completed
 *   - User must be 18+ (safety gate)
 */
async function recalculate(req, res) {
  // 1. Load fitness profile
  const profile = await UserFitnessProfile.findOne({ userId: req.user.id });
  if (!profile) {
    return res.status(404).json({ message: "Fitness profile not found. Complete onboarding first." });
  }
  if (profile.onboarding.status !== "completed") {
    return res.status(400).json({ message: "Complete onboarding before generating nutrition targets." });
  }

  // 2. Get current weight (authoritative source: WeightLog, fallback: baseline)
  let weightKg = await getCurrentWeight(req.user.id);
  if (!weightKg) {
    weightKg = profile.baselineWeightKg;
  }
  if (!weightKg) {
    return res.status(400).json({ message: "No weight data available. Please log your weight first." });
  }

  // 3. Compute age
  const age = profile.age; // Virtual from dateOfBirth
  if (age == null) {
    return res.status(400).json({ message: "Date of birth is required for nutrition target calculation." });
  }

  // 4. Map gender to sex for calculations
  const sex = profile.gender === "female" ? "female" : profile.gender === "male" ? "male" : "other";

  // 5. Run safety checks
  const safety = runSafetyChecks({
    age,
    sex,
    heightCm: profile.heightCm,
    weightKg,
    goal: profile.fitnessGoal,
    healthConditions: profile.healthConditions || [],
  });

  if (!safety.allowed) {
    return res.status(400).json({
      message: "Cannot generate nutrition targets due to safety constraints.",
      errors: safety.errors,
      warnings: safety.warnings,
    });
  }

  // 6. Generate nutrition target
  const result = generateNutritionTarget({
    weightKg,
    heightCm: profile.heightCm,
    age,
    sex,
    activityLevel: profile.activityLevel,
    goal: profile.fitnessGoal,
  });

  if (!result.success) {
    return res.status(400).json({ message: result.error });
  }

  // 7. Deactivate existing active target (transaction-safe order)
  await NutritionTarget.updateMany(
    { userId: req.user.id, isActive: true },
    { $set: { isActive: false, deactivatedAt: new Date() } }
  );

  // 8. Create new active target
  const newTarget = await NutritionTarget.create({
    userId: req.user.id,
    isActive: true,
    ...result.data,
  });

  // 9. Update planSetup flag
  if (!profile.planSetup.nutritionTargetReady) {
    profile.planSetup.nutritionTargetReady = true;
    await profile.save();
  }

  return res.status(201).json({
    target: newTarget,
    warnings: [...(safety.warnings || []), ...(result.warnings || [])],
    message: "Nutrition targets calculated successfully.",
  });
}

/**
 * GET /api/nutrition/today-progress
 * Returns today's intake totals alongside the active target.
 */
async function todayProgress(req, res) {
  const [target, totals] = await Promise.all([
    NutritionTarget.findOne({ userId: req.user.id, isActive: true }),
    getDailyNutritionTotals(req.user.id),
  ]);

  return res.json({
    target: target || null,
    consumed: totals,
  });
}

module.exports = { getTargets, recalculate, todayProgress };
