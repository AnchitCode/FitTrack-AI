/**
 * goalTargetEngine.js
 *
 * Pure, deterministic functions for calculating goal targets and timelines.
 * No database calls — takes inputs, returns outputs.
 *
 * IMPORTANT:
 * - All durations and dates are ESTIMATES, labelled as such.
 * - Rate constants are conservative and evidence-based.
 * - Dynamic recalculation uses observed rate from WeightLog data.
 * - AI/LLM may explain results but must NOT calculate core numbers.
 */

const { safeRound, safeDivide } = require("./safeMath");

// ── Goal Type Classification ──

const GOAL_TYPE_MAP = {
  lose_weight: "lose",
  build_muscle: "gain",
  improve_endurance: "maintain", // endurance goals track performance, not weight
  maintain_fitness: "maintain",
  general_health: "maintain",
};

// ── Target Progress Rates (kg/week) ──
// Conservative, evidence-based ranges

const TARGET_RATES = {
  lose: { min: 0.25, max: 0.5, default: 0.35 },
  gain: { min: 0.15, max: 0.3, default: 0.2 },
  maintain: { min: 0, max: 0, default: 0 },
};

/**
 * Classify the goal type from the fitness goal string.
 *
 * @param {string} fitnessGoal - e.g. "lose_weight", "build_muscle"
 * @param {number} currentWeightKg
 * @param {number|null} targetWeightKg
 * @returns {string} "lose" | "gain" | "maintain"
 */
function classifyGoalType(fitnessGoal, currentWeightKg, targetWeightKg) {
  // If target weight is set, use direction to determine type
  if (targetWeightKg != null && currentWeightKg != null && isFinite(targetWeightKg) && isFinite(currentWeightKg)) {
    const diff = targetWeightKg - currentWeightKg;
    if (Math.abs(diff) < 0.5) return "maintain"; // less than 0.5 kg = effectively maintenance
    if (diff < 0) return "lose";
    if (diff > 0) return "gain";
  }

  // Fall back to goal mapping
  return GOAL_TYPE_MAP[fitnessGoal] || "maintain";
}

/**
 * Calculate the initial goal target from profile data.
 *
 * @param {Object} params
 * @param {number} params.currentWeightKg
 * @param {number|null} params.targetWeightKg
 * @param {string} params.fitnessGoal
 * @param {Date|string} [params.startDate] - defaults to now
 * @returns {{ success: true, data: Object } | { success: false, error: string }}
 */
function calculateGoalTarget({ currentWeightKg, targetWeightKg, fitnessGoal, startDate }) {
  if (!currentWeightKg || !isFinite(currentWeightKg) || currentWeightKg <= 0) {
    return { success: false, error: "Valid current weight is required." };
  }

  const goalType = classifyGoalType(fitnessGoal, currentWeightKg, targetWeightKg);
  const rateConfig = TARGET_RATES[goalType];
  const ratePerWeek = rateConfig.default;

  const start = startDate ? new Date(startDate) : new Date();
  const startDateStr = formatDateStr(start);

  // For maintenance goals or no target weight, there's no timeline
  if (goalType === "maintain" || targetWeightKg == null || !isFinite(targetWeightKg)) {
    return {
      success: true,
      data: {
        goalType,
        fitnessGoal,
        startWeightKg: safeRound(currentWeightKg, 1),
        targetWeightKg: targetWeightKg != null ? safeRound(targetWeightKg, 1) : null,
        weightDiffKg: 0,
        ratePerWeekKg: 0,
        estimatedWeeks: null,
        estimatedTargetDate: null,
        startDate: startDateStr,
        hasTimeline: false,
      },
    };
  }

  const weightDiff = safeRound(targetWeightKg - currentWeightKg, 1);
  const absWeightDiff = Math.abs(weightDiff);

  // Validate direction matches goal
  if (goalType === "lose" && weightDiff > 0) {
    return { success: false, error: "Target weight is higher than current weight for a weight loss goal." };
  }
  if (goalType === "gain" && weightDiff < 0) {
    return { success: false, error: "Target weight is lower than current weight for a weight gain goal." };
  }

  // Calculate estimated duration
  const estimatedWeeks = ratePerWeek > 0 ? Math.ceil(absWeightDiff / ratePerWeek) : null;

  // Calculate estimated target date
  let estimatedTargetDate = null;
  if (estimatedWeeks != null) {
    const targetDate = new Date(start);
    targetDate.setDate(targetDate.getDate() + estimatedWeeks * 7);
    estimatedTargetDate = formatDateStr(targetDate);
  }

  return {
    success: true,
    data: {
      goalType,
      fitnessGoal,
      startWeightKg: safeRound(currentWeightKg, 1),
      targetWeightKg: safeRound(targetWeightKg, 1),
      weightDiffKg: weightDiff,
      ratePerWeekKg: ratePerWeek,
      estimatedWeeks,
      estimatedTargetDate,
      startDate: startDateStr,
      hasTimeline: true,
    },
  };
}

