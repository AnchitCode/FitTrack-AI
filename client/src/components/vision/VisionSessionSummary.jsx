import React, { useState } from "react";
import { motion } from "framer-motion";
import { api } from "../../services/api";
import { EXERCISES } from "../../lib/mediapipe/exercises";

export default function VisionSessionSummary({
  exerciseType,
  reps,
  goodFormReps,
  badFormReps,
  formAccuracy,
  sets,
  durationSeconds,
  caloriesBurned,
  sessionRequestId,
  planMetadata,
  onNewWorkout,
}) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const exercise = EXERCISES[exerciseType];
  const mins = Math.floor(durationSeconds / 60);
  const secs = durationSeconds % 60;
  const timeStr = `${mins}m ${secs}s`;

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      const payload = {
        exerciseType,
        totalReps: reps,
        goodFormReps,
        badFormReps,
        formAccuracy,
        sets: sets || [],
        durationSeconds,
        caloriesBurned: Math.round(caloriesBurned * 100) / 100,
        sessionRequestId: sessionRequestId || crypto.randomUUID(),
      };

      // Phase 3F: Attach plan metadata if available
      if (planMetadata) {
        payload.planId = planMetadata.planId;
        payload.planVersion = planMetadata.planVersion;
        payload.planDayId = planMetadata.planDayId;
        payload.plannedExerciseId = planMetadata.plannedExerciseId;
        payload.scheduledDateLocal = planMetadata.scheduledDateLocal;
      }

      await api.post("/vision/session", payload);
      setSaved(true);
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to save workout. Try again."
      );
    } finally {
      setSaving(false);
    }
  }

  const stats = [
    { label: "Reps", value: reps, icon: "🔄" },
    { label: "Form", value: `${formAccuracy}%`, icon: "✅" },
    { label: "Calories", value: `${Math.round(caloriesBurned)}`, icon: "🔥" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="glass-strong rounded-3xl p-8 max-w-lg mx-auto"
    >
      {/* Header */}
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">🎉</div>
        <div className="text-2xl font-extrabold text-white mb-1">
          Workout Complete!
        </div>
        <div className="text-sm font-medium text-slate-400">
          {exercise?.name || exerciseType} · {timeStr}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 text-center"
          >
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="text-2xl font-extrabold text-white">{s.value}</div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Form breakdown bar */}
      <div className="rounded-2xl bg-white/[0.03] border border-white/5 p-4 mb-6">
        <div className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">
          Form Breakdown
        </div>
        <div className="flex items-center justify-between text-sm mb-3">
          <span className="text-emerald-400 font-semibold">
            ✓ Good: {goodFormReps} reps
          </span>
          <span className="text-rose-400 font-semibold">
            ✗ Fix: {badFormReps} reps
          </span>
        </div>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-neon-blue transition-all duration-700"
            style={{ width: `${formAccuracy}%` }}
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        {!saved ? (
          <button
            onClick={handleSave}
            disabled={saving || reps === 0}
            className="flex-1 rounded-xl bg-gradient-to-r from-neon-blue to-neon-purple px-5 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:shadow-glowBlue disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            {saving ? "Saving…" : "Save & Log Workout"}
          </button>
        ) : (
          <div className="flex-1 rounded-xl bg-emerald-500/20 border border-emerald-500/30 px-5 py-3 text-sm font-bold text-emerald-300 text-center">
            ✓ Saved to Activity Log
          </div>
        )}
        <button
          onClick={onNewWorkout}
          className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
        >
          New Workout
        </button>
      </div>
    </motion.div>
  );
}
