const mongoose = require("mongoose");

/**
 * WorkoutPlanWeek — Phase 3D/3E
 *
 * Concrete weekly schedule with specific local dates.
 * Maps plan days to calendar dates based on the user's available workout days.
 * One record per user per plan per week.
 */

const scheduledDaySchema = new mongoose.Schema({
  planDayId: { type: mongoose.Schema.Types.ObjectId, required: true },
  scheduledDateLocal: { type: String, required: true }, // "YYYY-MM-DD"
  dayLabel: { type: String, required: true },           // "monday", etc.
  title: { type: String, required: true },              // "Full Body A"
  status: {
    type: String,
    enum: ["scheduled", "partial", "completed", "missed", "skipped"],
    default: "scheduled",
  },
  completedExerciseIds: [{ type: String }], // Array of exerciseIds completed for this day
  activeCalorieTarget: { type: Number, default: null }, // null = rest day (no target)
});

const workoutPlanWeekSchema = new mongoose.Schema(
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
    planVersion: { type: Number, required: true },
    weekStartDate: { type: String, required: true }, // "YYYY-MM-DD" (Monday)
    planWeekNumber: { type: Number, required: true },
    weeklyActiveCalorieTarget: { type: Number, default: 0 }, // Sum of training day targets only
    scheduledDays: [scheduledDaySchema],
  },
  { timestamps: true }
);

// One schedule per user per plan per week
workoutPlanWeekSchema.index(
  { userId: 1, planId: 1, weekStartDate: 1 },
  { unique: true }
);

module.exports = mongoose.model("WorkoutPlanWeek", workoutPlanWeekSchema);