/**
 * Recalculate the timeline based on actual observed progress.
 *
 * @param {Object} params
 * @param {number} params.currentWeightKg - latest measured weight
 * @param {number} params.targetWeightKg
 * @param {string} params.goalType - "lose" | "gain" | "maintain"
 * @param {number|null} params.observedRatePerWeek - actual kg/week change from WeightLog trend
 * @param {string} params.startDate - "YYYY-MM-DD"
 * @param {number} params.startWeightKg - original starting weight
 * @returns {Object} updated timeline data
 */
function recalculateTimeline({ currentWeightKg, targetWeightKg, goalType, observedRatePerWeek, startDate, startWeightKg }) {
  if (goalType === "maintain" || targetWeightKg == null) {
    return {
      remainingKg: 0,
      totalChangeKg: safeRound((currentWeightKg || 0) - (startWeightKg || 0), 1),
      observedRatePerWeek: safeRound(observedRatePerWeek, 2),
      updatedEstimatedWeeks: null,
      updatedTargetDate: null,
      progressPct: null,
      hasTimeline: false,
    };
  }

  const remainingKg = safeRound(Math.abs(targetWeightKg - currentWeightKg), 1);
  const totalDiffKg = Math.abs(targetWeightKg - startWeightKg);
  const totalChangeKg = safeRound(currentWeightKg - startWeightKg, 1);
  const progressPct = totalDiffKg > 0 ? safeRound(((totalDiffKg - remainingKg) / totalDiffKg) * 100, 0) : 0;

  // Check if goal is achieved
  if (remainingKg < 0.5) {
    return {
      remainingKg: 0,
      totalChangeKg,
      observedRatePerWeek: safeRound(observedRatePerWeek, 2),
      updatedEstimatedWeeks: 0,
      updatedTargetDate: formatDateStr(new Date()),
      progressPct: 100,
      goalAchieved: true,
      hasTimeline: true,
    };
  }

  // Use observed rate if available and meaningful, otherwise fall back to default
  let effectiveRate = TARGET_RATES[goalType]?.default || 0.25;
  if (observedRatePerWeek != null && isFinite(observedRatePerWeek) && Math.abs(observedRatePerWeek) > 0.05) {
    effectiveRate = Math.abs(observedRatePerWeek);
  }

  const updatedEstimatedWeeks = effectiveRate > 0 ? Math.ceil(remainingKg / effectiveRate) : null;

  let updatedTargetDate = null;
  if (updatedEstimatedWeeks != null) {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + updatedEstimatedWeeks * 7);
    updatedTargetDate = formatDateStr(targetDate);
  }

  return {
    remainingKg,
    totalChangeKg,
    observedRatePerWeek: safeRound(observedRatePerWeek, 2),
    updatedEstimatedWeeks,
    updatedTargetDate,
    progressPct,
    goalAchieved: false,
    hasTimeline: true,
  };
}

/**
 * Calculate observed rate of weight change per week from weight logs.
 *
 * Uses the last N weeks of data, computing the linear trend.
 *
 * @param {Array<{ weight: number, date: Date|string }>} weightLogs - sorted by date ascending
 * @param {number} [minEntries=3] - minimum entries needed for a meaningful rate
 * @returns {number|null} kg/week (positive = gaining, negative = losing)
 */
function calculateObservedRate(weightLogs, minEntries = 3) {
  if (!Array.isArray(weightLogs) || weightLogs.length < minEntries) return null;

  // Use first and last entries over the time span
  const first = weightLogs[0];
  const last = weightLogs[weightLogs.length - 1];

  const firstDate = new Date(first.date);
  const lastDate = new Date(last.date);
  const daysDiff = (lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24);

  if (daysDiff < 7) return null; // Need at least 1 week of data

  const weightChange = last.weight - first.weight;
  const weeksDiff = daysDiff / 7;

  return safeDivide(weightChange, weeksDiff);
}

// ── Helpers ──

function formatDateStr(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

module.exports = {
  classifyGoalType,
  calculateGoalTarget,
  recalculateTimeline,
  calculateObservedRate,
  TARGET_RATES,
  GOAL_TYPE_MAP,
};
