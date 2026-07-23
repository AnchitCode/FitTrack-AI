import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { IconVision } from "./Icons";

/**
 * Vision stats card for the Activity Log page sidebar.
 * Fetches data from GET /api/vision/stats.
 */
export default function VisionStatsCard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api
      .get("/vision/stats")
      .then(({ data }) => {
        if (mounted) setStats(data);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="glass-strong rounded-3xl p-6 animate-pulse h-44" />
    );
  }

  if (!stats || stats.totalSessions === 0) {
    return (
      <div className="glass-strong rounded-3xl p-6 border border-dashed border-slate-700/50">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-neon-purple/10 border border-neon-purple/30 text-neon-purple">
            <IconVision />
          </div>
          <div className="text-sm font-bold text-white">AI Vision Trainer</div>
        </div>
        <div className="text-xs text-slate-400 mb-4 leading-snug">
          Auto-count reps and get real-time form feedback with your camera.
        </div>
        <Link
          to="/vision"
          className="block text-center rounded-xl bg-gradient-to-r from-neon-blue to-neon-purple px-4 py-2.5 text-xs font-bold text-white transition-all hover:-translate-y-0.5 hover:shadow-glowPurple"
        >
          Start AI Workout →
        </Link>
      </div>
    );
  }

  // Find top exercise
  const byEx = stats.byExercise || {};
  const topExercise = Object.entries(byEx).sort(
    (a, b) => b[1].reps - a[1].reps
  )[0];
  const exerciseNames = {
    squat: "Squats",
    pushup: "Push-ups",
    "bicep-curl": "Bicep Curls",
    lunge: "Lunges",
  };

  return (
    <div className="glass-strong rounded-3xl p-6 relative overflow-hidden group">
      <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-neon-purple/10 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-500" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-neon-purple/10 border border-neon-purple/30 text-neon-purple">
              <IconVision />
            </div>
            <div className="text-sm font-bold text-white">AI Vision Stats</div>
          </div>
          <span className="rounded-full bg-gradient-to-r from-neon-blue to-neon-purple px-2 py-0.5 text-[9px] font-bold uppercase text-white">
            AI
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="rounded-xl bg-white/[0.04] border border-white/5 p-2.5 text-center">
            <div className="text-lg font-extrabold text-white tabular-nums">
              {stats.totalSessions}
            </div>
            <div className="text-[8px] font-bold uppercase tracking-widest text-slate-500">
              Sessions
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.04] border border-white/5 p-2.5 text-center">
            <div className="text-lg font-extrabold text-white tabular-nums">
              {stats.totalReps}
            </div>
            <div className="text-[8px] font-bold uppercase tracking-widest text-slate-500">
              Total Reps
            </div>
          </div>
        </div>

        {/* Form accuracy */}
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 mb-1">
          <span>Form Accuracy</span>
          <span
            className={
              stats.avgFormAccuracy >= 80
                ? "text-emerald-400"
                : "text-neon-orange"
            }
          >
            {stats.avgFormAccuracy}%
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mb-3">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-neon-blue transition-all duration-700"
            style={{ width: `${Math.min(stats.avgFormAccuracy, 100)}%` }}
          />
        </div>

        {/* Top exercise */}
        {topExercise && (
          <div className="text-[10px] text-slate-400">
            Top exercise:{" "}
            <span className="text-white font-semibold">
              {exerciseNames[topExercise[0]] || topExercise[0]}
            </span>{" "}
            ({topExercise[1].reps} reps)
          </div>
        )}
      </div>
    </div>
  );
}
