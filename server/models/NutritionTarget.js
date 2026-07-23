const mongoose = require("mongoose");

/**
 * NutritionTarget — Phase 3C
 *
 * Stores personalized, estimated daily nutrition targets.
 * Generated from UserFitnessProfile data using Mifflin-St Jeor BMR.
 *
 * IMPORTANT:
 * - All values are ESTIMATES. UI must label them as such.
 * - Exercise calories are NOT added back to eating allowance (TDEE policy).
 * - Only one active target per user (enforced by partial unique index).
 * - Recalculation deactivates old target, creates new one.
 */

const nutritionTargetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isActive: { type: Boolean, default: true },

    // ── Calculated values (all estimates) ──
    estimatedBmr: { type: Number, required: true },
    estimatedTdee: { type: Number, required: true },
    targetCalories: { type: Number, required: true },
    proteinG: { type: Number, required: true },
    carbsG: { type: Number, required: true },
    fatG: { type: Number, required: true },

    // ── Metadata ──
    goal: { type: String, required: true },
    calculationMethod: { type: String, default: "mifflin_st_jeor" },
    formulaVersion: { type: String, default: "1.0" },
    activityMultiplier: { type: Number },
    calorieAdjustment: { type: Number },

    // ── Input snapshot (audit trail) ──
    inputSnapshot: {
      age: { type: Number },
      sex: { type: String },
      heightCm: { type: Number },
      weightKg: { type: Number },
      activityLevel: { type: String },
      goal: { type: String },
    },

    activatedAt: { type: Date, default: Date.now },
    deactivatedAt: { type: Date },
  },
  { timestamps: true }
);

// DB-enforced: at most one active target per user
nutritionTargetSchema.index(
  { userId: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);

module.exports = mongoose.model("NutritionTarget", nutritionTargetSchema);
