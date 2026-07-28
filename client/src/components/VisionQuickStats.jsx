import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { IconVision } from "./Icons";

/**
 * Compact AI Vision Trainer stats widget for the Dashboard.
 * Shows key stats if user has AI sessions, or a CTA if not.
 */
export default function VisionQuickStats({
  aiWorkouts = 0,
  avgFormAccuracy = 0,
  totalAiReps = 0,
}) {
  const hasData = aiWorkouts > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="rounded-ft-lg border border-ft-line bg-ft-surface p-6 relative overflow-hidden group"
    >
      {/* Background glow */}
      <div className="absolute -top-8 -right-8 w-40 h-40 bg-ft-ember/10 rounded-full blur-3xl opacity-30 group-hover:opacity-50 transition-opacity duration-500" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-ft-ember/10 border border-ft-ember/30 text-ft-ember">
              <IconVision />
            </div>
            <div>
              <div className="text-sm font-bold text-ft-text">AI Vision Trainer</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-ft-faint">
                This Week
              </div>
            </div>
          </div>
          <Link
            to="/vision"
            className="rounded-lg bg-gradient-to-r from-ft-ember to-ft-ember px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ft-text transition-all hover:-translate-y-0.5 hover:shadow-ft-glow-ember"
          >
            {hasData ? "Open" : "Try It"} →
          </Link>
        </div>

        {hasData ? (
          <>
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-ft-surface-2/50 border border-ft-line p-3 text-center">
                <div className="text-xl font-display font-bold text-ft-text tabular-nums">
                  {aiWorkouts}
                </div>
                <div className="text-[9px] font-bold uppercase tracking-widest text-ft-faint mt-0.5">
                  Sessions
                </div>
              </div>
              <div className="rounded-xl bg-ft-surface-2/50 border border-ft-line p-3 text-center">
                <div className="text-xl font-display font-bold text-ft-text tabular-nums">
                  {avgFormAccuracy}%
                </div>
                <div className="text-[9px] font-bold uppercase tracking-widest text-ft-faint mt-0.5">
                  Avg Form
                </div>
              </div>
              <div className="rounded-xl bg-ft-surface-2/50 border border-ft-line p-3 text-center">
                <div className="text-xl font-display font-bold text-ft-text tabular-nums">
                  {totalAiReps}
                </div>
                <div className="text-[9px] font-bold uppercase tracking-widest text-ft-faint mt-0.5">
                  AI Reps
                </div>
              </div>
            </div>

            {/* Form accuracy bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-ft-faint mb-1.5">
                <span>Form accuracy</span>
                <span className={avgFormAccuracy >= 80 ? "text-ft-green" : "text-ft-gold"}>
                  {avgFormAccuracy}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-ft-surface-2 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-ft-ember to-ft-ember transition-all duration-700"
                  style={{ width: `${Math.min(avgFormAccuracy, 100)}%` }}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-4">
            <div className="text-3xl mb-2">📷</div>
            <div className="text-sm font-bold text-ft-text mb-1">
              Try AI Vision Trainer
            </div>
            <div className="text-xs text-ft-muted leading-snug">
              Auto-track your reps with your camera. Real-time form feedback.
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
