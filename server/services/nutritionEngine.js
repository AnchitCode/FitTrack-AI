/**
 * nutritionEngine.js — Phase 3C
 *
 * Pure, deterministic functions for calculating personalized nutrition targets.
 * No database calls — takes inputs, returns outputs.
 *
 * Formulas:
 *   - BMR: Mifflin-St Jeor equation
 *   - TDEE: BMR × Activity Multiplier
 *   - Calorie target: TDEE ± goal-based adjustment
 *   - Macros: protein (g/kg), fat (g/kg), carbs (remainder)
 *
 * IMPORTANT — TDEE / Exercise-Calorie Policy (V1):
 *   The activity multiplier already accounts for general exercise.
 *   Logged workout calories are INFORMATIONAL ONLY — NOT added back.
 */

const { safeRound } = require("./safeMath");
const { validateCalorieTarget } = require("./safetyChecks");

// ── Activity Multipliers (Harris-Benedict convention) ──

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
  extremely_active: 1.9,
};

// ── Goal Adjustments ──

const GOAL_ADJUSTMENTS = {
  lose_weight: { type: "deficit", minKcal: 300, maxKcal: 500 },
  build_muscle: { type: "surplus", minKcal: 200, maxKcal: 400 },
  improve_endurance: { type: "surplus", minKcal: 100, maxKcal: 200 },
  maintain_fitness: { type: "none", minKcal: 0, maxKcal: 0 },
  general_health: { type: "none", minKcal: 0, maxKcal: 0 },
};

// ── Macro Targets (per kg body weight) ──

const MACRO_TARGETS = {
  lose_weight: { proteinPerKg: 2.0, fatPerKg: 0.8 },
  build_muscle: { proteinPerKg: 2.2, fatPerKg: 0.8 },
  improve_endurance: { proteinPerKg: 1.6, fatPerKg: 0.8 },
  maintain_fitness: { proteinPerKg: 1.6, fatPerKg: 0.8 },
  general_health: { proteinPerKg: 1.4, fatPerKg: 0.8 },
};

// ── Calorie-per-gram constants ──
const CAL_PER_G_PROTEIN = 4;
const CAL_PER_G_CARB = 4;
const CAL_PER_G_FAT = 9;

// Minimum fat: 0.5 g/kg (absolute safety floor)
const MIN_FAT_PER_KG = 0.5;
// Minimum carbs: 50g (brain function baseline)
const MIN_CARBS_G = 50;

/**
 * Calculate BMR using Mifflin-St Jeor equation.
 *
 * Male:   10 × weight(kg) + 6.25 × height(cm) − 5 × age − 5 + 161 = wrong
 * Male:   10 × weight(kg) + 6.25 × height(cm) − 5 × age + 5
 * Female: 10 × weight(kg) + 6.25 × height(cm) − 5 × age − 161
 *
 * For "other" / "prefer_not_to_say": average of male and female.
 *
 * @param {number} weightKg
 * @param {number} heightCm
 * @param {number} age
 * @param {string} sex - "male" | "female" | "other" | "prefer_not_to_say"
 * @returns {number|null} BMR in kcal/day
 */
function calculateBmr(weightKg, heightCm, age, sex) {
  if (!isFinite(weightKg) || !isFinite(heightCm) || !isFinite(age)) return null;
  if (weightKg <= 0 || heightCm <= 0 || age <= 0) return null;

  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;

  if (sex === "male") return safeRound(base + 5, 0);
  if (sex === "female") return safeRound(base - 161, 0);
  // For other/prefer_not_to_say: average
  return safeRound((base + 5 + (base - 161)) / 2, 0);
}

/**
 * Calculate TDEE from BMR and activity level.
 *
 * @param {number} bmr
 * @param {string} activityLevel
 * @returns {number|null}
 */
function calculateTdee(bmr, activityLevel) {
  if (!bmr || !isFinite(bmr)) return null;
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  if (!multiplier) return null;
  return safeRound(bmr * multiplier, 0);
}

/**
 * Calculate target calories from TDEE based on fitness goal.
 * Uses the midpoint of the goal's min/max adjustment range.
 *
 * @param {number} tdee
 * @param {string} goal
 * @param {string} sex - for safety floor
 * @returns {{ targetCalories: number, adjustment: number, warnings: string[] }}
 */
function calculateTargetCalories(tdee, goal, sex) {
  if (!tdee || !isFinite(tdee)) return { targetCalories: null, adjustment: 0, warnings: [] };

  const goalConfig = GOAL_ADJUSTMENTS[goal] || GOAL_ADJUSTMENTS.maintain_fitness;
  // Use midpoint of adjustment range for conservative initial target
  const midAdjustment = Math.round((goalConfig.minKcal + goalConfig.maxKcal) / 2);

  let raw;
  if (goalConfig.type === "deficit") {
    raw = tdee - midAdjustment;
  } else if (goalConfig.type === "surplus") {
    raw = tdee + midAdjustment;
  } else {
    raw = tdee;
  }

  const adjustment = goalConfig.type === "deficit" ? -midAdjustment
    : goalConfig.type === "surplus" ? midAdjustment : 0;

  // Apply safety checks
  const safety = validateCalorieTarget(tdee, raw, sex);

  return {
    targetCalories: safety.adjustedCalories,
    adjustment,
    warnings: safety.warnings,
  };
}

