const FoodLog = require("../models/FoodLog");
const ActivityLog = require("../models/ActivityLog");
const WeightLog = require("../models/WeightLog");
const VisionSession = require("../models/VisionSession");
const { generateVisionInsights } = require("./visionInsightEngine");
const { startOfDay, endOfDay, startOfWeekMonday, dateKey } = require("../services/dateUtils");


function weightTrend(weightsAsc) {
  // weightsAsc: [{date, weight}] sorted asc by date, >= 2
  const n = weightsAsc.length;
  if (n < 2) return { slopePerDay: 0, label: "stable" };

  // simple linear regression on (tDays, weight)
  const t0 = new Date(weightsAsc[0].date).getTime();
  const xs = weightsAsc.map((p) => (new Date(p.date).getTime() - t0) / (1000 * 60 * 60 * 24));
  const ys = weightsAsc.map((p) => Number(p.weight));

  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - meanX) * (ys[i] - meanY);
    den += (xs[i] - meanX) ** 2;
  }
  const slope = den === 0 ? 0 : num / den; // weight units per day

  const abs = Math.abs(slope);
  const label = abs < 0.01 ? "stable" : slope < 0 ? "decreasing" : "increasing";
  return { slopePerDay: slope, label };
}

async function getSummary(req, res) {
  const userId = req.user.id;
  const now = new Date();

  // Today totals
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  const [todayFood, todayActivity] = await Promise.all([
    FoodLog.find({ userId, date: { $gte: todayStart, $lte: todayEnd } }),
    ActivityLog.find({ userId, date: { $gte: todayStart, $lte: todayEnd } }),
  ]);

  const caloriesConsumedToday = todayFood.reduce((sum, l) => sum + (l.calories || 0), 0);
  const caloriesBurnedToday = todayActivity.reduce((sum, l) => sum + (l.caloriesBurned || 0), 0);

  // Current weight (latest)
  const latestWeight = await WeightLog.findOne({ userId }).sort({ date: -1 });
  const currentWeight = latestWeight ? latestWeight.weight : null;

  // This week workouts
  const weekStart = startOfWeekMonday(now);
  const weekEnd = endOfDay(now);
  const weekActivities = await ActivityLog.find({ userId, date: { $gte: weekStart, $lte: weekEnd } }).sort({
    date: -1,
  });

  const workoutSessionsThisWeek = weekActivities.length;
  const distinctWorkoutDays = new Set(weekActivities.map((a) => dateKey(a.date))).size;
  const workoutConsistencyPct = Math.round((distinctWorkoutDays / 7) * 100);

  // Weekly calorie balance (Mon -> today)
  const weekStartDay = startOfDay(weekStart);
  const [weekFood, weekBurn] = await Promise.all([
    FoodLog.find({ userId, date: { $gte: weekStartDay, $lte: todayEnd } }),
    ActivityLog.find({ userId, date: { $gte: weekStartDay, $lte: todayEnd } }),
  ]);
  const weeklyConsumed = weekFood.reduce((sum, l) => sum + (l.calories || 0), 0);
  const weeklyBurned = weekBurn.reduce((sum, l) => sum + (l.caloriesBurned || 0), 0);
  const weeklyBalance = weeklyConsumed - weeklyBurned;

  // Most active workout day this week
  const sessionsByWeekday = new Map(); // label -> sessions
  for (const a of weekActivities) {
    const label = new Date(a.date).toLocaleDateString(undefined, { weekday: "long" });
    sessionsByWeekday.set(label, (sessionsByWeekday.get(label) || 0) + 1);
  }
  let mostActiveDay = null;
  let mostActiveSessions = 0;
  for (const [label, count] of sessionsByWeekday.entries()) {
    if (count > mostActiveSessions) {
      mostActiveSessions = count;
      mostActiveDay = label;
    }
  }

  // 7-day chart data
  const days = 7;
  const dayKeys = [];
  const dayLabels = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = dateKey(d);
    dayKeys.push(key);
    dayLabels.push(d.toLocaleDateString(undefined, { month: "short", day: "numeric" }));
  }

  const since7 = startOfDay(new Date(now.getTime() - (days - 1) * 24 * 60 * 60 * 1000));
  const [food7, act7] = await Promise.all([
    FoodLog.find({ userId, date: { $gte: since7, $lte: todayEnd } }),
    ActivityLog.find({ userId, date: { $gte: since7, $lte: todayEnd } }),
  ]);

  const consumedByDay = Object.fromEntries(dayKeys.map((k) => [k, 0]));
  const burnedByDay = Object.fromEntries(dayKeys.map((k) => [k, 0]));
  const sessionsByDay = Object.fromEntries(dayKeys.map((k) => [k, 0]));

  for (const f of food7) consumedByDay[dateKey(f.date)] = (consumedByDay[dateKey(f.date)] || 0) + (f.calories || 0);
  for (const a of act7) {
    burnedByDay[dateKey(a.date)] = (burnedByDay[dateKey(a.date)] || 0) + (a.caloriesBurned || 0);
    sessionsByDay[dateKey(a.date)] = (sessionsByDay[dateKey(a.date)] || 0) + 1;
  }

  const caloriesSeries = dayKeys.map((k, idx) => ({
    date: k,
    label: dayLabels[idx],
    consumed: consumedByDay[k] || 0,
    burned: burnedByDay[k] || 0,
  }));

  const workoutSeries = dayKeys.map((k, idx) => ({
    date: k,
    label: dayLabels[idx],
    sessions: sessionsByDay[k] || 0,
  }));

  // Weight chart (last 12 points)
  const weightLogs = await WeightLog.find({ userId }).sort({ date: 1 }).limit(3000);
  const weightAsc = weightLogs.map((w) => ({ date: w.date, weight: w.weight }));
  const weightTail = weightAsc.slice(Math.max(0, weightAsc.length - 12));
  const weightSeries = weightTail.map((w) => ({
    date: dateKey(w.date),
    label: new Date(w.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    weight: w.weight,
  }));

  // Insight messages
  const insights = [];
  insights.push({
    type: "workout",
    title: "Workout consistency",
    message: `You exercised ${distinctWorkoutDays} day${distinctWorkoutDays === 1 ? "" : "s"} this week.`,
    meta: { workoutConsistencyPct, distinctWorkoutDays, workoutSessionsThisWeek },
  });

  const balance = caloriesConsumedToday - caloriesBurnedToday;
  insights.push({
    type: "calories",
    title: "Calorie balance",
    message: `You consumed ${caloriesConsumedToday} calories but burned ${caloriesBurnedToday} calories today.`,
    meta: { balance },
  });

  const trend = weightTrend(weightTail);
  insights.push({
    type: "weight",
    title: "Weight trend",
    message:
      currentWeight == null
        ? "Log your weight to see trends over time."
        : `Your weight trend is ${trend.label}${trend.label === "stable" ? "." : " overall."}`,
    meta: { slopePerDay: trend.slopePerDay, label: trend.label },
  });

  // Weekly surplus/deficit insight
  insights.push({
    type: "calories",
    title: "Weekly calorie balance",
    message:
      weeklyBalance > 0
        ? `You consumed more calories than you burned this week (≈ +${weeklyBalance}).`
        : weeklyBalance < 0
          ? `You burned more calories than you consumed this week (≈ ${weeklyBalance}).`
          : "Your weekly calorie intake matches calories burned so far this week.",
    meta: { weeklyConsumed, weeklyBurned, weeklyBalance },
  });

  // Monthly weight change (last 30 days)
  let weightMonthlyDelta = null;
  const monthAgo = new Date(now);
  monthAgo.setDate(monthAgo.getDate() - 30);
  const monthWeights = weightAsc.filter((w) => new Date(w.date) >= monthAgo);
  if (monthWeights.length >= 2) {
    const startW = monthWeights[0].weight;
    const endW = monthWeights[monthWeights.length - 1].weight;
    weightMonthlyDelta = Number((endW - startW).toFixed(1));
    insights.push({
      type: "weight",
      title: "Monthly change",
      message:
        weightMonthlyDelta < 0
          ? `Your weight decreased by ${Math.abs(weightMonthlyDelta)} kg this month.`
          : weightMonthlyDelta > 0
            ? `Your weight increased by ${weightMonthlyDelta} kg this month.`
            : "Your weight stayed stable this month.",
      meta: { deltaKg: weightMonthlyDelta, startKg: startW, endKg: endW },
    });
  }

  if (mostActiveDay) {
    insights.push({
      type: "workout",
      title: "Most active day",
      message: `Your most active workout day this week was ${mostActiveDay} (${mostActiveSessions} session${mostActiveSessions === 1 ? "" : "s"}).`,
      meta: { mostActiveDay, mostActiveSessions },
    });
  }

  // ── Vision Trainer insights (Phase 2) ──
  let aiWorkoutsThisWeek = 0;
  let avgFormAccuracy = 0;
  let totalAiReps = 0;

  try {
    const visionSessions = await VisionSession.find({
      userId,
      completedAt: { $gte: since7 },
    });

    if (visionSessions.length > 0) {
      aiWorkoutsThisWeek = visionSessions.length;
      totalAiReps = visionSessions.reduce((s, v) => s + (v.totalReps || 0), 0);
      const accValues = visionSessions
        .map((v) => v.formAccuracy)
        .filter((v) => v != null && isFinite(v));
      avgFormAccuracy =
        accValues.length > 0
          ? Math.round(accValues.reduce((a, b) => a + b, 0) / accValues.length)
          : 0;

      // Get all sessions (30 days) for richer insights
      const thirtyDaysAgo = new Date(now);
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const allVisionSessions = await VisionSession.find({
        userId,
        completedAt: { $gte: thirtyDaysAgo },
      }).sort({ completedAt: -1 });

      const visionInsights = generateVisionInsights(allVisionSessions, act7);
      insights.push(...visionInsights);
    }
  } catch {
    // VisionSession collection may not exist yet — silently skip
  }

  return res.json({
    cards: {
      caloriesConsumedToday,
      caloriesBurnedToday,
      currentWeight,
      workoutSessionsThisWeek,
      distinctWorkoutDays,
      weightTrendKg: weightMonthlyDelta,
      aiWorkoutsThisWeek,
      avgFormAccuracy,
      totalAiReps,
    },
    charts: {
      weightSeries,
      caloriesSeries,
      workoutSeries,
    },
    insights,
    progress: {
      dailyCalorieBalance: balance,
      weeklyBalance,
      workoutConsistencyPct,
    },
  });
}

module.exports = { getSummary };
