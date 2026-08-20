/**
 * planController.js — Phase 3D
 *
 * Handles workout plan API endpoints:
 *   GET  /api/plan/active  → active plan
 *   GET  /api/plan/today   → today's workout
 *   GET  /api/plan/week    → this week's schedule
 *   POST /api/plan/generate → generate or regenerate plan
 */

const WorkoutPlan = require("../models/WorkoutPlan");
const WorkoutPlanWeek = require("../models/WorkoutPlanWeek");
const UserFitnessProfile = require("../models/UserFitnessProfile");
const { generateWorkoutPlan, generateWeekSchedule } = require("../services/planEngine");
const { calculateWeekActiveCalorieTargets } = require("../services/activeCalorieEngine");
const { runSafetyChecks } = require("../services/safetyChecks");
const { getCurrentWeight } = require("../services/progressService");
const { dateKey, startOfWeekMondayStr, toLocalDateString } = require("../services/dateUtils");
const mongoose = require("mongoose");

/**
 * Execute operations within a MongoDB transaction if supported by the server topology,
 * falling back to non-transaction execution if running on a standalone MongoDB instance.
 */
async function executeTransaction(fn) {
  let session = null;
  let transactionStarted = false;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
    transactionStarted = true;
  } catch (err) {
    if (session) {
      try { await session.endSession(); } catch (_) {}
      session = null;
    }
  }

  if (transactionStarted && session) {
    try {
      const result = await fn(session);
      await session.commitTransaction();
      await session.endSession();
      return result;
    } catch (err) {
      if (session) {
        try { await session.abortTransaction(); } catch (_) {}
        try { await session.endSession(); } catch (_) {}
      }
      const isNotSupported =
        err?.code === 20 ||
        err?.codeName === "IllegalOperation" ||
        err?.message?.includes("Transaction numbers are only allowed") ||
        err?.message?.includes("replica set");

      if (isNotSupported) {
        return await fn(null);
      }
      throw err;
    }
  } else {
    return await fn(null);
  }
}

/**
 * GET /api/plan/active
 * Returns the user's active workout plan (or null).
 */
async function getActivePlan(req, res) {
  const plan = await WorkoutPlan.findOne({ userId: req.user.id, status: "active" });
  return res.json({ plan: plan || null });
}

/**
 * Ensure a plan has a startDate. For legacy plans created before the startDate field
 * was introduced, derive it from the earliest persisted WorkoutPlanWeek record.
 * Never falls back to wall-clock new Date().
 *
 * @param {Object} plan - Mongoose WorkoutPlan document
 * @returns {Object} plan (mutated in place if startDate was backfilled and saved)
 */
async function ensurePlanStartDate(plan) {
  if (plan.startDate) return plan;

  // Derive from the earliest persisted week schedule
  const earliestWeek = await WorkoutPlanWeek.findOne(
    { planId: plan._id },
    { weekStartDate: 1 },
    { sort: { weekStartDate: 1 } }
  );

  if (earliestWeek && earliestWeek.weekStartDate) {
    plan.startDate = earliestWeek.weekStartDate;
    try {
      await plan.save();
    } catch (_) {
      // Non-fatal — the in-memory value is still usable for this request
    }
  }

  return plan;
}

/**
 * Compute the correct plan-anchored week number and week-start Monday
 * for a given date.  This avoids the bug where startOfWeekMondayStr(now)
 * returns a Monday *before* the plan's startDate, causing the DB lookup
 * to miss the stored week and cascade into a wrong weekNum.
 *
 * If the plan has no startDate (legacy), falls back to the calendar-week
 * lookup using startOfWeekMondayStr(now).
 *
 * @returns {{ weekStart: string, weekNum: number }}
 */
function computeCurrentPlanWeek(plan, now, timezone) {
  if (!plan.startDate) {
    // Legacy path — no startDate, use calendar week
    return {
      weekStart: startOfWeekMondayStr(now, timezone),
      weekNum: null, // will be computed from DB count
    };
  }

  // Parse plan startDate and today as local-noon dates to safely diff days
  const [sy, sm, sd] = plan.startDate.split("-").map(Number);
  const start = new Date(sy, sm - 1, sd, 12, 0, 0);

  const todayStr = toLocalDateString(now, timezone);
  const [ty, tm, td] = todayStr.split("-").map(Number);
  const today = new Date(ty, tm - 1, td, 12, 0, 0);

  const diffMs = today.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));

  if (diffDays < 0) {
    // Today is before the plan starts — show week 1
    return { weekStart: plan.startDate, weekNum: 1 };
  }

  const weekIndex = Math.floor(diffDays / 7); // 0-based
  const weekNum = weekIndex + 1;

  // Compute the Monday of this plan-week
  const anchor = new Date(sy, sm - 1, sd, 12, 0, 0);
  anchor.setDate(anchor.getDate() + weekIndex * 7);
  const y = anchor.getFullYear();
  const m = String(anchor.getMonth() + 1).padStart(2, "0");
  const d = String(anchor.getDate()).padStart(2, "0");

  return { weekStart: `${y}-${m}-${d}`, weekNum };
}

