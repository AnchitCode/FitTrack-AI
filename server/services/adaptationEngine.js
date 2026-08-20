/**
 * adaptationEngine.js
 *
 * Deterministic engine for generating next-week adjustments
 * based on the weekly review data.
 *
 * RULES (no LLM):
 * - Never auto-change nutrition targets from weight trend alone.
 * - Requires multi-signal analysis: weight trend + nutrition adherence + workout adherence + sufficient data.
 * - If adherence is poor, prioritize improving adherence before adjusting targets.
 * - Workout plans are one-week-at-a-time; never generate a fixed plan for the full journey.
 *
 * Progression Types:
 *   maintain  — keep current targets, fix adherence
 *   progress  — micro-progression (+1 rep or +1 set)
 *   deload    — reduce volume to improve consistency
 *   adjust    — modify targets (only with sufficient data + good adherence)
 */

const { safeRound } = require("./safeMath");

// Thresholds
const THRESHOLDS = {
  workoutAdherenceGoodPct: 80,
  workoutAdherenceModeratePct: 50,
  nutritionAdherenceGoodPct: 70,
  nutritionAdherenceModeratePct: 50,
  activeCalorieAdherenceGoodPct: 70,
  weightTrendOppositeWeeks: 3,       // How many weeks of opposite trend before considering adjustment
  sufficientDataWeeks: 2,            // Minimum weeks of good data before making target adjustments
  maxRepsIncrease: 2,
  maxSetsIncrease: 1,
};

/**
 * Analyze the review and determine what kind of adaptation the next week needs.
 *
 * @param {Object} params
 * @param {Object} params.review - The WeeklyReview document
 * @param {Array} [params.recentReviews] - Last 2-3 reviews for trend analysis
 * @param {Object} params.goalTarget - The GoalTarget document
 * @param {Object} params.currentPlan - The WorkoutPlan document
 * @returns {Object} adaptation recommendations
 */
