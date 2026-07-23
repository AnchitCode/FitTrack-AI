/**
 * safetyChecks.js — Phase 3C
 *
 * Safety validation for automated nutrition and workout plan generation.
 * Returns structured results (never throws) so callers can decide how to handle.
 *
 * Rules:
 * - Age < 18 → block automated plans
 * - BMI < 16 (severe underweight) → block deficit goals
 * - BMI > 40 (Class III obesity) → allow but warn, use conservative defaults
 * - Pregnant/breastfeeding health condition → block automated generation
 * - Max deficit: 25% of TDEE
 * - Absolute calorie floor: 1200 kcal (female), 1500 kcal (male)
 */

/**
 * Calculate BMI from height (cm) and weight (kg).
 * @returns {number|null}
 */
function calculateBmi(heightCm, weightKg) {
  if (!heightCm || !weightKg || !isFinite(heightCm) || !isFinite(weightKg)) return null;
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

/**
 * Run all pre-generation safety checks.
 *
 * @param {Object} params
 * @param {number} params.age
 * @param {string} params.sex - "male" | "female" | "other" | "prefer_not_to_say"
 * @param {number} params.heightCm
 * @param {number} params.weightKg
 * @param {string} params.goal - fitness goal key
 * @param {string[]} params.healthConditions - from profile
 *
 * @returns {{ allowed: boolean, warnings: string[], errors: string[], bmi: number|null }}
 */
function runSafetyChecks({ age, sex, heightCm, weightKg, goal, healthConditions = [] }) {
  const errors = [];
  const warnings = [];
  const bmi = calculateBmi(heightCm, weightKg);

  // 1. Age check
  if (age == null || age < 18) {
    errors.push("Automated plan generation requires age 18 or older.");
  }

  // 2. BMI checks
  if (bmi != null) {
    if (bmi < 16 && goal === "lose_weight") {
      errors.push(
        `BMI is ${bmi.toFixed(1)} (severely underweight). Weight loss plans are not safe at this BMI.`
      );
    }
    if (bmi > 40) {
      warnings.push(
        `BMI is ${bmi.toFixed(1)} (Class III obesity). Conservative defaults will be applied.`
      );
    }
  }

  // 3. Health condition checks
  const blocked = ["Pregnancy", "Breastfeeding"];
  const lowerConditions = healthConditions.map((c) => c.toLowerCase());
  for (const condition of blocked) {
    if (lowerConditions.includes(condition.toLowerCase())) {
      errors.push(
        `${condition} detected. Automated plan generation is not available. Please consult a healthcare provider.`
      );
    }
  }

  return {
    allowed: errors.length === 0,
    warnings,
    errors,
    bmi,
  };
}

/**
 * Validate that a calorie deficit doesn't exceed safety limits.
 *
 * @param {number} tdee - Estimated TDEE
 * @param {number} targetCalories - Proposed target
 * @param {string} sex - "male" | "female"
 * @returns {{ safe: boolean, adjustedCalories: number, warnings: string[] }}
 */
function validateCalorieTarget(tdee, targetCalories, sex) {
  const warnings = [];
  let adjusted = targetCalories;

  // Absolute floor
  const floor = sex === "female" ? 1200 : 1500;
  if (adjusted < floor) {
    warnings.push(
      `Target ${Math.round(adjusted)} kcal is below the safe minimum of ${floor} kcal. Adjusted to ${floor} kcal.`
    );
    adjusted = floor;
  }

  // Max deficit: 25% of TDEE
  const maxDeficit = tdee * 0.25;
  const actualDeficit = tdee - adjusted;
  if (actualDeficit > maxDeficit) {
    const safeTarget = Math.round(tdee - maxDeficit);
    const finalTarget = Math.max(safeTarget, floor);
    warnings.push(
      `Deficit of ${Math.round(actualDeficit)} kcal exceeds 25% of TDEE (${Math.round(maxDeficit)} kcal). Adjusted to ${finalTarget} kcal.`
    );
    adjusted = finalTarget;
  }

  return {
    safe: warnings.length === 0,
    adjustedCalories: Math.round(adjusted),
    warnings,
  };
}

module.exports = {
  calculateBmi,
  runSafetyChecks,
  validateCalorieTarget,
};
