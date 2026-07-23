/**
 * Progress Service — Phase 3A Stub
 *
 * Shared functions for retrieving current user metrics.
 * Full implementation will be completed in Phase 3E.
 *
 * IMPORTANT — TDEE / Exercise-Calorie Policy (V1):
 * ─────────────────────────────────────────────────
 * 1. Nutrition targets are estimated using BMR × Activity Multiplier.
 *    The activity multiplier already accounts for general exercise level.
 * 2. Logged workout calories (manual + AI Vision) are INFORMATIONAL ONLY.
 *    They are NOT added back to the eating allowance.
 * 3. Dashboard shows "Consumed / Target", NOT "Target + Burned − Consumed".
 * 4. This policy prevents exercise calories from being counted twice.
 */

const WeightLog = require("../models/WeightLog");

/**
 * Get the user's current weight from the latest valid WeightLog entry.
 * This is the AUTHORITATIVE source for current weight.
 * UserFitnessProfile only stores baselineWeightKg (snapshot at onboarding).
 *
 * @param {string} userId
 * @returns {Promise<number|null>} weight in kg, or null if no logs exist
 */
async function getCurrentWeight(userId) {
  const latest = await WeightLog.findOne({ userId }).sort({ date: -1 });
  if (!latest || latest.weight == null || !isFinite(latest.weight)) {
    return null;
  }
  return Number(latest.weight);
}

/**
 * Get today's total nutrition intake for a user.
 * Uses server-local time boundaries (timezone support added in Phase 3B).
 *
 * @param {string} userId
 * @returns {Promise<{ calories: number, protein: number, carbs: number, fat: number }>}
 */
async function getDailyNutritionTotals(userId) {
  const FoodLog = require("../models/FoodLog");
  const { getDayRange } = require("./dateUtils");

  const { start, end } = getDayRange(new Date());
  const logs = await FoodLog.find({ userId, date: { $gte: start, $lte: end } });

  return {
    calories: logs.reduce((sum, l) => sum + (l.calories || 0), 0),
    protein: logs.reduce((sum, l) => sum + (l.macros?.protein || 0), 0),
    carbs: logs.reduce((sum, l) => sum + (l.macros?.carbs || 0), 0),
    fat: logs.reduce((sum, l) => sum + (l.macros?.fat || 0), 0),
  };
}

module.exports = {
  getCurrentWeight,
  getDailyNutritionTotals,
};
