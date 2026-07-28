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
      <div className="rounded-ft-lg border border-ft-line bg-ft-surface p-6 animate-pulse h-44" />
    );
  }

  if (!stats || stats.totalSessions === 0) {
    return (
      <div className="rounded-ft-lg border border-ft-line bg-ft-surface p-6 border border-dashed border-ft-line/50">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-ft-ember/10 border border-ft-ember/30 text-ft-ember">
            <IconVision />
          </div>
          <div className="text-sm font-bold text-ft-text">AI Vision Trainer</div>
        </div>
        <div className="text-xs text-ft-muted mb-4 leading-snug">
          Auto-count reps and get real-time form feedback with your camera.
        </div>
        <Link
          to="/vision"
          className="block text-center rounded-xl bg-gradient-to-r from-ft-ember to-ft-ember px-4 py-2.5 text-xs font-bold text-ft-text transition-all hover:-translate-y-0.5 hover:shadow-ft-glow-ember"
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
    <div className="rounded-ft-lg border border-ft-line bg-ft-surface p-6 relative overflow-hidden group">
      <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-ft-ember/10 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-500" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-ft-ember/10 border border-ft-ember/30 text-ft-ember">
              <IconVision />
            </div>
            <div className="text-sm font-bold text-ft-text">AI Vision Stats</div>
          </div>
          <span className="rounded-full bg-gradient-to-r from-ft-ember to-ft-ember px-2 py-0.5 text-[9px] font-bold uppercase text-ft-text">
            AI
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="rounded-xl bg-ft-surface-2/50 border border-ft-line p-2.5 text-center">
            <div className="text-lg font-display font-bold text-ft-text tabular-nums">
              {stats.totalSessions}
            </div>
            <div className="text-[8px] font-bold uppercase tracking-widest text-ft-faint">
              Sessions
            </div>
          </div>
          <div className="rounded-xl bg-ft-surface-2/50 border border-ft-line p-2.5 text-center">
            <div className="text-lg font-display font-bold text-ft-text tabular-nums">
              {stats.totalReps}
            </div>
            <div className="text-[8px] font-bold uppercase tracking-widest text-ft-faint">
              Total Reps
            </div>
          </div>
        </div>

        {/* Form accuracy */}
        <div className="flex items-center justify-between text-[10px] font-bold text-ft-faint mb-1">
          <span>Form Accuracy</span>
          <span
            className={
              stats.avgFormAccuracy >= 80
                ? "text-ft-green"
                : "text-ft-gold"
            }
          >
            {stats.avgFormAccuracy}%
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-ft-surface-2 overflow-hidden mb-3">
          <div
            className="h-full rounded-full bg-gradient-to-r from-ft-green500 to-ft-ember transition-all duration-700"
            style={{ width: `${Math.min(stats.avgFormAccuracy, 100)}%` }}
          />
        </div>

        {/* Top exercise */}
        {topExercise && (
          <div className="text-[10px] text-ft-muted">
            Top exercise:{" "}
            <span className="text-ft-text font-semibold">
              {exerciseNames[topExercise[0]] || topExercise[0]}
            </span>{" "}
            ({topExercise[1].reps} reps)
          </div>
        )}
      </div>
    </div>
  );
}
