import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import StatusBadge from "./ui/StatusBadge";
import { IconWorkout } from "./Icons";

export default function PlannedExerciseRow({ exercise, index, planMetadata }) {
  const isVision = exercise.visionSupported;
  const visionExId = exercise.visionExerciseId || (exercise.exerciseId === "pushup" ? "pushup" : exercise.exerciseId === "squat_bodyweight" ? "squat" : exercise.exerciseId === "lunge_bodyweight" ? "lunge" : exercise.exerciseId === "bicep_curl_dumbbell" ? "bicep-curl" : null);

  return (
    <motion.div
      className="flex items-center gap-3 rounded-ft-sm bg-ft-surface-2/50 border border-ft-line/50 px-4 py-3 hover:bg-ft-surface-2 transition-colors"
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04, duration: 0.25 }}
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ft-surface-3 border border-ft-line font-mono text-xs font-bold text-ft-faint">
        {index + 1}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-ft-text truncate">{exercise.exerciseName}</span>
          {isVision && (
            <span className="flex-shrink-0 inline-flex items-center gap-0.5 rounded-md bg-ft-ember/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ft-ember">
              AI
            </span>
          )}
        </div>
        {exercise.notes && (
          <div className="text-[10px] text-ft-faint mt-0.5">{exercise.notes}</div>
        )}
      </div>
      <div className="flex items-center gap-3 font-mono text-xs text-ft-muted">
        <div>
          <span className="font-bold text-ft-text">{exercise.sets}</span> sets
        </div>
        <div>
          <span className="font-bold text-ft-text">{exercise.reps}</span> reps
        </div>
        {isVision && visionExId && (
          <Link
            to="/vision"
            state={{
              ...(planMetadata || {}),
              plannedExerciseId: exercise._id || exercise.exerciseId,
              exerciseId: visionExId,
              targetSets: exercise.sets,
              targetReps: exercise.reps,
            }}
            className="rounded-ft-sm border border-ft-ember/20 bg-ft-ember/10 px-2.5 py-1 font-mono text-[10px] font-bold text-ft-ember hover:bg-ft-ember/20 transition-all flex items-center gap-1"
          >
            ▶ Launch AI
          </Link>
        )}
      </div>
    </motion.div>
  );
}

export function TodayWorkoutCard({ workout, isRestDay }) {
  if (isRestDay || !workout) {
    return (
      <div className="rounded-ft-lg border border-ft-line bg-ft-surface p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-ft-sm bg-ft-surface-2 border border-ft-line">
            <IconWorkout className="w-5 h-5 text-ft-faint" />
          </div>
          <div>
            <div className="font-display text-sm font-bold text-ft-text">Rest Day</div>
            <div className="text-xs text-ft-muted">Recovery is part of the plan. Take it easy today.</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-ft-lg border border-ft-line bg-ft-surface overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-ft-line">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-1">Today's Workout</div>
            <div className="font-display text-xl font-bold text-ft-text tracking-tight">{workout.title}</div>
          </div>
          <StatusBadge status={workout.status || "scheduled"} />
        </div>
      </div>

      {/* Exercises */}
      <div className="p-4 space-y-2">
        {(workout.exercises || []).map((ex, idx) => (
          <PlannedExerciseRow
            key={ex._id || idx}
            exercise={ex}
            index={idx}
            planMetadata={{
              planId: workout.planId,
              planVersion: workout.planVersion,
              planDayId: workout.planDayId,
              scheduledDateLocal: workout.scheduledDateLocal,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function WeekDayCard({ day, isToday }) {
  return (
    <div className={`rounded-ft border p-4 transition-all ${
      isToday
        ? "border-ft-ember/30 bg-ft-ember/5 ring-1 ring-ft-ember/15"
        : "border-ft-line bg-ft-surface"
    }`}>
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint">
            {day.dayLabel}
          </div>
          <div className="font-mono text-[11px] text-ft-faint">{day.scheduledDateLocal}</div>
        </div>
        <StatusBadge status={day.status || "scheduled"} size="xs" />
      </div>
      <div className="font-display text-sm font-bold text-ft-text mb-1">{day.title}</div>
      <div className="font-mono text-[11px] text-ft-faint">
        {(day.exercises || []).length} exercises
      </div>
    </div>
  );
}
