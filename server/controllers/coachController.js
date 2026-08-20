/**
 * coachController.js — Phase 3E (revised)
 *
 * Single endpoint powering the Daily Coach Dashboard.
 * GET /api/coach/today → everything the dashboard needs in one call.
 *
 * Fixes applied:
 *   - API returns semantic types, not UI styling (icons/colors are frontend)
 *   - Adherence calculated only from WorkoutPlanWeek status (not ActivityLog)
 *   - Nutrition intake kept separate from activity calories
 *   - Exercise calories never added to eating allowance
 *   - Source of truth enforced per data type
 *   - Internal functions exported for unit testing
 */

const UserFitnessProfile = require("../models/UserFitnessProfile");
const NutritionTarget = require("../models/NutritionTarget");
const WorkoutPlan = require("../models/WorkoutPlan");
const WorkoutPlanWeek = require("../models/WorkoutPlanWeek");
const ActivityLog = require("../models/ActivityLog");
const FoodLog = require("../models/FoodLog");
const WeightLog = require("../models/WeightLog");
const VisionSession = require("../models/VisionSession");
const GoalTarget = require("../models/GoalTarget");
const { startOfDay, endOfDay, startOfWeekMonday, dateKey, toLocalDateString, startOfWeekMondayStr } = require("../services/dateUtils");
const { generateWeekSchedule } = require("../services/planEngine");
const { calculateObservedRate, recalculateTimeline } = require("../services/goalTargetEngine");

// ────────────────────────────────────────────────
// 1. Setup Status  (source: UserFitnessProfile)
// ────────────────────────────────────────────────

async function getSetupStatus(userId) {
  const profile = await UserFitnessProfile.findOne({ userId });
  const onboardingDone = profile?.onboarding?.status === "completed";
  const nutritionReady = profile?.planSetup?.nutritionTargetReady || false;
  const workoutReady = profile?.planSetup?.workoutPlanReady || false;
  const fullySetUp = onboardingDone && nutritionReady && workoutReady;

  // Determine next action — semantic types only (no icons/colors)
  let nextAction = null;
  if (!onboardingDone) {
    nextAction = { type: "onboarding_setup", action: "complete_onboarding" };
  } else if (!nutritionReady) {
    nextAction = { type: "nutrition_setup", action: "generate_nutrition_target" };
  } else if (!workoutReady) {
    nextAction = { type: "plan_setup", action: "generate_workout_plan" };
  }

  const checklist = [
    { key: "onboarding", label: "Fitness profile", done: onboardingDone },
    { key: "nutrition", label: "Nutrition targets", done: nutritionReady },
    { key: "plan", label: "Workout plan", done: workoutReady },
  ];

  return { onboardingDone, nutritionReady, workoutReady, fullySetUp, nextAction, checklist, profile };
}

// ────────────────────────────────────────────────
// 2. Today's Workout  (source: WorkoutPlan + WorkoutPlanWeek)
// ────────────────────────────────────────────────

async function getTodayWorkoutData(userId, timezone = "UTC") {
  const plan = await WorkoutPlan.findOne({ userId, status: "active" });
  if (!plan) return { workout: null, isRestDay: true, planExists: false };

  const today = toLocalDateString(new Date(), timezone);
  const weekStart = startOfWeekMondayStr(new Date(), timezone);

  let week = await WorkoutPlanWeek.findOne({ userId, planId: plan._id, weekStartDate: weekStart });

  if (!week) {
    const weekNum = await WorkoutPlanWeek.countDocuments({ userId, planId: plan._id }) + 1;
    const schedule = generateWeekSchedule(plan, weekNum);
    try {
      week = await WorkoutPlanWeek.create({
        userId, planId: plan._id, planVersion: plan.planVersion,
        weekStartDate: schedule.weekStartDate, planWeekNumber: weekNum,
        scheduledDays: schedule.scheduledDays,
      });
    } catch (err) {
      if (err.code === 11000) {
        week = await WorkoutPlanWeek.findOne({ userId, planId: plan._id, weekStartDate: weekStart });
      } else throw err;
    }
  }

  const todayScheduled = week?.scheduledDays?.find((d) => d.scheduledDateLocal === today);

  if (!todayScheduled) {
    return { workout: null, isRestDay: true, planExists: true, templateId: plan.templateId };
  }

  const planDay = plan.days.find((d) => d._id.toString() === todayScheduled.planDayId.toString());

  return {
    workout: {
      title: todayScheduled.title,
      dayLabel: todayScheduled.dayLabel,
      status: todayScheduled.status,
      focus: planDay?.focus || null,
      exercises: (planDay?.exercises || []).map((ex) => ({
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName,
        sets: ex.sets,
        reps: ex.reps,
        restSeconds: ex.restSeconds,
        order: ex.order,
        visionSupported: ex.visionSupported || false,
        visionExerciseId: ex.visionExerciseId || null,
        notes: ex.notes || null,
      })),
    },
    isRestDay: false,
    planExists: true,
    templateId: plan.templateId,
    weekNumber: week.planWeekNumber,
  };
}

