const mongoose = require("mongoose");
const { validationResult } = require("express-validator");
const VisionSession = require("../models/VisionSession");
const ActivityLog = require("../models/ActivityLog");
const { generateVisionInsights } = require("./visionInsightEngine");

// ── Exercise metadata for the ActivityLog bridge ──
const EXERCISE_META = {
  squat:        { name: "Squats (AI Tracked)",     met: 5.0 },
  pushup:       { name: "Push-ups (AI Tracked)",   met: 3.8 },
  "bicep-curl": { name: "Bicep Curls (AI Tracked)", met: 3.0 },
  lunge:        { name: "Lunges (AI Tracked)",     met: 4.0 },
};

const VALID_EXERCISES = Object.keys(EXERCISE_META);

/**
 * POST /api/vision/session
 * Save a completed AI workout and auto-create an ActivityLog entry.
 *
 * Idempotency: Uses client-generated sessionRequestId. If the same
 * requestId is submitted twice, the existing session is returned
 * without creating duplicate ActivityLog or plan contribution entries.
 *
 * TDEE/Exercise-Calorie Policy: Burned calories are informational only.
 * They are NOT added back to the user's eating allowance.
 */
async function saveSession(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const {
    exerciseType,
    totalReps,
    goodFormReps,
    badFormReps,
    formAccuracy,
    sets = [],
    durationSeconds,
    caloriesBurned,
    sessionRequestId,
  } = req.body;

  // Require sessionRequestId for new sessions
  if (!sessionRequestId || typeof sessionRequestId !== "string" || !sessionRequestId.trim()) {
    return res.status(400).json({ message: "sessionRequestId is required." });
  }

  if (!VALID_EXERCISES.includes(exerciseType)) {
    return res
      .status(400)
      .json({ message: `Invalid exerciseType. Must be one of: ${VALID_EXERCISES.join(", ")}` });
  }

  // Sanity-cap calories (max ~2 kcal per rep as hard ceiling)
  const maxReasonable = Math.max(Number(totalReps) * 2, 1);
  const sanitizedCalories = Math.min(Number(caloriesBurned) || 0, maxReasonable);

  // ── 1. Try to create VisionSession (idempotent via unique index) ──
  let session;
  let isExisting = false;

  try {
    session = await VisionSession.create({
      userId: req.user.id,
      exerciseType,
      totalReps: Number(totalReps),
      goodFormReps: Number(goodFormReps),
      badFormReps: Number(badFormReps),
      formAccuracy: Number(formAccuracy),
      sets: Array.isArray(sets) ? sets.map(s => ({
        reps: Number(s.reps) || 0,
        goodFormReps: Number(s.goodFormReps) || 0,
        badFormReps: Number(s.badFormReps) || 0,
        formAccuracy: s.formAccuracy != null ? Number(s.formAccuracy) : null,
      })) : [],
      durationSeconds: Number(durationSeconds),
      caloriesBurned: sanitizedCalories,
      completedAt: new Date(),
      sessionRequestId: sessionRequestId.trim(),
    });
  } catch (err) {
    // Duplicate-key on { userId, sessionRequestId } → idempotent return
    if (err.code === 11000 && err.keyPattern && err.keyPattern.sessionRequestId) {
      session = await VisionSession.findOne({
        userId: req.user.id,
        sessionRequestId: sessionRequestId.trim(),
      });
      if (!session) {
        return res.status(500).json({ message: "Idempotency conflict. Please retry." });
      }
      isExisting = true;
    } else {
      throw err; // re-throw non-duplicate errors
    }
  }

  // If this was a duplicate request, return the existing session without side effects
  if (isExisting) {
    const existingActivity = await ActivityLog.findOne({
      userId: req.user.id,
      visionSessionId: session._id,
    });
    return res.status(200).json({ session, activityLog: existingActivity });
  }

  // ── 2. Auto-bridge to ActivityLog (idempotent via sparse unique index) ──
  const meta = EXERCISE_META[exerciseType];
  const durationMinutes = Math.max(1, Math.ceil(Number(durationSeconds) / 60));

  let activityLog;
  try {
    activityLog = await ActivityLog.create({
      userId: req.user.id,
      activityType: meta.name,
      met: meta.met,
      duration: durationMinutes,
      caloriesBurned: sanitizedCalories,
      date: session.completedAt,
      source: "ai-vision",
      visionSessionId: session._id,
      reps: Number(totalReps),
      formAccuracy: Number(formAccuracy),
    });
  } catch (bridgeErr) {
    // Duplicate-key on { userId, visionSessionId } → already bridged, silently succeed
    if (bridgeErr.code === 11000) {
      activityLog = await ActivityLog.findOne({
        userId: req.user.id,
        visionSessionId: session._id,
      });
    } else {
      throw bridgeErr;
    }
  }

  // ── 3. Phase 3F: Record PlanContribution if plan metadata provided ──
  const { planId, planVersion, planDayId, scheduledDateLocal, plannedExerciseId } = req.body;
  let planProgress = null;

  if (planId && planDayId && scheduledDateLocal && plannedExerciseId && Number(totalReps) > 0) {
    const { recordContribution, recomputeDayProgress } = require("../services/planContributionService");

    const validSets = Array.isArray(sets) ? sets.filter(s => s.reps > 0) : [];
    // If the client didn't send sets, but did reps, default to 1 set (backward compatibility)
    const completedSetsCount = validSets.length > 0 ? validSets.length : 1;

    await recordContribution({
      userId: req.user.id,
      planId,
      planVersion: Number(planVersion) || 1,
      planDayId,
      scheduledDateLocal,
      plannedExerciseId,
      exerciseId: exerciseType,
      sourceType: "vision_verified",
      sourceId: session._id.toString(),
      sessionRequestId: sessionRequestId.trim(),
      completedReps: Number(totalReps),
      completedSets: completedSetsCount,
      formAccuracy: Number(formAccuracy),
    });

    planProgress = await recomputeDayProgress(req.user.id, scheduledDateLocal);
  }

  return res.status(201).json({ session, activityLog, planProgress });
}

