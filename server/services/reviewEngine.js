/**
 * reviewEngine.js — Phase 3G
 *
 * Deterministic engine for generating weekly reviews.
 * Assumes a Monday-Sunday week based on the user's local timezone.
 */

const WeeklyReview = require("../models/WeeklyReview");
const UserFitnessProfile = require("../models/UserFitnessProfile");
const WorkoutPlan = require("../models/WorkoutPlan");
const WorkoutPlanWeek = require("../models/WorkoutPlanWeek");
const NutritionTarget = require("../models/NutritionTarget");
const FoodLog = require("../models/FoodLog");
const WeightLog = require("../models/WeightLog");
const VisionSession = require("../models/VisionSession");
const { toLocalDateString, startOfWeekMonday, dateKey } = require("./dateUtils");

// --- Configurable Metadata ---
const METADATA = {
  calculationVersion: "1.0",
  calorieToleranceLowerPct: 90,
  calorieToleranceUpperPct: 110,
  weightStabilityToleranceKg: 0.2,
  partialWorkoutWeight: 0.5,
  visionMinSessions: 2,
  visionMinReps: 30,
  visionFormIssueThreshold: 70, // percentage
};

/**
 * Identify the most recently *completed* Monday-Sunday week based on the user's timezone.
 * Returns the bounds as local "YYYY-MM-DD" strings.
 */
function getLastCompletedWeekBounds(timezone) {
  const now = new Date();
  const localTodayStr = toLocalDateString(now, timezone);
  // Parse the local date string as UTC midnight for safe day math
  const localToday = new Date(`${localTodayStr}T00:00:00Z`);

  const thisMonday = new Date(localToday);
  const day = thisMonday.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  thisMonday.setUTCDate(thisMonday.getUTCDate() + diff);

  const lastSunday = new Date(thisMonday);
  lastSunday.setUTCDate(lastSunday.getUTCDate() - 1);

  const lastMonday = new Date(lastSunday);
  lastMonday.setUTCDate(lastMonday.getUTCDate() - 6);

  return {
    weekStart: localTodayStr.substring(0,0) + lastMonday.toISOString().slice(0, 10), // Ensures we don't accidentally get local string
    weekEnd: lastSunday.toISOString().slice(0, 10),
  };
}

/**
 * Returns an array of "YYYY-MM-DD" strings between start and end inclusive.
 */
function getDaysInWeek(weekStart, weekEnd) {
  const days = [];
  const curr = new Date(`${weekStart}T00:00:00Z`);
  const end = new Date(`${weekEnd}T00:00:00Z`);
  while (curr <= end) {
    days.push(dateKey(curr));
    curr.setUTCDate(curr.getUTCDate() + 1);
  }
  return days;
}

/**
 * Lazy generate or fetch the latest weekly review.
 */