// ────────────────────────────────────────────────
// 3. Nutrition  (source: active NutritionTarget + today's FoodLogs)
//    POLICY: Exercise calories are INFORMATIONAL ONLY.
//            Never added to eating allowance.
// ────────────────────────────────────────────────

async function getNutritionData(userId) {
  const todayStart = startOfDay(new Date());
  const todayEnd = endOfDay(new Date());

  const [target, foodLogs] = await Promise.all([
    NutritionTarget.findOne({ userId, isActive: true }),
    FoodLog.find({ userId, date: { $gte: todayStart, $lte: todayEnd } }),
  ]);

  const consumed = {
    calories: foodLogs.reduce((s, l) => s + (l.calories || 0), 0),
    protein: Math.round(foodLogs.reduce((s, l) => s + (l.macros?.protein || 0), 0)),
    carbs: Math.round(foodLogs.reduce((s, l) => s + (l.macros?.carbs || 0), 0)),
    fat: Math.round(foodLogs.reduce((s, l) => s + (l.macros?.fat || 0), 0)),
  };

  // Semantic macro list — no UI styling (color/icon mapped by frontend)
  const macros = target ? [
    { key: "calories", label: "Calories", consumed: consumed.calories, target: target.targetCalories, unit: "kcal" },
    { key: "protein", label: "Protein", consumed: consumed.protein, target: target.proteinG, unit: "g" },
    { key: "carbs", label: "Carbs", consumed: consumed.carbs, target: target.carbsG, unit: "g" },
    { key: "fat", label: "Fat", consumed: consumed.fat, target: target.fatG, unit: "g" },
  ] : null;

  return {
    hasTarget: !!target,
    consumed,
    target: target ? {
      calories: target.targetCalories, protein: target.proteinG,
      carbs: target.carbsG, fat: target.fatG, goal: target.goal,
    } : null,
    macros,
  };
}

// ────────────────────────────────────────────────
// 4. Weekly Adherence  (source: WorkoutPlanWeek ONLY)
//    FIX: Uses scheduledDays[].status, NOT ActivityLog counts.
//    Only "completed" status counts as completed.
// ────────────────────────────────────────────────

async function getWeekAdherence(userId) {
  const plan = await WorkoutPlan.findOne({ userId, status: "active" });
  if (!plan) return { planned: 0, completed: 0, skipped: 0, pending: 0, pct: 0 };

  const weekStart = dateKey(startOfWeekMonday(new Date()));
  const week = await WorkoutPlanWeek.findOne({ userId, planId: plan._id, weekStartDate: weekStart });

  if (!week || !week.scheduledDays) {
    return { planned: 0, completed: 0, skipped: 0, pending: 0, pct: 0 };
  }

  const planned = week.scheduledDays.length;
  let completed = 0;
  let skipped = 0;
  let pending = 0;

  for (const day of week.scheduledDays) {
    if (day.status === "completed") completed++;
    else if (day.status === "skipped" || day.status === "missed") skipped++;
    else pending++; // "scheduled"
  }

  return {
    planned,
    completed,
    skipped,
    pending,
    pct: planned > 0 ? Math.round((completed / planned) * 100) : 0,
  };
}

// ────────────────────────────────────────────────
// 5. Stats  (sources: WeightLog, ActivityLog, VisionSession)
//    Activity calories are INFORMATIONAL — shown separately.
// ────────────────────────────────────────────────