/**
 * Calculate macro targets (protein, fat, carbs) in grams.
 *
 * Strategy:
 *  1. Protein: goal-based g/kg
 *  2. Fat: goal-based g/kg (minimum 0.5 g/kg)
 *  3. Carbs: remaining calories ÷ 4
 *
 * If carbs drop below minimum (50g), reduces discretionary fat first.
 * If still below minimum after fat reduction, returns error.
 *
 * @param {number} targetCalories
 * @param {number} weightKg
 * @param {string} goal
 * @returns {{ proteinG: number, fatG: number, carbsG: number, warnings: string[] } | { error: string }}
 */
function calculateMacros(targetCalories, weightKg, goal) {
  if (!targetCalories || !weightKg || !isFinite(targetCalories) || !isFinite(weightKg)) {
    return { error: "Invalid inputs for macro calculation." };
  }

  const macroConfig = MACRO_TARGETS[goal] || MACRO_TARGETS.maintain_fitness;
  const warnings = [];

  // 1. Protein
  let proteinG = safeRound(macroConfig.proteinPerKg * weightKg, 0);
  const proteinCal = proteinG * CAL_PER_G_PROTEIN;

  // 2. Fat (with absolute minimum enforcement)
  let fatPerKg = Math.max(macroConfig.fatPerKg, MIN_FAT_PER_KG);
  let fatG = safeRound(fatPerKg * weightKg, 0);
  let fatCal = fatG * CAL_PER_G_FAT;

  // 3. Carbs = remainder
  let carbCal = targetCalories - proteinCal - fatCal;
  let carbsG = safeRound(carbCal / CAL_PER_G_CARB, 0);

  // Safety: if carbs below minimum, reduce discretionary fat first
  if (carbsG < MIN_CARBS_G) {
    const minFatG = safeRound(MIN_FAT_PER_KG * weightKg, 0);
    const fatReduction = fatG - minFatG;

    if (fatReduction > 0) {
      // Recalculate with minimum fat
      fatG = minFatG;
      fatCal = fatG * CAL_PER_G_FAT;
      carbCal = targetCalories - proteinCal - fatCal;
      carbsG = safeRound(carbCal / CAL_PER_G_CARB, 0);

      warnings.push(
        `Fat reduced from ${safeRound(fatPerKg * weightKg, 0)}g to ${fatG}g (minimum) to maintain adequate carb intake.`
      );
    }

    // If STILL below minimum after reducing fat
    if (carbsG < MIN_CARBS_G) {
      return {
        error: `Cannot create a safe macro split. Carbs would be ${carbsG}g (minimum: ${MIN_CARBS_G}g). ` +
          `Consider increasing calorie target or changing goal.`,
      };
    }
  }

  // Validate macro calorie sum is within tolerance (±20 kcal)
  const macroCalSum = proteinG * CAL_PER_G_PROTEIN + carbsG * CAL_PER_G_CARB + fatG * CAL_PER_G_FAT;
  const diff = Math.abs(macroCalSum - targetCalories);
  if (diff > 20) {
    // Adjust carbs to close the gap (rounding artifact fix)
    const adjustment = targetCalories - (proteinG * CAL_PER_G_PROTEIN + fatG * CAL_PER_G_FAT);
    carbsG = Math.max(MIN_CARBS_G, safeRound(adjustment / CAL_PER_G_CARB, 0));
  }

  return { proteinG, fatG, carbsG, warnings };
}

/**
 * Generate a complete nutrition target from profile data.
 * This is the main entry point — orchestrates BMR → TDEE → calories → macros.
 *
 * @param {Object} params
 * @param {number} params.weightKg - Current weight (from WeightLog or baseline)
 * @param {number} params.heightCm
 * @param {number} params.age
 * @param {string} params.sex
 * @param {string} params.activityLevel
 * @param {string} params.goal
 *
 * @returns {{ success: true, data: {...} } | { success: false, error: string }}
 */
function generateNutritionTarget({ weightKg, heightCm, age, sex, activityLevel, goal }) {
  // 1. BMR
  const bmr = calculateBmr(weightKg, heightCm, age, sex);
  if (!bmr) {
    return { success: false, error: "Could not calculate BMR. Check input values." };
  }

  // 2. TDEE
  const tdee = calculateTdee(bmr, activityLevel);
  if (!tdee) {
    return { success: false, error: `Invalid activity level: ${activityLevel}` };
  }

  // 3. Target calories
  const { targetCalories, adjustment, warnings: calWarnings } = calculateTargetCalories(tdee, goal, sex);
  if (!targetCalories) {
    return { success: false, error: "Could not calculate target calories." };
  }

  // 4. Macros
  const macroResult = calculateMacros(targetCalories, weightKg, goal);
  if (macroResult.error) {
    return { success: false, error: macroResult.error };
  }

  const allWarnings = [...calWarnings, ...(macroResult.warnings || [])];
  const actMultiplier = ACTIVITY_MULTIPLIERS[activityLevel];

  return {
    success: true,
    data: {
      estimatedBmr: bmr,
      estimatedTdee: tdee,
      targetCalories,
      proteinG: macroResult.proteinG,
      carbsG: macroResult.carbsG,
      fatG: macroResult.fatG,
      goal,
      activityMultiplier: actMultiplier,
      calorieAdjustment: adjustment,
      inputSnapshot: { age, sex, heightCm, weightKg, activityLevel, goal },
    },
    warnings: allWarnings,
  };
}

module.exports = {
  calculateBmr,
  calculateTdee,
  calculateTargetCalories,
  calculateMacros,
  generateNutritionTarget,
  // Exported for tests
  ACTIVITY_MULTIPLIERS,
  GOAL_ADJUSTMENTS,
  MACRO_TARGETS,
  MIN_CARBS_G,
  MIN_FAT_PER_KG,
  CAL_PER_G_PROTEIN,
  CAL_PER_G_CARB,
  CAL_PER_G_FAT,
};