/**
 * GET /api/plan/today
 * Returns today's planned workout (if any) from the active plan.
 */
async function getTodayWorkout(req, res) {
  const profile = await UserFitnessProfile.findOne({ userId: req.user.id });
  const timezone = profile?.timezone || "UTC";
  const todayDateLocal = toLocalDateString(new Date(), timezone);

  const plan = await WorkoutPlan.findOne({ userId: req.user.id, status: "active" });
  if (!plan) {
    return res.json({ workout: null, isRestDay: false, todayDateLocal, message: "No active plan." });
  }

  // Backfill startDate for legacy plans from persisted week data
  await ensurePlanStartDate(plan);

  // Compute plan-anchored week number and Monday for today
  const { weekStart, weekNum: computedWeekNum } = computeCurrentPlanWeek(plan, new Date(), timezone);

  // Find or generate this week's schedule
  let week = await WorkoutPlanWeek.findOne({
    userId: req.user.id,
    planId: plan._id,
    weekStartDate: weekStart,
  });

  if (!week) {
    // Determine week number: use plan-anchored value, or fall back to DB count for legacy plans
    const weekNum = computedWeekNum || (await WorkoutPlanWeek.countDocuments({
      userId: req.user.id,
      planId: plan._id,
    }) + 1);

    const schedule = generateWeekSchedule(plan, weekNum, new Date(), timezone);
    week = await WorkoutPlanWeek.create({
      userId: req.user.id,
      planId: plan._id,
      planVersion: plan.planVersion,
      weekStartDate: schedule.weekStartDate,
      planWeekNumber: weekNum,
      scheduledDays: schedule.scheduledDays,
    });
  }

  // Find today's scheduled workout
  const todayScheduled = week.scheduledDays.find((d) => d.scheduledDateLocal === todayDateLocal);

  if (!todayScheduled) {
    return res.json({ workout: null, isRestDay: true, todayDateLocal, message: "Rest day today." });
  }

  // Find the plan day details
  const planDay = plan.days.find(
    (d) => d._id.toString() === todayScheduled.planDayId.toString()
  );

  return res.json({
    workout: {
      ...todayScheduled.toObject(),
      exercises: planDay?.exercises || [],
      focus: planDay?.focus || null,
    },
    isRestDay: false,
    todayDateLocal,
    planName: plan.templateId,
    weekNumber: week.planWeekNumber,
  });
}

/**
 * GET /api/plan/week
 * Returns the current week's schedule with exercise details.
 */
async function getWeekSchedule(req, res) {
  const profile = await UserFitnessProfile.findOne({ userId: req.user.id });
  const timezone = profile?.timezone || "UTC";
  const todayDateLocal = toLocalDateString(new Date(), timezone);

  const plan = await WorkoutPlan.findOne({ userId: req.user.id, status: "active" });
  if (!plan) {
    return res.json({ week: null, plan: null, todayDateLocal, message: "No active plan." });
  }

  // Backfill startDate for legacy plans from persisted week data
  await ensurePlanStartDate(plan);

  // Compute plan-anchored week number and Monday for today
  const { weekStart, weekNum: computedWeekNum } = computeCurrentPlanWeek(plan, new Date(), timezone);

  let week = await WorkoutPlanWeek.findOne({
    userId: req.user.id,
    planId: plan._id,
    weekStartDate: weekStart,
  });

  if (!week) {
    // Determine week number: use plan-anchored value, or fall back to DB count for legacy plans
    const weekNum = computedWeekNum || (await WorkoutPlanWeek.countDocuments({
      userId: req.user.id,
      planId: plan._id,
    }) + 1);

    const schedule = generateWeekSchedule(plan, weekNum, new Date(), timezone);
    week = await WorkoutPlanWeek.create({
      userId: req.user.id,
      planId: plan._id,
      planVersion: plan.planVersion,
      weekStartDate: schedule.weekStartDate,
      planWeekNumber: weekNum,
      scheduledDays: schedule.scheduledDays,
    });
  }

  // Enrich scheduled days with exercise details
  const enrichedDays = week.scheduledDays.map((sd) => {
    const planDay = plan.days.find(
      (d) => d._id.toString() === sd.planDayId.toString()
    );
    return {
      ...sd.toObject(),
      exercises: planDay?.exercises || [],
      focus: planDay?.focus || null,
    };
  });
  
  const todayScheduled = enrichedDays.find(d => d.scheduledDateLocal === todayDateLocal) || null;

  return res.json({
    week: {
      ...week.toObject(),
      scheduledDays: enrichedDays,
    },
    plan: {
      templateId: plan.templateId,
      experience: plan.experience,
      goal: plan.goal,
      totalDays: plan.days.length,
    },
    todayDateLocal,
    todayScheduled,
  });
}