async function getStats(userId) {
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const weekStart = startOfWeekMonday(now);

  const [latestWeight, todayActivity, weekActivities, weekVision] = await Promise.all([
    WeightLog.findOne({ userId }).sort({ date: -1 }),
    ActivityLog.find({ userId, date: { $gte: todayStart, $lte: todayEnd } }),
    ActivityLog.find({ userId, date: { $gte: weekStart, $lte: todayEnd } }),
    VisionSession.find({ userId, date: { $gte: weekStart, $lte: todayEnd } }),
  ]);

  // Burned calories are informational only — NOT added to eating allowance
  const caloriesBurnedToday = todayActivity.reduce((s, l) => s + (l.caloriesBurned || 0), 0);
  const weekSessions = weekActivities.length;
  const weekDistinctDays = new Set(weekActivities.map((a) => dateKey(new Date(a.date)))).size;

  // Workout streak (from ActivityLog)
  const last100 = await ActivityLog.find({ userId }).sort({ date: -1 }).limit(100);
  const daySet = new Set(last100.map((a) => dateKey(new Date(a.date))));
  let streak = 0;
  const d = new Date();
  for (let i = 0; i < 30; i++) {
    if (daySet.has(dateKey(d))) streak++;
    else if (i > 0) break;
    d.setDate(d.getDate() - 1);
  }

  // Weight trend (source: WeightLog)
  const recentWeights = await WeightLog.find({ userId }).sort({ date: -1 }).limit(7);
  let weightTrend = null;
  if (recentWeights.length >= 2) {
    const oldest = recentWeights[recentWeights.length - 1].weight;
    const latest = recentWeights[0].weight;
    const diff = Number((latest - oldest).toFixed(1));
    weightTrend = { diff, label: diff > 0 ? "up" : diff < 0 ? "down" : "stable" };
  }

  return {
    currentWeight: latestWeight?.weight ?? null,
    weightTrend,
    caloriesBurnedToday,
    weekSessions,
    weekDistinctDays,
    streak,
    aiWorkoutsThisWeek: weekVision.length,
    avgFormAccuracy: weekVision.length > 0
      ? Math.round(weekVision.reduce((s, v) => s + (v.formAccuracy || 0), 0) / weekVision.length)
      : 0,
  };
}

// ────────────────────────────────────────────────
// 6. Insight (deterministic, priority-ordered)
// ────────────────────────────────────────────────

function generateInsight(setup, nutrition, stats, weekAdherence) {
  if (!setup.onboardingDone) {
    return { type: "info", title: "Get Started", message: "Complete your fitness profile to unlock personalized targets and plans." };
  }
  if (!setup.nutritionReady) {
    return { type: "tip", title: "Nutrition Targets", message: "Generate your nutrition targets to see daily calorie and macro guidance." };
  }
  if (!setup.workoutReady) {
    return { type: "tip", title: "Workout Plan", message: "Generate your workout plan to get a personalized training schedule." };
  }

  if (nutrition.hasTarget && nutrition.consumed.calories > 0) {
    const pct = Math.round((nutrition.consumed.calories / nutrition.target.calories) * 100);
    if (pct > 120) {
      return { type: "warning", title: "Over Target", message: `You've consumed ${pct}% of your daily calorie target. Consider lighter options for the rest of the day.` };
    }
    if (pct >= 80 && pct <= 100) {
      return { type: "success", title: "On Track", message: `Great job! You're at ${pct}% of your daily calorie target. Keep it up!` };
    }
  }

  if (stats.streak >= 7) {
    return { type: "success", title: `${stats.streak}-Day Streak! 🔥`, message: "Incredible consistency! Your dedication is building real results." };
  }
  if (stats.streak >= 3) {
    return { type: "success", title: `${stats.streak}-Day Streak`, message: "Nice momentum! Keep showing up and the results will follow." };
  }

  if (weekAdherence.pct >= 80) {
    return { type: "success", title: "Strong Week", message: `${weekAdherence.completed}/${weekAdherence.planned} workouts done. You're crushing your plan this week!` };
  }

  return { type: "tip", title: "Keep Going", message: "Log your meals and workouts to unlock personalized insights." };
}

// ────────────────────────────────────────────────
// GET /api/coach/today
// ────────────────────────────────────────────────

async function getCoachToday(req, res) {
  const userId = req.user.id;
  const profile = await UserFitnessProfile.findOne({ userId });
  const timezone = profile?.timezone || "UTC";

  const [setup, todayWorkout, nutrition, weekAdherence, stats, activeCalories, goalTargetSummary] = await Promise.all([
    getSetupStatus(userId),
    getTodayWorkoutData(userId, timezone),
    getNutritionData(userId),
    getWeekAdherence(userId),
    getStats(userId),
    getActiveCalorieData(userId, timezone),
    getGoalTargetSummary(userId),
  ]);

  const insight = generateInsight(setup, nutrition, stats, weekAdherence);

  return res.json({
    setup: {
      fullySetUp: setup.fullySetUp,
      nextAction: setup.nextAction,
      checklist: setup.checklist,
    },
    todayWorkout,
    nutrition,
    weekAdherence,
    stats,
    activeCalories,
    goalTarget: goalTargetSummary,
    insight,
  });
}