function analyzeAndAdapt({ review, recentReviews = [], goalTarget, currentPlan }) {
  const result = {
    progressionType: "maintain",
    workoutAdjustments: {
      setsModifier: 0,
      repsModifier: 0,
      exerciseSwaps: [],
      reduceDays: false,
    },
    nutritionRecommendation: null,  // Never auto-change; only recommend
    activeCalorieAdjustment: null,
    reasoning: [],
    weekLabel: null,
  };

  if (!review) {
    result.reasoning.push("No review data available. Maintaining current plan.");
    return result;
  }

  const workouts = review.workouts || {};
  const nutrition = review.nutrition || {};
  const weight = review.weight || {};
  const activeCalories = review.activeCalories || {};
  const goalProgress = review.goalProgress || {};

  // ── 1. Goal achieved check ──
  if (goalProgress.progressStatus === "goal_achieved" || goalTarget?.goalAchieved) {
    result.progressionType = "maintain";
    result.nutritionRecommendation = {
      type: "transition_to_maintenance",
      message: "Goal achieved! Consider transitioning to maintenance targets.",
    };
    result.reasoning.push("Goal achieved — transition to maintenance.");
    return result;
  }

  // ── 2. Assess workout adherence ──
  const workoutAdherence = workouts.strictAdherencePct || 0;
  const workoutDataAvailable = workouts.dataAvailable && workouts.sufficientForRecommendation;

  // ── 3. Assess nutrition adherence ──
  const nutritionAdherence = nutrition.calorieAdherencePct || 0;
  const nutritionDataAvailable = nutrition.dataAvailable && nutrition.sufficientForRecommendation;

  // ── 4. Assess active calorie adherence ──
  const acAdherence = activeCalories.adherencePct || 0;
  const acDataAvailable = activeCalories.dataAvailable;

  // ── 5. Decision tree (priority-ordered) ──

  // 5a. Poor workout adherence → Deload / reduce days
  if (workoutDataAvailable && workoutAdherence < THRESHOLDS.workoutAdherenceModeratePct) {
    result.progressionType = "deload";
    result.workoutAdjustments.reduceDays = true;
    result.workoutAdjustments.repsModifier = -2;
    result.reasoning.push(
      `Workout adherence was ${workoutAdherence}% (below ${THRESHOLDS.workoutAdherenceModeratePct}%). Reducing volume to improve consistency.`
    );
    return result;
  }

  // 5b. Moderate workout adherence → Maintain (don't progress, focus on consistency)
  if (workoutDataAvailable && workoutAdherence < THRESHOLDS.workoutAdherenceGoodPct) {
    result.progressionType = "maintain";
    result.reasoning.push(
      `Workout adherence was ${workoutAdherence}% (moderate). Maintaining current targets to build consistency.`
    );
    // Check if nutrition is also poor
    if (nutritionDataAvailable && nutritionAdherence < THRESHOLDS.nutritionAdherenceModeratePct) {
      result.nutritionRecommendation = {
        type: "improve_adherence",
        message: "Focus on hitting your current nutrition targets consistently before adjusting them.",
      };
      result.reasoning.push("Nutrition adherence was also poor. Prioritizing adherence improvement.");
    }
    return result;
  }

  // 5c. Good workout adherence — check if ready for progression
  if (workoutDataAvailable && workoutAdherence >= THRESHOLDS.workoutAdherenceGoodPct) {
    // Check nutrition adherence too
    const nutritionGood = !nutritionDataAvailable || nutritionAdherence >= THRESHOLDS.nutritionAdherenceGoodPct;

    if (nutritionGood) {
      // Both workout and nutrition adherence are good → micro-progression
      result.progressionType = "progress";
      result.workoutAdjustments.repsModifier = Math.min(THRESHOLDS.maxRepsIncrease, 2);
      result.reasoning.push(
        `Great adherence (workouts: ${workoutAdherence}%, nutrition: ${nutritionAdherence || "N/A"}%). Applying micro-progression.`
      );
    } else {
      // Good workouts but poor nutrition → maintain workouts, focus nutrition
      result.progressionType = "maintain";
      result.nutritionRecommendation = {
        type: "improve_adherence",
        message: "Your workout consistency is excellent. Focus on hitting your nutrition targets to maximize results.",
      };
      result.reasoning.push(
        `Good workout adherence (${workoutAdherence}%) but nutrition adherence was ${nutritionAdherence}%. Maintaining plan while improving nutrition.`
      );
    }
  }

  // 5d. Active calorie adherence — only adjust if consistently low
  if (acDataAvailable && acAdherence < THRESHOLDS.activeCalorieAdherenceGoodPct) {
    result.activeCalorieAdjustment = {
      type: "reduce_targets",
      message: "Active calorie targets may be too ambitious. Slightly reducing for better achievability.",
      modifier: -0.1, // Reduce by 10%
    };
    result.reasoning.push(
      `Active calorie adherence was ${acAdherence}%. Targets may need adjustment.`
    );
  }

  // 5e. Weight trend analysis — ONLY recommend (never auto-change) and ONLY if adherence is good
  if (weight.sufficientForRecommendation && goalTarget?.hasTimeline) {
    const adherenceIsGood = (workoutAdherence >= THRESHOLDS.workoutAdherenceGoodPct) &&
      (!nutritionDataAvailable || nutritionAdherence >= THRESHOLDS.nutritionAdherenceGoodPct);

    if (adherenceIsGood) {
      const hasEnoughHistory = recentReviews.length >= THRESHOLDS.sufficientDataWeeks;
      const weightTrend = weight.trend;
      const goalType = goalTarget.goalType;

      // Check if weight is moving opposite to goal for multiple weeks
      const isOpposite = (goalType === "lose" && weightTrend === "increasing") ||
        (goalType === "gain" && weightTrend === "decreasing");

      if (isOpposite && hasEnoughHistory) {
        const consecutiveOpposite = countConsecutiveOppositeWeeks(recentReviews, goalType);
        if (consecutiveOpposite >= THRESHOLDS.weightTrendOppositeWeeks) {
          result.nutritionRecommendation = {
            type: "consider_recalculation",
            message: `Your weight has moved opposite to your ${goalType === "lose" ? "weight loss" : "weight gain"} goal for ${consecutiveOpposite} consecutive weeks despite good adherence. Consider recalculating your nutrition targets.`,
          };
          result.reasoning.push(
            `Weight trend opposite to goal for ${consecutiveOpposite} weeks with good adherence. Recommending target review.`
          );
        }
      }
    } else {
      // Adherence not good enough to blame targets
      result.reasoning.push(
        "Weight trend noted but adherence needs improvement first before considering target changes."
      );
    }
  }

  return result;
}

/**
 * Apply workout progression modifiers to a plan's exercise definitions.
 *
 * @param {Array} planDays - WorkoutPlan.days array
 * @param {Object} adjustments - { setsModifier, repsModifier }
 * @returns {Array} adjusted plan days (new array, not mutated)
 */
function applyWorkoutProgression(planDays, adjustments) {
  if (!adjustments || (adjustments.setsModifier === 0 && adjustments.repsModifier === 0)) {
    return planDays; // No changes
  }

  return planDays.map((day) => ({
    ...day,
    exercises: (day.exercises || []).map((ex) => ({
      ...ex,
      sets: Math.max(1, (ex.sets || 1) + (adjustments.setsModifier || 0)),
      reps: Math.max(1, (ex.reps || 1) + (adjustments.repsModifier || 0)),
    })),
  }));
}

// ── Helpers ──

function countConsecutiveOppositeWeeks(reviews, goalType) {
  let count = 0;
  for (const r of reviews) {
    const trend = r.weight?.trend;
    const isOpposite = (goalType === "lose" && trend === "increasing") ||
      (goalType === "gain" && trend === "decreasing");
    if (isOpposite) count++;
    else break; // Stop at first non-opposite week
  }
  return count;
}

module.exports = {
  analyzeAndAdapt,
  applyWorkoutProgression,
  THRESHOLDS,
};