/**
 * POST /api/plan/generate
 * Generates a new workout plan from the user's fitness profile.
 * Archives existing active plan if any.
 */
async function generatePlan(req, res) {
  const { forceRegenerate } = req.body || {};
  
  // 1. Load profile
  const profile = await UserFitnessProfile.findOne({ userId: req.user.id });
  if (!profile) {
    return res.status(404).json({ message: "Fitness profile not found. Complete onboarding first." });
  }
  if (profile.onboarding.status !== "completed") {
    return res.status(400).json({ message: "Complete onboarding before generating a workout plan." });
  }

  // 2. Safety checks
  let weightKg = await getCurrentWeight(req.user.id);
  if (!weightKg) weightKg = profile.baselineWeightKg;

  const age = profile.age;
  const sex = profile.gender === "female" ? "female" : profile.gender === "male" ? "male" : "other";

  const safety = runSafetyChecks({
    age,
    sex,
    heightCm: profile.heightCm,
    weightKg: weightKg || 70,
    goal: profile.fitnessGoal,
    healthConditions: profile.healthConditions || [],
  });

  if (!safety.allowed) {
    return res.status(400).json({
      message: "Cannot generate workout plan due to safety constraints.",
      errors: safety.errors,
    });
  }

  // 3. Generate plan
  const timezone = profile.timezone || "UTC";
  const result = generateWorkoutPlan({
    goal: profile.fitnessGoal,
    experienceLevel: "beginner", // fallback or derive
    availableWorkoutDays: profile.availableWorkoutDays || [],
    availableEquipment: [],
    preferredWorkoutDuration: 60,
    workoutEnvironment: "gym",
    limitations: profile.healthConditions || [],
    healthNotes: profile.healthNotes || "",
    timezone,
  });

  if (!result.success) {
    return res.status(400).json({ message: result.error });
  }

  // 4. Check existing plan for idempotency
  const existingActivePlan = await WorkoutPlan.findOne({ userId: req.user.id, status: "active" });
  if (existingActivePlan && !forceRegenerate) {
    if (existingActivePlan.generationFingerprint === result.planData.generationFingerprint) {
      return res.status(200).json({
        plan: existingActivePlan,
        isExisting: true,
        message: "Active plan is already up-to-date with current profile.",
      });
    } else {
      return res.status(400).json({
        error: "plan_outdated",
        message: "Active plan is outdated due to profile changes. Pass forceRegenerate: true to regenerate.",
        existingPlanId: existingActivePlan._id,
      });
    }
  }

  // 5. Atomic creation with transaction (or fallback for standalone Mongo)
  try {
    const { newPlan, firstWeek } = await executeTransaction(async (session) => {
      const planVersion = existingActivePlan ? existingActivePlan.planVersion + 1 : 1;

      const newPlanDoc = new WorkoutPlan({
        userId: req.user.id,
        ...result.planData,
        planVersion,
      });
      await newPlanDoc.save(session ? { session } : undefined);

      const weekSchedule = generateWeekSchedule(
        newPlanDoc,
        1,
        new Date(),
        timezone
      );

      // Calculate active calorie targets for each scheduled day
      const exerciseLibrary = require("../data/exerciseLibrary.json");
      const exerciseLibraryMap = {};
      for (const ex of exerciseLibrary.exercises) {
        exerciseLibraryMap[ex.id] = ex;
      }

      const enrichedScheduledDays = weekSchedule.scheduledDays.map(sd => {
        const planDay = newPlanDoc.days.find(d => d._id.toString() === sd.planDayId.toString());
        return {
          ...sd,
          exercises: planDay?.exercises || [],
          isRestDay: planDay?.isRestDay || false,
        };
      });

      const acResult = calculateWeekActiveCalorieTargets({
        scheduledDays: enrichedScheduledDays,
        planDays: newPlanDoc.days.map(d => d.toObject ? d.toObject() : d),
        weightKg,
        exerciseLibraryMap,
      });

      // Apply active calorie targets to scheduled days
      const finalScheduledDays = weekSchedule.scheduledDays.map(sd => {
        const acDay = acResult.dailyTargets.find(d => d.scheduledDateLocal === sd.scheduledDateLocal);
        return { ...sd, activeCalorieTarget: acDay?.activeCalorieTarget || null };
      });

      const firstWeekDoc = new WorkoutPlanWeek({
        userId: req.user.id,
        planId: newPlanDoc._id,
        planVersion: newPlanDoc.planVersion,
        weekStartDate: weekSchedule.weekStartDate,
        planWeekNumber: 1,
        weeklyActiveCalorieTarget: acResult.weeklyTotal,
        scheduledDays: finalScheduledDays,
      });
      await firstWeekDoc.save(session ? { session } : undefined);

      if (existingActivePlan) {
        existingActivePlan.status = "superseded";
        existingActivePlan.deactivatedAt = new Date();
        await existingActivePlan.save(session ? { session } : undefined);
      }

      if (!profile.planSetup?.workoutPlanReady) {
        profile.planSetup = profile.planSetup || {};
        profile.planSetup.workoutPlanReady = true;
        await profile.save(session ? { session } : undefined);
      }

      return { newPlan: newPlanDoc, firstWeek: firstWeekDoc };
    });

    return res.status(201).json({
      plan: newPlan,
      week: firstWeek,
      warnings: safety.warnings || [],
      message: `Workout plan generated: ${result.templateDescription}`,
    });
  } catch (error) {
    console.error("[generatePlan] Execution failed:", error);
    return res.status(500).json({ message: "Failed to generate workout plan due to an internal error." });
  }
}

