/**
 * planContributionService.js — Phase 3F
 *
 * Core service for recording plan contributions (vision_verified & self_reported)
 * and server-side progress/status derivation for scheduled workout days.
 *
 * Key Principles:
 *   - 100% target requirement: an exercise is completed ONLY when total completed reps >= target reps.
 *   - Server-side status derivation: status ("scheduled", "partial", "completed", "missed", "skipped") is NEVER trusted from client.
 *   - Multiple contributions supported: multiple Vision sessions can contribute to 1 planned exercise.
 *   - Idempotency: Duplicate sessionRequestId records return existing contribution.
 *   - Zero-rep sessions create no contribution.
 */

const PlanContribution = require("../models/PlanContribution");
const PlanProgress = require("../models/PlanProgress");
const WorkoutPlan = require("../models/WorkoutPlan");
const WorkoutPlanWeek = require("../models/WorkoutPlanWeek");
const { startOfWeekMonday, dateKey } = require("./dateUtils");

/**
 * Record a plan contribution idempotently.
 *
 * @param {Object} params
 * @param {string} params.userId
 * @param {string} params.planId
 * @param {number} [params.planVersion=1]
 * @param {string} params.planDayId
 * @param {string} params.scheduledDateLocal
 * @param {string} params.plannedExerciseId
 * @param {string} params.exerciseId
 * @param {"vision_verified" | "self_reported"} params.sourceType
 * @param {string} params.sourceId
 * @param {string} [params.sessionRequestId]
 * @param {number} params.completedReps
 * @param {number} [params.completedSets=1]
 * @param {number} [params.formAccuracy]
 * @returns {Promise<{ contribution: Object, created: boolean }>}
 */
async function recordContribution(params) {
  const {
    userId,
    planId,
    planVersion = 1,
    planDayId,
    scheduledDateLocal,
    plannedExerciseId,
    exerciseId,
    sourceType,
    sourceId,
    sessionRequestId = null,
    completedReps,
    completedSets = 1,
    formAccuracy = null,
  } = params;

  // Validation: Zero-rep sessions create NO contribution
  if (!completedReps || completedReps <= 0) {
    return { contribution: null, created: false, message: "Zero-rep sessions do not create contributions." };
  }

  // Check idempotency by sessionRequestId
  if (sessionRequestId) {
    const existingReq = await PlanContribution.findOne({ sessionRequestId });
    if (existingReq) {
      return { contribution: existingReq, created: false };
    }
  }

  // Check global source deduplication
  const existingSource = await PlanContribution.findOne({ userId, sourceType, sourceId });
  if (existingSource) {
    return { contribution: existingSource, created: false };
  }

  try {
    const contribution = await PlanContribution.create({
      userId,
      planId,
      planVersion,
      planDayId,
      scheduledDateLocal,
      plannedExerciseId: String(plannedExerciseId),
      exerciseId,
      sourceType,
      sourceId,
      sessionRequestId,
      completedReps,
      completedSets,
      formAccuracy: formAccuracy != null ? Number(formAccuracy) : null,
    });

    return { contribution, created: true };
  } catch (err) {
    // Handle duplicate key race conditions
    if (err.code === 11000) {
      if (sessionRequestId) {
        const existingReq = await PlanContribution.findOne({ sessionRequestId });
        if (existingReq) return { contribution: existingReq, created: false };
      }
      const existingSource = await PlanContribution.findOne({ userId, sourceType, sourceId });
      if (existingSource) return { contribution: existingSource, created: false };
    }
    throw err;
  }
}

/**
 * Recomputes exercise progress and day status from authoritative PlanContribution records.
 *
 * @param {string} userId
 * @param {string} scheduledDateLocal - "YYYY-MM-DD"
 * @returns {Promise<Object>} Updated day progress
 */