// ────────────────────────────────────────────────
// 7. Active Calorie Data  (source: WorkoutPlanWeek + ActivityLog)
// ────────────────────────────────────────────────

async function getActiveCalorieData(userId, timezone = "UTC") {
  const todayStart = startOfDay(new Date());
  const todayEnd = endOfDay(new Date());
  const todayStr = toLocalDateString(new Date(), timezone);

  const plan = await WorkoutPlan.findOne({ userId, status: "active" });
  if (!plan) {
    return { hasTarget: false, target: null, actual: 0, pct: 0, remaining: 0, isRestDay: true };
  }

  const weekStart = startOfWeekMondayStr(new Date(), timezone);
  const week = await WorkoutPlanWeek.findOne({ userId, planId: plan._id, weekStartDate: weekStart });

  // Find today's scheduled day
  const todayScheduled = week?.scheduledDays?.find(d => d.scheduledDateLocal === todayStr);

  // If no scheduled workout or rest day → rest day
  if (!todayScheduled || todayScheduled.activeCalorieTarget == null) {
    // Still get actual activity data for today
    const todayActivities = await ActivityLog.find({ userId, date: { $gte: todayStart, $lte: todayEnd } });
    const actual = todayActivities.reduce((sum, a) => sum + (a.caloriesBurned || 0), 0);
    return { hasTarget: false, target: null, actual, pct: 0, remaining: 0, isRestDay: true };
  }

  // Training day — get actual burned from ActivityLog
  const todayActivities = await ActivityLog.find({ userId, date: { $gte: todayStart, $lte: todayEnd } });
  const actual = todayActivities.reduce((sum, a) => sum + (a.caloriesBurned || 0), 0);
  const target = todayScheduled.activeCalorieTarget;
  const pct = target > 0 ? Math.round((actual / target) * 100) : 0;
  const remaining = Math.max(0, target - actual);

  return {
    hasTarget: true,
    target,
    actual,
    pct,
    remaining,
    isRestDay: false,
    weeklyTarget: week?.weeklyActiveCalorieTarget || 0,
  };
}

// ────────────────────────────────────────────────
// 8. Goal Target Summary  (source: GoalTarget + WeightLog)
// ────────────────────────────────────────────────

async function getGoalTargetSummary(userId) {
  const goalTarget = await GoalTarget.findOne({ userId, isActive: true });
  if (!goalTarget) return null;

  // Get latest weight for live data
  const latestWeight = await WeightLog.findOne({ userId }).sort({ date: -1 });
  const currentWeight = latestWeight?.weight || goalTarget.startWeightKg;

  if (!goalTarget.hasTimeline) {
    return {
      goalType: goalTarget.goalType,
      fitnessGoal: goalTarget.fitnessGoal,
      startWeightKg: goalTarget.startWeightKg,
      currentWeightKg: currentWeight,
      targetWeightKg: goalTarget.targetWeightKg,
      hasTimeline: false,
    };
  }

  // Get observed rate
  const since = new Date();
  since.setDate(since.getDate() - 60);
  const recentWeights = await WeightLog.find({ userId, date: { $gte: since } }).sort({ date: 1 });
  const observedRate = calculateObservedRate(
    recentWeights.map(l => ({ weight: l.weight, date: l.date }))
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
    goalType: goalTarget.goalType,
    fitnessGoal: goalTarget.fitnessGoal,
    startWeightKg: goalTarget.startWeightKg,
    currentWeightKg: currentWeight,
    targetWeightKg: goalTarget.targetWeightKg,
    hasTimeline: true,
    startDate: goalTarget.startDate,
    estimatedWeeks: goalTarget.estimatedWeeks,
    ...timeline,
  };
}

module.exports = {
  getCoachToday,
  // Exported for testing
  getSetupStatus,
  getTodayWorkoutData,
  getNutritionData,
  getWeekAdherence,
  getStats,
  getActiveCalorieData,
  getGoalTargetSummary,
  generateInsight,
};
