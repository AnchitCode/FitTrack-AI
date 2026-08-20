/**
 * goalTargetController.js
 *
 * Endpoints:
 *   GET  /api/goal-target/active    → active goal target with live recalculated timeline
 *   POST /api/goal-target/generate  → generate/regenerate goal target from fitness profile
 *   GET  /api/goal-target/progress  → progress summary
 */

const GoalTarget = require("../models/GoalTarget");
const UserFitnessProfile = require("../models/UserFitnessProfile");
const WeightLog = require("../models/WeightLog");
const { getCurrentWeight } = require("../services/progressService");
const { calculateGoalTarget, recalculateTimeline, calculateObservedRate } = require("../services/goalTargetEngine");

/**
 * GET /api/goal-target/active
 * Returns the user's active goal target with live-recalculated timeline.
 */
async function getActiveGoalTarget(req, res) {
  const goalTarget = await GoalTarget.findOne({ userId: req.user.id, isActive: true });

  if (!goalTarget) {
    return res.json({ goalTarget: null, message: "No active goal target." });
  }

  // Live recalculation with latest weight data
  const liveData = await getLiveTimelineData(req.user.id, goalTarget);

  return res.json({
    goalTarget: {
      ...goalTarget.toObject(),
      live: liveData,
    },
  });
}

/**
 * POST /api/goal-target/generate
 * Generates a new goal target from the user's fitness profile.
 * Deactivates existing active target first.
 */
async function generateGoalTarget(req, res) {
  const profile = await UserFitnessProfile.findOne({ userId: req.user.id });
  if (!profile) {
    return res.status(404).json({ message: "Fitness profile not found. Complete onboarding first." });
  }
  if (profile.onboarding.status !== "completed") {
    return res.status(400).json({ message: "Complete onboarding before generating a goal target." });
  }

  // Get current weight
  let weightKg = await getCurrentWeight(req.user.id);
  if (!weightKg) weightKg = profile.baselineWeightKg;
  if (!weightKg) {
    return res.status(400).json({ message: "No weight data available. Please log your weight first." });
  }

  // Calculate goal target
  const result = calculateGoalTarget({
    currentWeightKg: weightKg,
    targetWeightKg: profile.targetWeightKg,
    fitnessGoal: profile.fitnessGoal,
  });

  if (!result.success) {
    return res.status(400).json({ message: result.error });
  }

  // Check if an identical active target already exists
  const existing = await GoalTarget.findOne({ userId: req.user.id, isActive: true });
  if (existing && !req.body.forceRegenerate) {
    // Check if the target is effectively the same
    if (
      existing.goalType === result.data.goalType &&
      existing.targetWeightKg === result.data.targetWeightKg &&
      Math.abs(existing.startWeightKg - result.data.startWeightKg) < 1
    ) {
      return res.json({
        goalTarget: existing,
        isExisting: true,
        message: "Active goal target is already up-to-date.",
      });
    }
  }

  // Deactivate existing
  if (existing) {
    existing.isActive = false;
    existing.status = "superseded";
    existing.deactivatedAt = new Date();
    await existing.save();
  }

  // Create new active target
  const newTarget = await GoalTarget.create({
    userId: req.user.id,
    isActive: true,
    ...result.data,
    currentWeightKg: weightKg,
  });

  return res.status(201).json({
    goalTarget: newTarget,
    message: "Goal target generated successfully.",
  });
}

/**
 * GET /api/goal-target/progress
 * Returns a progress summary with live recalculated timeline.
 */
async function getGoalProgress(req, res) {
  const goalTarget = await GoalTarget.findOne({ userId: req.user.id, isActive: true });

  if (!goalTarget) {
    return res.json({ progress: null, message: "No active goal target." });
  }

  const liveData = await getLiveTimelineData(req.user.id, goalTarget);

  return res.json({
    progress: {
      goalType: goalTarget.goalType,
      fitnessGoal: goalTarget.fitnessGoal,
      startWeightKg: goalTarget.startWeightKg,
      targetWeightKg: goalTarget.targetWeightKg,
      startDate: goalTarget.startDate,
      hasTimeline: goalTarget.hasTimeline,
      ...liveData,
    },
  });
}

/**
 * Internal: Get live timeline data using latest weight logs.
 */
async function getLiveTimelineData(userId, goalTarget) {
  const currentWeight = await getCurrentWeight(userId);
  if (!currentWeight) {
    return {
      currentWeightKg: goalTarget.startWeightKg,
      observedRatePerWeek: null,
      updatedEstimatedWeeks: goalTarget.estimatedWeeks,
      updatedTargetDate: goalTarget.estimatedTargetDate,
      progressPct: 0,
      goalAchieved: false,
    };
  }

  // Get weight logs for observed rate calculation (last 60 days)
  const since = new Date();
  since.setDate(since.getDate() - 60);
  const weightLogs = await WeightLog.find({
    userId,
    date: { $gte: since },
  }).sort({ date: 1 });

  const observedRate = calculateObservedRate(
    weightLogs.map((l) => ({ weight: l.weight, date: l.date }))
  );

  const timeline = recalculateTimeline({
    currentWeightKg: currentWeight,
    targetWeightKg: goalTarget.targetWeightKg,
    goalType: goalTarget.goalType,
    observedRatePerWeek: observedRate,
    startDate: goalTarget.startDate,
    startWeightKg: goalTarget.startWeightKg,
  });

  return {
    currentWeightKg: currentWeight,
    ...timeline,
  };
}

module.exports = { getActiveGoalTarget, generateGoalTarget, getGoalProgress };
