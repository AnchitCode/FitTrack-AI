const mongoose = require("mongoose");

/**
 * PlanContribution — Phase 3F
 *
 * Authoritative record of completed exercise volume contributing to a planned exercise.
 * Can originate from an AI Vision session ("vision_verified") or manual logging ("self_reported").
 *
 * Idempotency & Data Integrity:
 *   - sessionRequestId (unique index): ensures duplicate HTTP requests create exactly 1 contribution record.
 *   - visionSessionId (sparse unique index): ensures 1 VisionSession contributes at most once per plannedExerciseId.
 */

const planContributionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkoutPlan",
      required: true,
    },
    planVersion: {
      type: Number,
      required: true,
      default: 1,
    },
    planDayId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    scheduledDateLocal: {
      type: String,
      required: true, // "YYYY-MM-DD"
      index: true,
    },
    plannedExerciseId: {
      type: String,
      required: true, // string or ObjectId string of planned exercise
    },
    exerciseId: {
      type: String,
      required: true, // exerciseLibrary.json ID
    },
    sourceType: {
      type: String,
      enum: ["vision_verified", "self_reported"],
      required: true,
    },
    sourceId: {
      type: String,
      required: true, // VisionSession _id or crypto.randomUUID() for manual
    },
    sessionRequestId: {
      type: String,
      sparse: true,
      unique: true, // HTTP Idempotency key
    },
    completedReps: {
      type: Number,
      required: true,
      min: 1,
    },
    completedSets: {
      type: Number,
      default: 1,
      min: 1,
    },
    formAccuracy: {
      type: Number,
      default: null, // Advisory only, separate from completion
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Enforce global source deduplication
planContributionSchema.index(
  { userId: 1, sourceType: 1, sourceId: 1 },
  { unique: true }
);

// Query index for recomputing day progress
planContributionSchema.index({ userId: 1, scheduledDateLocal: 1, plannedExerciseId: 1 });

module.exports = mongoose.model("PlanContribution", planContributionSchema);
