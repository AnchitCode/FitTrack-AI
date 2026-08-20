/**
 * activeCalorieEngine.js
 *
 * Pure, deterministic functions for calculating daily active calorie targets
 * from workout plan metadata.
 *
 * IMPORTANT:
 * - Active calories ≠ TDEE. Active calories = intentional exercise output only.
 * - Training day targets are ESTIMATES from planned exercises × MET × weight × duration.
 * - Rest days have NO active calorie target (display "Rest Day").
 * - Weekly total = sum of training day targets only.
 * - Actual active calories burned come from ActivityLog (separate from these targets).
 * - Never present these estimates as scientifically exact measurements.
 */

const { safeRound } = require("./safeMath");

// Default rest time between sets (seconds)
const DEFAULT_REST_SECONDS = 60;

// Approximate seconds per rep for different exercise types
// Used to estimate exercise duration from sets × reps
const APPROX_SECONDS_PER_REP = {
  default: 3,    // Most strength exercises: ~3 seconds per rep
  hold: 1,       // Isometric holds (plank, wall sit): reps = seconds
};

/**
 * Estimate the duration of a single exercise in minutes.
 *
 * @param {Object} exercise - { sets, reps, restSeconds, notes }
 * @returns {number} estimated minutes
 */
function estimateExerciseDuration(exercise) {
  const sets = exercise.sets || 1;
  const reps = exercise.reps || 1;
  const restSeconds = exercise.restSeconds || DEFAULT_REST_SECONDS;

  // Check if this is an isometric hold (plank, wall sit, etc.)
  // Identified by notes containing "Hold for" or "seconds"
  const isHold = exercise.notes && /hold|seconds/i.test(exercise.notes);

  // Working time
  const secondsPerRep = isHold ? APPROX_SECONDS_PER_REP.hold : APPROX_SECONDS_PER_REP.default;
  const workingSeconds = sets * reps * secondsPerRep;

  // Rest time (between sets, not after last set)
  const totalRestSeconds = Math.max(0, sets - 1) * restSeconds;

  const totalSeconds = workingSeconds + totalRestSeconds;
  return totalSeconds / 60; // Convert to minutes
}

/**
 * Calculate the active calorie target for a single training day.
 *
 * Formula (same as ActivityLog): MET × weightKg × durationMinutes × 0.0175
 *
 * @param {Object} params
 * @param {Array} params.exercises - planned exercises with { exerciseId, sets, reps, restSeconds, notes, met? }
 * @param {number} params.weightKg - user's current weight
 * @param {Object} [params.exerciseLibraryMap] - optional map of exerciseId → { met }
 * @returns {{ targetKcal: number, breakdown: Array, estimatedDurationMin: number }}
 */
function calculateDayActiveCalorieTarget({ exercises, weightKg, exerciseLibraryMap = {} }) {
  if (!exercises || exercises.length === 0 || !weightKg || weightKg <= 0) {
    return { targetKcal: 0, breakdown: [], estimatedDurationMin: 0 };
  }

  const breakdown = [];
  let totalKcal = 0;
  let totalMinutes = 0;

  for (const ex of exercises) {
    // Get MET from exercise library or from the exercise itself
    const libEx = exerciseLibraryMap[ex.exerciseId];
    const met = ex.met || libEx?.met || 3.5; // Default MET of 3.5 (moderate activity)

    const durationMin = estimateExerciseDuration(ex);
    totalMinutes += durationMin;

    // MET × weight × duration × 0.0175
    const kcal = safeRound(met * weightKg * durationMin * 0.0175, 0);
    totalKcal += kcal;

    breakdown.push({
      exerciseId: ex.exerciseId,
      exerciseName: ex.exerciseName || ex.exerciseId,
      met,
      estimatedDurationMin: safeRound(durationMin, 1),
      estimatedKcal: kcal,
    });
  }

  return {
    targetKcal: safeRound(totalKcal, 0),
    breakdown,
    estimatedDurationMin: safeRound(totalMinutes, 0),
  };
}

/**
 * Calculate active calorie targets for an entire week schedule.
 *
 * Training days get a calculated target.
 * Rest days get NO target (null) — displayed as "Rest Day" in UI.
 * Weekly total = sum of training day targets only.
 *
 * @param {Object} params
 * @param {Array} params.scheduledDays - from WorkoutPlanWeek [{ dayLabel, exercises, isRestDay }]
 * @param {Array} params.planDays - from WorkoutPlan.days (full exercise details)
 * @param {number} params.weightKg - user's current weight
 * @param {Object} [params.exerciseLibraryMap] - optional map of exerciseId → { met }
 * @returns {{ dailyTargets: Object[], weeklyTotal: number }}
 */
function calculateWeekActiveCalorieTargets({ scheduledDays, planDays, weightKg, exerciseLibraryMap = {} }) {
  const dailyTargets = [];
  let weeklyTotal = 0;

  for (const sd of scheduledDays) {
    // Find corresponding plan day for exercise details
    const planDay = planDays.find(
      (d) => d._id?.toString() === sd.planDayId?.toString()
    );

    const exercises = planDay?.exercises || sd.exercises || [];
    const isRestDay = sd.isRestDay || planDay?.isRestDay || false;

    if (isRestDay || exercises.length === 0) {
      // Rest day: no active calorie target
      dailyTargets.push({
        scheduledDateLocal: sd.scheduledDateLocal,
        dayLabel: sd.dayLabel,
        isRestDay: true,
        activeCalorieTarget: null, // null = no target for rest days
        breakdown: [],
        estimatedDurationMin: 0,
      });
      continue;
    }

    // Training day: calculate from exercises
    const result = calculateDayActiveCalorieTarget({
      exercises,
      weightKg,
      exerciseLibraryMap,
    });

    weeklyTotal += result.targetKcal;

    dailyTargets.push({
      scheduledDateLocal: sd.scheduledDateLocal,
      dayLabel: sd.dayLabel,
      isRestDay: false,
      activeCalorieTarget: result.targetKcal,
      breakdown: result.breakdown,
      estimatedDurationMin: result.estimatedDurationMin,
    });
  }

  return {
    dailyTargets,
    weeklyTotal: safeRound(weeklyTotal, 0),
  };
}

module.exports = {
  estimateExerciseDuration,
  calculateDayActiveCalorieTarget,
  calculateWeekActiveCalorieTargets,
  APPROX_SECONDS_PER_REP,
  DEFAULT_REST_SECONDS,
};
