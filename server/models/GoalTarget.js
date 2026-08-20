const mongoose = require("mongoose");

/**
 * GoalTarget — Lifecycle Upgrade
 *
 * Persists the user's goal target state including:
 *   - Starting and target weights
 *   - Estimated timeline (initial + dynamic recalculation)
 *   - Observed progress data
 *
 * IMPORTANT:
 * - One active GoalTarget per user (enforced by partial unique index)
 * - Timeline values are ESTIMATES — UI must label them as such
 * - Dynamic recalculation updates the observed/estimated fields
 * - Core numbers are computed by goalTargetEngine.js (deterministic, no LLM)
 */

const goalTargetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isActive: { type: Boolean, default: true },

    // ── Goal Definition ──
    goalType: {
      type: String,
      enum: ["lose", "gain", "maintain"],
      required: true,
    },
    fitnessGoal: { type: String, required: true }, // Original fitnessGoal string

    // ── Weight Targets ──
    startWeightKg: { type: Number, required: true },
    targetWeightKg: { type: Number, default: null },
    weightDiffKg: { type: Number, default: 0 },

    // ── Initial Estimates ──
    ratePerWeekKg: { type: Number, default: 0 },
    estimatedWeeks: { type: Number, default: null },
    estimatedTargetDate: { type: String, default: null }, // "YYYY-MM-DD"
    startDate: { type: String, required: true }, // "YYYY-MM-DD"
    hasTimeline: { type: Boolean, default: false },

    // ── Dynamic Progress (updated weekly) ──
    currentWeightKg: { type: Number, default: null },
    observedRatePerWeek: { type: Number, default: null },
    updatedEstimatedWeeks: { type: Number, default: null },
    updatedTargetDate: { type: String, default: null },
    progressPct: { type: Number, default: null },
    goalAchieved: { type: Boolean, default: false },
    lastRecalculatedAt: { type: Date, default: null },

    // ── Lifecycle ──
    status: {
      type: String,
      enum: ["active", "achieved", "paused", "superseded"],
      default: "active",
    },
    activatedAt: { type: Date, default: Date.now },
    deactivatedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// DB-enforced: one active goal target per user
goalTargetSchema.index(
  { userId: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);

module.exports = mongoose.model("GoalTarget", goalTargetSchema);
