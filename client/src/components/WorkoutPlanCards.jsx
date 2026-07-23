import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const FOCUS_COLORS = {
  full_body: "from-neon-blue/20 to-neon-purple/10",
  upper: "from-orange-500/20 to-rose-500/10",
  lower: "from-emerald-500/20 to-teal-500/10",
  core: "from-amber-500/20 to-yellow-500/10",
};

const STATUS_STYLES = {
  scheduled: { label: "Scheduled", color: "text-neon-blue", bg: "bg-neon-blue/15" },
  partial: { label: "Partial", color: "text-amber-400", bg: "bg-amber-500/15" },
  completed: { label: "Completed", color: "text-neon-green", bg: "bg-neon-green/15" },
  missed: { label: "Missed", color: "text-rose-400", bg: "bg-rose-500/15" },
  skipped: { label: "Skipped", color: "text-slate-400", bg: "bg-slate-500/15" },
};

export default function PlannedExerciseRow({ exercise, index, planMetadata }) {
  const isVision = exercise.visionSupported;
  const visionExId = exercise.visionExerciseId || (exercise.exerciseId === "pushup" ? "pushup" : exercise.exerciseId === "squat_bodyweight" ? "squat" : exercise.exerciseId === "lunge_bodyweight" ? "lunge" : exercise.exerciseId === "bicep_curl_dumbbell" ? "bicep-curl" : null);

  return (
    <motion.div
      className="flex items-center gap-3 rounded-xl bg-white/[0.03] border border-white/5 px-4 py-3 hover:bg-white/[0.06] transition-colors"
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04, duration: 0.25 }}
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-xs font-bold text-slate-400">
        {index + 1}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-white truncate">{exercise.exerciseName}</span>
          {isVision && (
            <span className="flex-shrink-0 inline-flex items-center gap-0.5 rounded-md bg-neon-purple/20 px-1.5 py-0.5 text-[10px] font-bold text-neon-purple">
              👁 AI
            </span>
          )}
        </div>
        {exercise.notes && (
          <div className="text-[10px] text-slate-500 mt-0.5">{exercise.notes}</div>
        )}
      </div>
      <div className="flex items-center gap-3 text-xs text-slate-400">
        <div>
          <span className="font-bold text-white">{exercise.sets}</span> sets
        </div>
        <div>
          <span className="font-bold text-white">{exercise.reps}</span> reps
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
            className="rounded-lg bg-neon-purple/20 border border-neon-purple/30 px-2.5 py-1 text-[10px] font-bold text-neon-purple hover:bg-neon-purple/30 transition-all flex items-center gap-1"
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
      <div className="glass-strong rounded-3xl p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-lg">😌</div>
          <div>
            <div className="text-sm font-bold text-white">Rest Day</div>
            <div className="text-xs text-slate-400">Recovery is part of the plan. Take it easy today.</div>
          </div>
        </div>
      </div>
    );
  }

  const focus = workout.focus || "full_body";
  const gradient = FOCUS_COLORS[focus] || FOCUS_COLORS.full_body;
  const statusStyle = STATUS_STYLES[workout.status] || STATUS_STYLES.scheduled;

  return (
    <div className={`glass-strong rounded-3xl overflow-hidden`}>
      {/* Header */}
      <div className={`bg-gradient-to-r ${gradient} px-6 py-4 border-b border-white/5`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Today's Workout</div>
            <div className="text-xl font-extrabold text-white tracking-tight">{workout.title}</div>
          </div>
          <div className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${statusStyle.bg} ${statusStyle.color}`}>
            {statusStyle.label}
          </div>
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
  const statusStyle = STATUS_STYLES[day.status] || STATUS_STYLES.scheduled;

  return (
    <div className={`rounded-2xl border p-4 transition-all ${
      isToday
        ? "border-neon-blue/40 bg-neon-blue/5 ring-1 ring-neon-blue/20"
        : "border-white/5 bg-white/[0.02]"
    }`}>
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
            {day.dayLabel}
          </div>
          <div className="text-xs text-slate-400">{day.scheduledDateLocal}</div>
        </div>
        <div className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${statusStyle.bg} ${statusStyle.color}`}>
          {statusStyle.label}
        </div>
      </div>
      <div className="text-sm font-bold text-white mb-2">{day.title}</div>
      <div className="text-xs text-slate-500">
        {(day.exercises || []).length} exercises
      </div>
    </div>
  );
}