/**
 * GET /api/vision/history?exerciseType=&days=
 */
async function getHistory(req, res) {
  const { exerciseType, days } = req.query;
  const dayCount = Math.min(Math.max(Number(days) || 30, 1), 365);
  const since = new Date();
  since.setDate(since.getDate() - dayCount);

  const filter = { userId: req.user.id, completedAt: { $gte: since } };
  if (exerciseType && VALID_EXERCISES.includes(exerciseType)) {
    filter.exerciseType = exerciseType;
  }

  const sessions = await VisionSession.find(filter)
    .sort({ completedAt: -1 })
    .limit(100);

  return res.json({ sessions, since, days: dayCount });
}

/**
 * GET /api/vision/stats
 * Aggregated lifetime stats for the authenticated user.
 */
async function getStats(req, res) {
  const userId = new mongoose.Types.ObjectId(req.user.id);

  const [overall] = await VisionSession.aggregate([
    { $match: { userId } },
    {
      $group: {
        _id: null,
        totalSessions: { $sum: 1 },
        totalReps: { $sum: "$totalReps" },
        totalCalories: { $sum: "$caloriesBurned" },
        avgFormAccuracy: { $avg: "$formAccuracy" },
      },
    },
  ]);

  const byExercise = await VisionSession.aggregate([
    { $match: { userId } },
    {
      $group: {
        _id: "$exerciseType",
        sessions: { $sum: 1 },
        reps: { $sum: "$totalReps" },
        avgFormAccuracy: { $avg: "$formAccuracy" },
      },
    },
  ]);

  return res.json({
    totalSessions: overall?.totalSessions || 0,
    totalReps: overall?.totalReps || 0,
    totalCalories: Math.round(overall?.totalCalories || 0),
    avgFormAccuracy: Math.round(overall?.avgFormAccuracy || 0),
    byExercise: byExercise.reduce((acc, e) => {
      acc[e._id] = {
        sessions: e.sessions,
        reps: e.reps,
        avgFormAccuracy: Math.round(e.avgFormAccuracy),
      };
      return acc;
    }, {}),
  });
}

/**
 * GET /api/vision/insights
 * Vision-specific insights for the authenticated user.
 */
async function getVisionInsights(req, res) {
  const userId = req.user.id;
  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const [sessions, recentActivities] = await Promise.all([
    VisionSession.find({ userId, completedAt: { $gte: thirtyDaysAgo } })
      .sort({ completedAt: -1 })
      .limit(500),
    ActivityLog.find({ userId, date: { $gte: sevenDaysAgo } }),
  ]);

  const insights = generateVisionInsights(sessions, recentActivities);
  return res.json({ insights });
}

module.exports = { saveSession, getHistory, getStats, getVisionInsights };
