const mongoose = require("mongoose");

/**
 * UserFitnessProfile
 *
 * One-per-user document that stores the onboarding questionnaire data.
 * Phase 3B only collects and saves this data.
 * Phase 3C uses it to generate NutritionTargets.
 * Phase 3D uses it to generate WorkoutPlans.
 *
 * IMPORTANT:
 * - Weight here is the baseline snapshot from onboarding.
 *   The authoritative current weight is always from WeightLog (Phase 3A).
 * - Target weight is optional, no deadline, conservative only.
 * - Automated plans are adults-only (age >= 18) in V1.
 * - Nutrition values are estimates (labelled as such in later phases).
 */

const userFitnessProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    timezone: {
      type: String,
      default: "UTC",
    },

    // ── Step 1: Goal ──
    fitnessGoal: {
      type: String,
      enum: [
        "lose_weight",
        "build_muscle",
        "improve_endurance",
        "maintain_fitness",
        "general_health",
      ],
      default: null,
    },

    // ── Step 2: Basic Info ──
    dateOfBirth: { type: Date, default: null },
    gender: {
      type: String,
      enum: ["male", "female", "other", "prefer_not_to_say"],
      default: null,
    },
    heightCm: { type: Number, min: 50, max: 300, default: null },
    baselineWeightKg: { type: Number, min: 20, max: 500, default: null },
    targetWeightKg: { type: Number, min: 20, max: 500, default: null },

    // ── Step 3: Lifestyle ──
    activityLevel: {
      type: String,
      enum: [
        "sedentary",       // Office job, little exercise
        "lightly_active",  // Light exercise 1-3 days/week
        "moderately_active", // Moderate exercise 3-5 days/week
        "very_active",     // Hard exercise 6-7 days/week
        "extremely_active", // Athlete / very physical job
      ],
      default: null,
    },
    availableWorkoutDays: {
      type: [String],
      enum: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
      default: [],
    },

    // ── Step 4: Health ──
    healthConditions: {
      type: [String],
      default: [],
    },
    healthNotes: {
      type: String,
      maxlength: 500,
      default: "",
    },

    // ── Onboarding tracking ──
    onboarding: {
      status: {
        type: String,
        enum: ["not_started", "in_progress", "completed"],
        default: "not_started",
      },
      currentStep: {
        type: String,
        enum: ["goal", "basic_info", "lifestyle", "health", "review", null],
        default: null,
      },
      completedAt: { type: Date, default: null },
    },

    // ── Plan readiness (set by Phase 3C/3D, not 3B) ──
    planSetup: {
      nutritionTargetReady: { type: Boolean, default: false },
      workoutPlanReady: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

// Virtual: compute age from dateOfBirth
userFitnessProfileSchema.virtual("age").get(function () {
  if (!this.dateOfBirth) return null;
  const today = new Date();
  const birth = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
});

// Virtual: check if user is an adult (>= 18)
userFitnessProfileSchema.virtual("isAdult").get(function () {
  const age = this.age;
  return age !== null && age >= 18;
});

// Ensure virtuals are included in JSON/Object output
userFitnessProfileSchema.set("toJSON", { virtuals: true });
userFitnessProfileSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("UserFitnessProfile", userFitnessProfileSchema);