async function generateLatestReview(userId) {
  const profile = await UserFitnessProfile.findOne({ userId });
  if (!profile) throw new Error("Fitness profile required for timezone.");

  const timezone = profile.timezone || "UTC";
  const { weekStart, weekEnd } = getLastCompletedWeekBounds(timezone);

  const plan = await WorkoutPlan.findOne({ userId, status: "active" });
  if (!plan) return { success: false, message: "No active plan found to review." };

  // Check if review already exists
  const existing = await WeeklyReview.findOne({ userId, planId: plan._id, weekStart });
  if (existing) return { success: true, review: existing };

  const days = getDaysInWeek(weekStart, weekEnd);

  // --- 1. Nutrition Calculation ---
  // Applicable historical target: activatedAt <= day AND (deactivatedAt == null || deactivatedAt > day)
  // Fetch all targets for this user (usually a small number)
  const targets = await NutritionTarget.find({ userId }).sort({ activatedAt: -1 });
  const foodLogs = await FoodLog.find({ userId, date: { $in: days } });

  let totalCalories = 0;
  let loggedDaysCount = 0;
  let daysWithinTargetRange = 0;
  let proteinReachingTarget = 0;
  let totalProteinAdherence = 0;
  let proteinLoggedDays = 0;

  for (const day of days) {
    const dayLog = foodLogs.find((l) => dateKey(l.date) === day);
    if (!dayLog || !dayLog.macros) continue; // missing logging day, don't count as zero

    // Find applicable target for this day
    const dayDate = new Date(`${day}T00:00:00Z`);
    const target = targets.find(t => {
      const act = new Date(t.activatedAt);
      const deact = t.deactivatedAt ? new Date(t.deactivatedAt) : null;
      return act <= dayDate && (!deact || deact > dayDate);
    });

    if (target) {
      loggedDaysCount++;
      totalCalories += dayLog.macros.calories || 0;

      // Calorie adherence
      const lower = target.targetCalories * (METADATA.calorieToleranceLowerPct / 100);
      const upper = target.targetCalories * (METADATA.calorieToleranceUpperPct / 100);
      if (dayLog.macros.calories >= lower && dayLog.macros.calories <= upper) {
        daysWithinTargetRange++;
      }

      // Protein adherence
      const loggedPro = dayLog.macros.proteinG || 0;
      const targetPro = target.proteinG || 1;
      proteinLoggedDays++;
      if (loggedPro >= targetPro) {
        proteinReachingTarget++;
      }
      totalProteinAdherence += Math.min(100, (loggedPro / targetPro) * 100);
    }
  }

  const avgDailyCalories = loggedDaysCount > 0 ? Math.round(totalCalories / loggedDaysCount) : 0;
  const calorieAdherencePct = loggedDaysCount > 0 ? Math.round((daysWithinTargetRange / loggedDaysCount) * 100) : 0;
  const proteinAdherencePct = proteinLoggedDays > 0 ? Math.round(totalProteinAdherence / proteinLoggedDays) : 0;

  const nutritionData = {
    avgDailyCalories,
    loggedDays: loggedDaysCount,
    daysWithinTargetRange,
    calorieAdherencePct,
    proteinAdherencePct,
    proteinLoggedDays,
    daysReachingProteinTarget: proteinReachingTarget,
    missedLoggingDays: 7 - loggedDaysCount,
    dataAvailable: loggedDaysCount >= 1,
    sufficientForRecommendation: loggedDaysCount >= 4,
  };


  // --- 2. Workouts Calculation ---
  const weekDoc = await WorkoutPlanWeek.findOne({ userId, planId: plan._id, weekStartDate: weekStart });
  const scheduledDays = weekDoc ? weekDoc.scheduledDays : [];

  let plannedDays = 0, completed = 0, partial = 0, skipped = 0, missed = 0, pending = 0;

  for (const day of scheduledDays) {
    if (day.status === "rest" || day.status === "cancelled") continue;

    // Explicitly exclude rescheduled (so we don't count it twice if they moved it and the old ghost stays)
    // Actually the app doesn't have "rescheduled" status yet, but to be safe:
    if (day.status === "rescheduled" || day.status === "superseded") continue;

    // Normal plan statuses
    plannedDays++;
    if (day.status === "completed") completed++;
    else if (day.status === "partial") partial++;
    else if (day.status === "skipped") skipped++;
    else if (day.status === "missed") missed++;
    else if (day.status === "pending") pending++;
  }

  // Denominator excludes rest, future (pending? no pending should be missed if week is past, but count them if present), cancelled, rescheduled
  const eligibleDays = completed + partial + skipped + missed + pending;

  let strictAdherencePct = 0;
  let executionScorePct = 0;
  if (eligibleDays > 0) {
    strictAdherencePct = Math.round((completed / eligibleDays) * 100);
    executionScorePct = Math.round(((completed + METADATA.partialWorkoutWeight * partial) / eligibleDays) * 100);
  }

  const workoutsData = {
    plannedDays,
    eligibleDays,
    completedDays: completed,
    partialDays: partial,
    skippedDays: skipped,
    missedDays: missed,
    pendingDays: pending,
    strictAdherencePct,
    executionScorePct,
    dataAvailable: eligibleDays > 0,
    sufficientForRecommendation: eligibleDays > 0,
  };


  // --- 3. Weight Calculation ---
  // Averages for this week
  const currWeights = await WeightLog.find({
    userId,
    date: { $gte: new Date(`${weekStart}T00:00:00Z`), $lte: new Date(`${weekEnd}T23:59:59Z`) }
  });

  // Averages for previous week
  const prevWeekStart = new Date(`${weekStart}T00:00:00Z`);
  prevWeekStart.setUTCDate(prevWeekStart.getUTCDate() - 7);
  const prevWeekStartStr = prevWeekStart.toISOString().slice(0, 10);

  const prevWeekEnd = new Date(`${weekEnd}T00:00:00Z`);
  prevWeekEnd.setUTCDate(prevWeekEnd.getUTCDate() - 7);
  const prevWeekEndStr = prevWeekEnd.toISOString().slice(0, 10);

  const prevWeights = await WeightLog.find({
    userId,
    date: { $gte: new Date(`${prevWeekStartStr}T00:00:00Z`), $lte: new Date(`${prevWeekEndStr}T23:59:59Z`) }
  });

  const getAvg = (logs) => logs.length ? logs.reduce((sum, l) => sum + l.weight, 0) / logs.length : null;
  const currAvg = getAvg(currWeights);
  const prevAvg = getAvg(prevWeights);

  let trend = "insufficient_data";
  let delta = null;
  if (currWeights.length >= 2 && prevWeights.length >= 2) {
    delta = currAvg - prevAvg;
    if (Math.abs(delta) <= METADATA.weightStabilityToleranceKg) {
      trend = "stable";
    } else if (delta > 0) {
      trend = "increasing";
    } else {
      trend = "decreasing";
    }
  }

  const weightData = {
    weeklyAverage: currAvg !== null ? Math.round(currAvg * 10) / 10 : null,
    previousWeeklyAverage: prevAvg !== null ? Math.round(prevAvg * 10) / 10 : null,
    deltaFromPreviousWeek: delta !== null ? Math.round(delta * 10) / 10 : null,
    trend,
    loggedDays: currWeights.length,
    dataAvailable: currWeights.length > 0,
    sufficientForRecommendation: currWeights.length >= 2 && prevWeights.length >= 2,
  };


  // --- 4. Vision Calculation ---
  const visionSessions = await VisionSession.find({
    userId,
    completedAt: { $gte: new Date(`${weekStart}T00:00:00Z`), $lte: new Date(`${weekEnd}T23:59:59Z`) }
  });

  let vTotalReps = 0;
  let vSumAccuracy = 0;
  let vCountAccuracy = 0;
  const exStats = {}; // { [exerciseId]: { reps, accSum, accCount } }

  for (const s of visionSessions) {
    vTotalReps += s.totalReps || 0;
    if (s.formAccuracy != null) {
      vSumAccuracy += s.formAccuracy;
      vCountAccuracy++;
    }

    if (!exStats[s.exerciseType]) exStats[s.exerciseType] = { reps: 0, accSum: 0, accCount: 0 };
    exStats[s.exerciseType].reps += s.totalReps || 0;
    if (s.formAccuracy != null) {
      exStats[s.exerciseType].accSum += s.formAccuracy;
      exStats[s.exerciseType].accCount++;
    }
  }

  let strongestEx = null;
  let weakestEx = null;
  let highestAcc = -1;
  let lowestAcc = 101;

  for (const [exId, stat] of Object.entries(exStats)) {
    if (stat.reps >= METADATA.visionMinReps && stat.accCount > 0) {
      const acc = stat.accSum / stat.accCount;
      if (acc > highestAcc) {
        highestAcc = acc;
        strongestEx = exId;
      }
      if (acc < lowestAcc) {
        lowestAcc = acc;
        weakestEx = exId;
      }
    }
  }

  const visionData = {
    totalSessions: visionSessions.length,
    totalReps: vTotalReps,
    avgFormAccuracy: vCountAccuracy > 0 ? Math.round(vSumAccuracy / vCountAccuracy) : null,
    strongestExercise: strongestEx,
    needsAttentionExercise: weakestEx,
    dataAvailable: visionSessions.length > 0,
    sufficientForRecommendation: visionSessions.length >= METADATA.visionMinSessions && vTotalReps >= METADATA.visionMinReps,
  };


  // --- 5. Recommendation Engine (Priority Ordered) ---
  let recType = "keep_plan";
  let recMsg = "You're on track. Keep following the plan.";
  const reasons = [];

  // Look up history for trend checking
  const pastReviews = await WeeklyReview.find({ userId }).sort({ weekStart: -1 }).limit(3);
  const consecutiveOppositeWeight = (pastReviews.length >= 2 && weightData.sufficientForRecommendation)
    ? checkWeightTrendOpposite(profile.goal, weightData.trend, pastReviews)
    : false;

  const repeatedVisionIssue = (pastReviews.length >= 1 && visionData.sufficientForRecommendation && visionData.needsAttentionExercise)
    ? checkRepeatedVisionIssue(weakestEx, lowestAcc, pastReviews)
    : false;

  // Global insufficient data if NO section is sufficient
  if (
    !workoutsData.sufficientForRecommendation &&
    !nutritionData.sufficientForRecommendation &&
    !weightData.sufficientForRecommendation &&
    !visionData.sufficientForRecommendation
  ) {
    recType = "insufficient_data";
    recMsg = "Not enough data logged this week to provide a recommendation.";
    reasons.push("sparse_data");
  } else if (workoutsData.sufficientForRecommendation && workoutsData.strictAdherencePct < 50) {
    recType = "reduce_workout_days";
    recMsg = "You struggled to hit your planned workouts. Consider reducing workout days for consistency.";
    reasons.push("adherence_under_50");
  } else if (nutritionData.sufficientForRecommendation && nutritionData.proteinAdherencePct < 60) {
    recType = "focus_protein";
    recMsg = "Your protein intake was low. Prioritize hitting your daily protein target for recovery.";
    reasons.push("protein_under_60");
  } else if (nutritionData.sufficientForRecommendation && nutritionData.calorieAdherencePct < 40) {
    recType = "improve_nutrition_consistency";
    recMsg = "Your calories were frequently outside the target range. Try to stay within 10% of your target.";
    reasons.push("calories_inconsistent");
  } else if (consecutiveOppositeWeight) {
    recType = "consider_target_recalculation";
    recMsg = "Your weight trend has moved opposite to your goal for 3 weeks. Consider recalculating your targets.";
    reasons.push("trend_opposite_goal");
  } else if (repeatedVisionIssue) {
    recType = "focus_form";
    recMsg = `You repeatedly struggled with form on ${visionData.needsAttentionExercise}. Focus on technique next week.`;
    reasons.push("repeated_form_issue");
  } else if (workoutsData.sufficientForRecommendation && workoutsData.strictAdherencePct >= 50 && workoutsData.strictAdherencePct < 80) {
    recType = "repeat_week";
    recMsg = "Good effort, but there's room for improvement. Repeat the structure this week to build consistency.";
    reasons.push("adherence_moderate");
  } else if (workoutsData.sufficientForRecommendation && workoutsData.strictAdherencePct >= 80) {
    recType = "keep_plan";
    recMsg = "Excellent workout adherence! Keep up the great work and maintain the current plan.";
    reasons.push("adherence_high");
  } else {
    // Default fallback if some data available but didn't trip thresholds (e.g. only weight or nutrition available and it was good)
    recType = "continue_tracking";
    recMsg = "Keep tracking your data. You're doing a great job logging your habits.";
    reasons.push("default");
  }

  // --- 6. Persist Immutable Snapshot ---
  const reviewDoc = new WeeklyReview({
    userId,
    planId: plan._id,
    planVersion: plan.version || 1,
    weekStart,
    weekEnd,
    nutrition: nutritionData,
    workouts: workoutsData,
    weight: weightData,
    vision: visionData,
    recommendation: { type: recType, message: recMsg, reasonCodes: reasons },
    calculationMetadata: METADATA,
  });

  try {
    await reviewDoc.save();
    return { success: true, review: reviewDoc };
  } catch (err) {
    if (err.code === 11000) {
      // Concurrency safe: another request beat us to the unique index.
      const concurrentReview = await WeeklyReview.findOne({ userId, planId: plan._id, weekStart });
      if (concurrentReview) return { success: true, review: concurrentReview };
    }
    throw err;
  }
}

