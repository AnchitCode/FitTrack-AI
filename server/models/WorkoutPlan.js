const mongoose = require("mongoose");

/**
 * WorkoutPlan — Phase 3D
 *
 * Reusable template structure for a workout plan.
 * Contains the plan template (days + exercises) that can be reused across weeks.
 * Concrete weekly schedules are in WorkoutPlanWeek.
 *
 * IMPORTANT:
 * - One active plan per user (enforced by partial unique index)
 * - Plan days contain stable ObjectIds for linking to contributions
 * - Exercises reference exerciseLibrary.json IDs (not MongoDB ObjectIds)
 */

const plannedExerciseSchema = new mongoose.Schema({
  // _id auto-generated = plannedExerciseId (stable across reordering)
  exerciseId: { type: String, required: true }, // exerciseLibrary.json id
  exerciseName: { type: String, required: true },
  sets: { type: Number, required: true, min: 1 },
  reps: { type: Number, required: true, min: 1 },
  restSeconds: { type: Number, default: 60 },
  order: { type: Number, required: true },
  visionSupported: { type: Boolean, default: false },
  visionExerciseId: { type: String },
  notes: { type: String, maxlength: 200 },
});

const planDaySchema = new mongoose.Schema({
  // _id auto-generated = planDayId (stable)
  dayLabel: { type: String, required: true }, // e.g. "monday", "tuesday"
  title: { type: String, required: true },    // e.g. "Full Body A", "Upper Body"
  focus: { type: String },                    // e.g. "full_body", "upper", "lower"
  isRestDay: { type: Boolean, default: false },
  exercises: [plannedExerciseSchema],
});

const workoutPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    templateId: { type: String, required: true },
    planVersion: { type: Number, default: 1 },
    status: {
      type: String,
      enum: ["active", "superseded", "completed"],
      default: "active",
    },
    generationFingerprint: { type: String, default: null },
    goal: { type: String, required: true },
    experience: { type: String, required: true },
    days: [planDaySchema],

    startDate: { type: String, default: null }, // "YYYY-MM-DD" — Monday of week 1, set at generation time

    generatedFrom: {
      availableDaysPerWeek: { type: Number },
      availableWorkoutDays: [{ type: String }], // weekday names
    },

    activatedAt: { type: Date, default: Date.now },
    deactivatedAt: { type: Date },
  },
  { timestamps: true }
);

// DB-enforced: one active plan per user
workoutPlanSchema.index(
  { userId: 1 },
  { unique: true, partialFilterExpression: { status: "active" } }
);

module.exports = mongoose.model("WorkoutPlan", workoutPlanSchema);
