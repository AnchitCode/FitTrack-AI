const mongoose = require("mongoose");

const weeklyReviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: "WorkoutPlan", required: true },
    planVersion: { type: Number, required: true },
    weekStart: { type: String, required: true }, // "YYYY-MM-DD" local timezone of user
    weekEnd: { type: String, required: true },   // "YYYY-MM-DD" local timezone of user

    nutrition: {
      avgDailyCalories: { type: Number, default: 0 },
      loggedDays: { type: Number, default: 0 },
      daysWithinTargetRange: { type: Number, default: 0 },
      calorieAdherencePct: { type: Number, default: 0 },
      proteinAdherencePct: { type: Number, default: 0 },
      proteinLoggedDays: { type: Number, default: 0 },
      daysReachingProteinTarget: { type: Number, default: 0 },
      missedLoggingDays: { type: Number, default: 0 },
      dataAvailable: { type: Boolean, required: true },
      sufficientForRecommendation: { type: Boolean, required: true },
    },

    workouts: {
      plannedDays: { type: Number, default: 0 },
      eligibleDays: { type: Number, default: 0 }, // Denominator
      completedDays: { type: Number, default: 0 },
      partialDays: { type: Number, default: 0 },
      skippedDays: { type: Number, default: 0 },
      missedDays: { type: Number, default: 0 },
      pendingDays: { type: Number, default: 0 },
      strictAdherencePct: { type: Number, default: 0 },
      executionScorePct: { type: Number, default: 0 },
      dataAvailable: { type: Boolean, required: true },
      sufficientForRecommendation: { type: Boolean, required: true },
    },

    weight: {
      weeklyAverage: { type: Number, default: null },
      previousWeeklyAverage: { type: Number, default: null },
      deltaFromPreviousWeek: { type: Number, default: null },
      trend: {
        type: String,
        enum: ["increasing", "decreasing", "stable", "insufficient_data"],
        default: "insufficient_data"
      },
      loggedDays: { type: Number, default: 0 },
      dataAvailable: { type: Boolean, required: true },
      sufficientForRecommendation: { type: Boolean, required: true },
    },

    vision: {
      totalSessions: { type: Number, default: 0 },
      totalReps: { type: Number, default: 0 },
      avgFormAccuracy: { type: Number, default: null },
      strongestExercise: { type: String, default: null }, // exerciseId
      needsAttentionExercise: { type: String, default: null }, // exerciseId
      dataAvailable: { type: Boolean, required: true },
      sufficientForRecommendation: { type: Boolean, required: true },
    },

    recommendation: {
      type: {
        type: String,
        enum: [
          "insufficient_data",
          "repeat_week",
          "reduce_workout_days",
          "focus_protein",
          "improve_nutrition_consistency",
          "consider_target_recalculation",
          "focus_form",
          "keep_plan",
        ],
        required: true,
      },
      message: { type: String, required: true },
      reasonCodes: [{ type: String }],
    },

    // Review Calculation Metadata (Immutable Historical Snapshots)
    calculationMetadata: {
      calculationVersion: { type: String, required: true, default: "1.0" },
      calorieToleranceLowerPct: { type: Number, required: true },
      calorieToleranceUpperPct: { type: Number, required: true },
      weightStabilityToleranceKg: { type: Number, required: true },
      partialWorkoutWeight: { type: Number, required: true },
      visionMinSessions: { type: Number, required: true },
      visionMinReps: { type: Number, required: true },
      visionFormIssueThreshold: { type: Number, required: true },
    },

    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Only one review may exist per user, plan, and week
weeklyReviewSchema.index({ userId: 1, planId: 1, weekStart: 1 }, { unique: true });

module.exports = mongoose.model("WeeklyReview", weeklyReviewSchema);