/**
 * POST /api/plan/update-day-status
 * Updates progress and status for a scheduled workout day.
 *
 * Body:
 *   - scheduledDateLocal (string, required): e.g. "2026-07-23"
 *   - completedExerciseIds (array of strings, optional): e.g. ["squat_bodyweight"]
 *   - status (string, optional): explicit status override ("completed", "skipped", "missed", "scheduled", "partial")
 */
async function updateDayStatus(req, res) {
  const { scheduledDateLocal, completedExerciseIds, status: explicitStatus } = req.body;

  if (!scheduledDateLocal) {
    return res.status(400).json({ message: "scheduledDateLocal is required." });
  }

  const plan = await WorkoutPlan.findOne({ userId: req.user.id, status: "active" });
  if (!plan) {
    return res.status(404).json({ message: "No active workout plan found." });
  }

  const weekStart = dateKey(startOfWeekMonday(new Date(scheduledDateLocal)));
  const week = await WorkoutPlanWeek.findOne({
    userId: req.user.id,
    planId: plan._id,
    weekStartDate: weekStart,
  });

  if (!week) {
    return res.status(404).json({ message: "Schedule for the specified week not found." });
  }

  const scheduledDay = week.scheduledDays.find((d) => d.scheduledDateLocal === scheduledDateLocal);
  if (!scheduledDay) {
    return res.status(404).json({ message: "No scheduled workout day found for this date." });
  }

  const planDay = plan.days.find((d) => d._id.toString() === scheduledDay.planDayId.toString());
  const totalPlannedExercises = planDay?.exercises?.length || 0;

  if (Array.isArray(completedExerciseIds)) {
    scheduledDay.completedExerciseIds = completedExerciseIds;
  }

  // Determine status transition
  if (explicitStatus) {
    const validStatuses = ["scheduled", "partial", "completed", "missed", "skipped"];
    if (!validStatuses.includes(explicitStatus)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(", ")}` });
    }
    scheduledDay.status = explicitStatus;
  } else if (Array.isArray(completedExerciseIds)) {
    const doneCount = completedExerciseIds.length;
    if (doneCount === 0) {
      scheduledDay.status = "scheduled";
    } else if (doneCount >= totalPlannedExercises && totalPlannedExercises > 0) {
      scheduledDay.status = "completed";
    } else {
      scheduledDay.status = "partial";
    }
  }

  await week.save();

  // Recompute day progress from authoritative PlanContribution records
  const { recomputeDayProgress } = require("../services/planContributionService");
  const progressResult = await recomputeDayProgress(req.user.id, scheduledDateLocal);

  return res.json({
    message: "Workout day status updated.",
    scheduledDay,
    progress: progressResult.overallProgress,
  });
}

/**
 * POST /api/plan/log-exercise
 * Manually logs progress for a planned exercise on a scheduled day.
 * Source: "self_reported".
 */
async function logPlannedExercise(req, res) {
  const {
    scheduledDateLocal,
    plannedExerciseId,
    exerciseId,
    completedReps,
    completedSets = 1,
    sessionRequestId,
  } = req.body;

  if (!scheduledDateLocal || !plannedExerciseId || !exerciseId || !completedReps) {
    return res.status(400).json({
      message: "scheduledDateLocal, plannedExerciseId, exerciseId, and completedReps are required.",
    });
  }

  const plan = await WorkoutPlan.findOne({ userId: req.user.id, status: "active" });
  if (!plan) {
    return res.status(404).json({ message: "No active workout plan found." });
  }

  const weekStart = dateKey(startOfWeekMonday(new Date(scheduledDateLocal)));
  const week = await WorkoutPlanWeek.findOne({
    userId: req.user.id,
    planId: plan._id,
    weekStartDate: weekStart,
  });

  if (!week) {
    return res.status(404).json({ message: "Schedule for specified date not found." });
  }

  const scheduledDay = week.scheduledDays.find((d) => d.scheduledDateLocal === scheduledDateLocal);
  if (!scheduledDay) {
    return res.status(404).json({ message: "No workout scheduled for this date." });
  }

  // Validate exercise ID belongs to scheduled day
  const planDay = plan.days.find((d) => d._id.toString() === scheduledDay.planDayId.toString());
  const validExercise = planDay?.exercises?.find(
    (e) => e._id.toString() === plannedExerciseId || e.exerciseId === exerciseId
  );

  if (!validExercise) {
    return res.status(400).json({ message: "Exercise does not belong to the scheduled workout day." });
  }

  const { recordContribution, recomputeDayProgress } = require("../services/planContributionService");

  const { contribution } = await recordContribution({
    userId: req.user.id,
    planId: plan._id,
    planVersion: plan.planVersion,
    planDayId: scheduledDay.planDayId,
    scheduledDateLocal,
    plannedExerciseId: validExercise._id.toString(),
    exerciseId: validExercise.exerciseId,
    sourceType: "self_reported",
    sourceId: sessionRequestId || require("crypto").randomUUID(),
    sessionRequestId: sessionRequestId || undefined,
    completedReps: Number(completedReps),
    completedSets: Number(completedSets) || 1,
  });

  const progressResult = await recomputeDayProgress(req.user.id, scheduledDateLocal);

  return res.status(201).json({
    message: "Exercise logged successfully.",
    contribution,
    progress: progressResult,
  });
}

module.exports = {
  getActivePlan,
  getTodayWorkout,
  getWeekSchedule,
  generatePlan,
  updateDayStatus,
  logPlannedExercise,
  restorePlan
};

const AIProposalEvent = require("../models/AIProposalEvent");

/**
 * POST /api/plan/restore/:historicalPlanId
 * Restores a historical plan by cloning it to a new active version.
 */
async function restorePlan(req, res) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const historicalPlanId = req.params.historicalPlanId;
    const oldPlan = await WorkoutPlan.findOne({ _id: historicalPlanId, userId: req.user.id }).session(session);

    if (!oldPlan) {
      throw new Error("Historical plan not found.");
    }

    const currentActive = await WorkoutPlan.findOne({ userId: req.user.id, isActive: true }).session(session);
    let nextVersion = 1;
    if (currentActive) {
      nextVersion = currentActive.version + 1;
      currentActive.isActive = false;
      currentActive.deactivatedAt = new Date();
      await currentActive.save({ session });
    }

    const newPlanObj = oldPlan.toObject();
    delete newPlanObj._id;
    delete newPlanObj.createdAt;
    delete newPlanObj.updatedAt;
    delete newPlanObj.deactivatedAt;
    newPlanObj.version = nextVersion;
    newPlanObj.isActive = true;
    newPlanObj.generatedFrom = {
      ...newPlanObj.generatedFrom,
      restoredFromId: oldPlan._id
    };

    const newPlan = new WorkoutPlan(newPlanObj);
    await newPlan.save({ session });

    await AIProposalEvent.create([{
      userId: req.user.id,
      eventType: "RESTORED",
      details: {
        restoredFromId: oldPlan._id,
        newPlanId: newPlan._id,
        newVersion: newPlan.version
      }
    }], { session });

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({ message: "Plan restored successfully.", plan: newPlan });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();

    if (err.message === "Historical plan not found.") {
      return res.status(404).json({ message: err.message });
    }
    return res.status(500).json({ message: "Error restoring plan." });
  }
}
