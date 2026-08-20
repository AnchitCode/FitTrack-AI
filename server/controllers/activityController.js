const { validationResult } = require("express-validator");
const ActivityLog = require("../models/ActivityLog");
const Exercise = require("../models/Exercise");
const { getDayRange } = require("../services/dateUtils");
const { getCurrentWeight } = require("../services/progressService");

async function addActivity(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { exerciseId, activityType, duration, caloriesBurned, met, date } = req.body;

  let resolvedType = activityType;
  let resolvedMet = Number(met || 0);
  let computedBurn = caloriesBurned;

  // Compute from exercise MET + latest weight (no hardcoded fallback)
  if (exerciseId) {
    const ex = await Exercise.findById(exerciseId);
    if (!ex) return res.status(404).json({ message: "Exercise not found." });

    resolvedType = ex.activityName;
    resolvedMet = ex.met;

    const weightKg = await getCurrentWeight(req.user.id);
    if (weightKg == null) {
      return res.status(422).json({
        message: "Log your weight for accurate calorie calculations.",
      });
    }
    const minutes = Number(duration);

    // Calories Burned = MET × weight × duration × 0.0175
    // NOTE: These burned calories are informational only — they are NOT
    // added back to the user's eating allowance (TDEE/exercise-calorie policy).
    computedBurn = Math.round(resolvedMet * weightKg * minutes * 0.0175);
  }

  if (!resolvedType) return res.status(400).json({ message: "activityType is required." });
  if (!Number.isFinite(Number(duration)) || Number(duration) <= 0) {
    return res.status(400).json({ message: "duration must be minutes > 0." });
  }
  if (!Number.isFinite(Number(computedBurn)) || Number(computedBurn) < 0) {
    return res.status(400).json({ message: "caloriesBurned must be >= 0." });
  }

  const log = await ActivityLog.create({
    userId: req.user.id,
    exerciseId: exerciseId || undefined,
    activityType: resolvedType,
    met: resolvedMet || 0,
    duration: Number(duration),
    caloriesBurned: Number(computedBurn),
    date: date ? new Date(date) : new Date(),
  });

  return res.status(201).json({ log });
}

async function getTodayActivity(req, res) {
  const { start, end } = getDayRange(new Date());
  const logs = await ActivityLog.find({ userId: req.user.id, date: { $gte: start, $lte: end } }).sort({
    date: -1,
  });

  const totalCaloriesBurned = logs.reduce((sum, l) => sum + (l.caloriesBurned || 0), 0);

  // Get active calorie target for today from WorkoutPlanWeek
  let activeCalorieTarget = null;
  let isRestDay = true;
  try {
    const WorkoutPlan = require("../models/WorkoutPlan");
    const WorkoutPlanWeek = require("../models/WorkoutPlanWeek");
    const UserFitnessProfile = require("../models/UserFitnessProfile");
    const { toLocalDateString, startOfWeekMondayStr } = require("../services/dateUtils");

    const profile = await UserFitnessProfile.findOne({ userId: req.user.id });
    const timezone = profile?.timezone || "UTC";
    const todayStr = toLocalDateString(new Date(), timezone);
    const weekStart = startOfWeekMondayStr(new Date(), timezone);

    const plan = await WorkoutPlan.findOne({ userId: req.user.id, status: "active" });
    if (plan) {
      const week = await WorkoutPlanWeek.findOne({ userId: req.user.id, planId: plan._id, weekStartDate: weekStart });
      const todayScheduled = week?.scheduledDays?.find(d => d.scheduledDateLocal === todayStr);
      if (todayScheduled && todayScheduled.activeCalorieTarget != null) {
        activeCalorieTarget = todayScheduled.activeCalorieTarget;
        isRestDay = false;
      }
    }
  } catch (_) {
    // Non-critical — if lookup fails, just skip it
  }

  return res.json({
    logs,
    totalCaloriesBurned,
    activeCalorieTarget,
    isRestDay,
    start,
    end,
  });
}

async function getActivityHistory(req, res) {
  const days = Math.min(Math.max(Number(req.query.days) || 30, 1), 365);
  const since = new Date();
  since.setDate(since.getDate() - days);

  const logs = await ActivityLog.find({ userId: req.user.id, date: { $gte: since } }).sort({ date: -1 });
  return res.json({ logs, since, days });
}

async function searchExercises(req, res) {
  const q = String(req.query.q || "").trim();
  const category = req.query.category ? String(req.query.category) : null;
  if (!q && !category) return res.json({ exercises: [] });

  const filter = {};
  if (category) filter.category = category;
  if (q) filter.$text = { $search: q };

  const exercises = await Exercise.find(
    filter,
    { score: q ? { $meta: "textScore" } : undefined, activityName: 1, met: 1, category: 1 }
  )
    .sort(q ? { score: { $meta: "textScore" } } : { activityName: 1 })
    .limit(12);

  return res.json({ exercises });
}

module.exports = { addActivity, getTodayActivity, getActivityHistory, searchExercises };
