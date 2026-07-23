const mongoose = require("mongoose");

/**
 * PlanProgress — Phase 3F (Derived)
 *
 * Derived exercise-level aggregate progress.
 * This is recomputed idempotently from authoritative PlanContribution records.
 */

const planProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: "WorkoutPlan", required: true },
    planDayId: { type: mongoose.Schema.Types.ObjectId, required: true },
    scheduledDateLocal: { type: String, required: true, index: true },
    plannedExerciseId: { type: String, required: true },
    exerciseId: { type: String, required: true },
    targetSets: { type: Number, required: true },
    targetReps: { type: Number, required: true },
    completedSets: { type: Number, required: true, default: 0 },
    completedReps: { type: Number, required: true, default: 0 },
    isCompleted: { type: Boolean, required: true, default: false },
    sources: [{ type: String }],
  },
  { timestamps: true }
);

// One progress document per planned exercise per day
planProgressSchema.index(
  { userId: 1, scheduledDateLocal: 1, plannedExerciseId: 1 },
  { unique: true }
);

module.exports = mongoose.model("PlanProgress", planProgressSchema);