async function recomputeDayProgress(userId, scheduledDateLocal) {
  const plan = await WorkoutPlan.findOne({ userId, status: "active" });
  if (!plan) return { success: false, message: "No active plan found." };

  const weekStart = dateKey(startOfWeekMonday(new Date(scheduledDateLocal)));
  const week = await WorkoutPlanWeek.findOne({
    userId,
    planId: plan._id,
    weekStartDate: weekStart,
  });

  if (!week) return { success: false, message: "No week schedule found." };

  const scheduledDay = week.scheduledDays.find((d) => d.scheduledDateLocal === scheduledDateLocal);
  if (!scheduledDay) return { success: false, message: "No scheduled day found for date." };

  const isExplicitSkipped = scheduledDay.status === "skipped";
  const planDay = plan.days.find((d) => d._id.toString() === scheduledDay.planDayId.toString());
  const plannedExercises = planDay?.exercises || [];

  // Fetch all contributions for this user & date
  const contributions = await PlanContribution.find({ userId, scheduledDateLocal });

  // Map contributions by plannedExerciseId (or exerciseId fallback)
  const contributionMap = {};
  for (const c of contributions) {
    const key = String(c.plannedExerciseId || c.exerciseId);
    if (!contributionMap[key]) contributionMap[key] = { reps: 0, sets: 0, sources: new Set() };
    contributionMap[key].reps += c.completedReps || 0;
    contributionMap[key].sets += c.completedSets || 1;
    contributionMap[key].sources.add(c.sourceType);
  }

  const completedExerciseIds = [];
  const exerciseProgress = [];
  let totalPlannedReps = 0;
  let totalDoneReps = 0;
  let hasAnyProgress = false;

  for (const ex of plannedExercises) {
    const plannedKey = String(ex._id || ex.exerciseId);
    const targetSets = ex.sets || 1;
    const targetRepsPerSet = ex.reps || 1;
    const targetRepsTotal = targetSets * targetRepsPerSet;
    totalPlannedReps += targetRepsTotal;

    const contrib = contributionMap[plannedKey] || contributionMap[ex.exerciseId] || { reps: 0, sets: 0, sources: new Set() };
    const doneReps = contrib.reps;
    const doneSets = contrib.sets;

    totalDoneReps += Math.min(doneReps, targetRepsTotal);

    // Strict Set-Level Completion Logic:
    // Requires both sets and reps to meet targets. A 1x30 does not satisfy a 3x10.
    const isCompleted = doneSets >= targetSets && doneReps >= targetRepsTotal && targetRepsTotal > 0;

    if (isCompleted) {
      completedExerciseIds.push(ex.exerciseId);
    }
    if (doneReps > 0 || doneSets > 0) {
      hasAnyProgress = true;
    }

    const progData = {
      userId,
      planId: plan._id,
      planDayId: scheduledDay.planDayId,
      scheduledDateLocal,
      plannedExerciseId: plannedKey,
      exerciseId: ex.exerciseId,
      targetSets,
      targetReps: targetRepsPerSet,
      completedSets: doneSets,
      completedReps: doneReps,
      isCompleted,
      sources: Array.from(contrib.sources),
    };

    // Upsert PlanProgress
    await PlanProgress.findOneAndUpdate(
      { userId, scheduledDateLocal, plannedExerciseId: plannedKey },
      { $set: progData },
      { upsert: true, new: true }
    );

    exerciseProgress.push({ ...progData, exerciseName: ex.exerciseName, totalTargetReps: targetRepsTotal });
  }

  // Derive day status on server (NEVER trust client status)
  let newStatus = scheduledDay.status;
  if (!isExplicitSkipped || hasAnyProgress) {
    const totalPlannedCount = plannedExercises.length;
    const completedCount = completedExerciseIds.length;

    if (totalPlannedCount > 0 && completedCount === totalPlannedCount) {
      newStatus = "completed";
    } else if (hasAnyProgress) {
      newStatus = "partial";
    } else {
      // Check if date is in the past
      const todayKey = dateKey(new Date());
      if (scheduledDateLocal < todayKey) {
        newStatus = "missed";
      } else {
        newStatus = "scheduled";
      }
    }
  }

  // Update WorkoutPlanWeek
  scheduledDay.status = newStatus;
  scheduledDay.completedExerciseIds = [...new Set(completedExerciseIds)];
  await week.save();

  return {
    success: true,
    scheduledDateLocal,
    status: newStatus,
    completedExerciseIds: scheduledDay.completedExerciseIds,
    exerciseProgress,
    overallProgress: {
      totalPlannedExercises: plannedExercises.length,
      completedExercises: completedExerciseIds.length,
      totalPlannedReps,
      totalDoneReps,
      pct: totalPlannedReps > 0 ? Math.round((totalDoneReps / totalPlannedReps) * 100) : 0,
    },
  };
}

module.exports = { recordContribution, recomputeDayProgress };