// Helpers for recommendations
function checkWeightTrendOpposite(goal, currentTrend, pastReviews) {
  if (goal === "muscle_gain" && currentTrend === "decreasing") {
    // Need 2 past reviews + current = 3 weeks
    if (pastReviews.length < 2) return false;
    return pastReviews[0].weight.trend === "decreasing" && pastReviews[1].weight.trend === "decreasing";
  }
  if (goal === "fat_loss" && currentTrend === "increasing") {
    if (pastReviews.length < 2) return false;
    return pastReviews[0].weight.trend === "increasing" && pastReviews[1].weight.trend === "increasing";
  }
  return false;
}

function checkRepeatedVisionIssue(weakestEx, lowestAcc, pastReviews) {
  if (!weakestEx || lowestAcc >= METADATA.visionFormIssueThreshold) return false;

  // Check previous review (which means >= 2 completed weeks of this issue)
  if (pastReviews.length > 0) {
    const prev = pastReviews[0];
    if (prev.vision.needsAttentionExercise === weakestEx && prev.vision.avgFormAccuracy !== null) {
      // Also check if prev week met threshold rules for that exercise (simplification: if it was flagged as weakest, it was an issue)
      return true;
    }
  }
  return false;
}

module.exports = {
  getLastCompletedWeekBounds,
  generateLatestReview,
};
