/**
 * nutritionEngine.test.js — Phase 3C
 *
 * Comprehensive tests for the nutrition calculation engine.
 * Covers BMR, TDEE, calorie targets, macro allocation, and edge cases.
 */

const {
  calculateBmr,
  calculateTdee,
  calculateTargetCalories,
  calculateMacros,
  generateNutritionTarget,
  ACTIVITY_MULTIPLIERS,
  CAL_PER_G_PROTEIN,
  CAL_PER_G_CARB,
  CAL_PER_G_FAT,
  MIN_CARBS_G,
  MIN_FAT_PER_KG,
} = require("../services/nutritionEngine");

describe("nutritionEngine", () => {
  // ── BMR ──
  describe("calculateBmr", () => {
    it("calculates male BMR — known inputs", () => {
      // Male, 80kg, 178cm, 30yo
      // 10×80 + 6.25×178 - 5×30 + 5 = 800 + 1112.5 - 150 + 5 = 1767.5 → 1768
      const bmr = calculateBmr(80, 178, 30, "male");
      expect(bmr).toBe(1768);
    });

    it("calculates female BMR — known inputs", () => {
      // Female, 65kg, 165cm, 25yo
      // 10×65 + 6.25×165 - 5×25 - 161 = 650 + 1031.25 - 125 - 161 = 1395.25 → 1395
      const bmr = calculateBmr(65, 165, 25, "female");
      expect(bmr).toBe(1395);
    });

    it("calculates 'other' as average of male and female", () => {
      const maleBmr = calculateBmr(70, 175, 28, "male");
      const femaleBmr = calculateBmr(70, 175, 28, "female");
      const otherBmr = calculateBmr(70, 175, 28, "other");
      expect(otherBmr).toBe(Math.round((maleBmr + femaleBmr) / 2));
    });

    it("returns null for invalid weight", () => {
      expect(calculateBmr(0, 175, 28, "male")).toBeNull();
      expect(calculateBmr(-10, 175, 28, "male")).toBeNull();
      expect(calculateBmr(NaN, 175, 28, "male")).toBeNull();
    });

    it("returns null for invalid height", () => {
      expect(calculateBmr(80, 0, 30, "male")).toBeNull();
      expect(calculateBmr(80, NaN, 30, "male")).toBeNull();
    });

    it("returns null for invalid age", () => {
      expect(calculateBmr(80, 178, 0, "male")).toBeNull();
      expect(calculateBmr(80, 178, NaN, "male")).toBeNull();
    });

    it("is deterministic — same inputs produce identical outputs", () => {
      const r1 = calculateBmr(80, 178, 30, "male");
      const r2 = calculateBmr(80, 178, 30, "male");
      expect(r1).toBe(r2);
    });
  });

  // ── TDEE ──
  describe("calculateTdee", () => {
    it("TDEE = BMR × correct multiplier for each activity level", () => {
      const bmr = 1700;
      for (const [level, mult] of Object.entries(ACTIVITY_MULTIPLIERS)) {
        const tdee = calculateTdee(bmr, level);
        expect(tdee).toBe(Math.round(bmr * mult));
      }
    });

    it("returns null for invalid BMR", () => {
      expect(calculateTdee(null, "sedentary")).toBeNull();
      expect(calculateTdee(NaN, "sedentary")).toBeNull();
    });

    it("returns null for invalid activity level", () => {
      expect(calculateTdee(1700, "super_active")).toBeNull();
      expect(calculateTdee(1700, "")).toBeNull();
    });
  });

  // ── Target Calories ──
  describe("calculateTargetCalories", () => {
    const tdee = 2400;

    it("fat loss: deficit within 300–500 range", () => {
      const { targetCalories, adjustment } = calculateTargetCalories(tdee, "lose_weight", "male");
      // Midpoint of 300-500 = 400
      expect(adjustment).toBe(-400);
      expect(targetCalories).toBe(2000);
    });

    it("muscle gain: surplus within 200–400 range", () => {
      const { targetCalories, adjustment } = calculateTargetCalories(tdee, "build_muscle", "male");
      // Midpoint of 200-400 = 300
      expect(adjustment).toBe(300);
      expect(targetCalories).toBe(2700);
    });

    it("maintain: no adjustment", () => {
      const { targetCalories, adjustment } = calculateTargetCalories(tdee, "maintain_fitness", "male");
      expect(adjustment).toBe(0);
      expect(targetCalories).toBe(2400);
    });

    it("max deficit 25% of TDEE enforced", () => {
      // Low TDEE where 400 deficit > 25%
      const lowTdee = 1400;
      const { targetCalories, warnings } = calculateTargetCalories(lowTdee, "lose_weight", "female");
      // 25% of 1400 = 350 → max target = 1400-350 = 1050, but floor = 1200
      expect(targetCalories).toBeGreaterThanOrEqual(1200);
      expect(warnings.length).toBeGreaterThan(0);
    });

    it("absolute calorie floor enforced — female 1200", () => {
      const { targetCalories } = calculateTargetCalories(1300, "lose_weight", "female");
      expect(targetCalories).toBeGreaterThanOrEqual(1200);
    });

    it("absolute calorie floor enforced — male 1500", () => {
      const { targetCalories } = calculateTargetCalories(1600, "lose_weight", "male");
      expect(targetCalories).toBeGreaterThanOrEqual(1500);
    });

    it("deficit exactly 25% is allowed without warnings", () => {
      // TDEE=2000, deficit=400 midpoint but 25%=500, so 400 < 500 → allowed
      const { warnings } = calculateTargetCalories(2000, "lose_weight", "male");
      // 400 deficit is 20% of 2000, within 25% limit
      const deficitWarnings = warnings.filter(w => w.includes("25%"));
      expect(deficitWarnings).toHaveLength(0);
    });

    it("exercise calories NOT added to eating allowance", () => {
      // This is a policy test — the engine doesn't have a "burned" parameter
      // because exercise calories are informational only
      const { targetCalories: t1 } = calculateTargetCalories(tdee, "maintain_fitness", "male");
      expect(t1).toBe(tdee); // Target = TDEE, not TDEE + burned
    });

    it("returns null target for null TDEE", () => {
      const { targetCalories } = calculateTargetCalories(null, "lose_weight", "male");
      expect(targetCalories).toBeNull();
    });
  });

  // ── Macros ──
  describe("calculateMacros", () => {
    it("protein: correct g/kg per goal", () => {
      const { proteinG } = calculateMacros(2000, 80, "lose_weight");
      // 2.0 g/kg × 80 = 160g
      expect(proteinG).toBe(160);
    });

    it("fat: minimum 0.5 g/kg enforced", () => {
      const { fatG } = calculateMacros(2000, 80, "maintain_fitness");
      // 0.8 g/kg × 80 = 64g, which is > minimum 0.5*80=40g
      expect(fatG).toBe(64);
      expect(fatG).toBeGreaterThanOrEqual(MIN_FAT_PER_KG * 80);
    });

    it("carbs: remainder calculation correct", () => {
      const result = calculateMacros(2500, 80, "maintain_fitness");
      // Protein: 1.6*80=128g → 512cal
      // Fat: 0.8*80=64g → 576cal
      // Carbs: (2500-512-576)/4 = 1412/4 = 353g
      expect(result.carbsG).toBe(353);
    });

    it("macro calorie sum within ±20 kcal tolerance of target", () => {
      const targets = [1800, 2000, 2500, 3000];
      const goals = ["lose_weight", "build_muscle", "maintain_fitness"];
      for (const cal of targets) {
        for (const goal of goals) {
          const result = calculateMacros(cal, 75, goal);
          if (result.error) continue;
          const sum = result.proteinG * CAL_PER_G_PROTEIN +
                      result.carbsG * CAL_PER_G_CARB +
                      result.fatG * CAL_PER_G_FAT;
          expect(Math.abs(sum - cal)).toBeLessThanOrEqual(20);
        }
      }
    });

    it("carbs below minimum → discretionary fat reduced first", () => {
      // Very low calorie target with high protein weight
      // Target: 1200, Weight: 80kg, goal: lose_weight
      // Protein: 2.0*80=160g=640cal, Fat: 0.8*80=64g=576cal → 1216cal already
      // Carbs = (1200-640-576)/4 = -16/4 = -4g → below minimum
      // Fat reduced to min 0.5*80=40g=360cal → Carbs = (1200-640-360)/4 = 200/4 = 50g
      const result = calculateMacros(1200, 80, "lose_weight");
      if (!result.error) {
        expect(result.carbsG).toBeGreaterThanOrEqual(MIN_CARBS_G);
        expect(result.warnings.length).toBeGreaterThan(0);
      }
    });

    it("carbs below minimum after fat reduction → error returned", () => {
      // Extremely low calories where even min fat doesn't help
      const result = calculateMacros(600, 80, "lose_weight");
      // Protein: 160g=640cal > 600cal total → impossible
      expect(result.error).toBeDefined();
      expect(result.error).toContain("Cannot create a safe macro split");
    });

    it("invalid macro combination → structured error, NOT silently saved", () => {
      const result = calculateMacros(500, 100, "build_muscle");
      expect(result.error).toBeDefined();
    });

    it("returns error for null inputs", () => {
      expect(calculateMacros(null, 80, "lose_weight").error).toBeDefined();
      expect(calculateMacros(2000, null, "lose_weight").error).toBeDefined();
    });

    it("negative carbs → proper error path", () => {
      // Very high protein + fat relative to low target
      const result = calculateMacros(800, 90, "build_muscle");
      // Protein: 2.2*90=198g=792cal, Min Fat: 0.5*90=45g=405cal → 1197cal > 800
      expect(result.error).toBeDefined();
    });
  });

  // ── Full Generation ──
  describe("generateNutritionTarget", () => {
    const validInput = {
      weightKg: 80,
      heightCm: 178,
      age: 30,
      sex: "male",
      activityLevel: "moderately_active",
      goal: "lose_weight",
    };

    it("generates a complete target from valid inputs", () => {
      const result = generateNutritionTarget(validInput);
      expect(result.success).toBe(true);
      expect(result.data.estimatedBmr).toBeGreaterThan(0);
      expect(result.data.estimatedTdee).toBeGreaterThan(result.data.estimatedBmr);
      expect(result.data.targetCalories).toBeGreaterThan(0);
      expect(result.data.proteinG).toBeGreaterThan(0);
      expect(result.data.carbsG).toBeGreaterThan(0);
      expect(result.data.fatG).toBeGreaterThan(0);
    });

    it("stores input snapshot for audit trail", () => {
      const result = generateNutritionTarget(validInput);
      expect(result.data.inputSnapshot).toEqual(validInput);
    });

    it("same inputs produce identical outputs (deterministic)", () => {
      const r1 = generateNutritionTarget(validInput);
      const r2 = generateNutritionTarget(validInput);
      expect(r1).toEqual(r2);
    });

    it("returns error for invalid activity level", () => {
      const result = generateNutritionTarget({ ...validInput, activityLevel: "couch_potato" });
      expect(result.success).toBe(false);
      expect(result.error).toContain("activity level");
    });

    it("returns error for extreme low weight", () => {
      const result = generateNutritionTarget({ ...validInput, weightKg: 0 });
      expect(result.success).toBe(false);
    });

    it("handles extreme inputs safely (no NaN, no Infinity)", () => {
      const extreme = { ...validInput, weightKg: 500, heightCm: 250, age: 90 };
      const result = generateNutritionTarget(extreme);
      if (result.success) {
        expect(isFinite(result.data.estimatedBmr)).toBe(true);
        expect(isFinite(result.data.targetCalories)).toBe(true);
        expect(isFinite(result.data.proteinG)).toBe(true);
      }
    });

    it("no target-weight deadline is assumed", () => {
      // The engine doesn't accept targetWeight or deadlineDate
      const result = generateNutritionTarget(validInput);
      expect(result.data.inputSnapshot).not.toHaveProperty("targetWeight");
      expect(result.data.inputSnapshot).not.toHaveProperty("deadline");
    });

    it("works for all goal types", () => {
      const goals = ["lose_weight", "build_muscle", "improve_endurance", "maintain_fitness", "general_health"];
      for (const goal of goals) {
        const result = generateNutritionTarget({ ...validInput, goal });
        expect(result.success).toBe(true);
        expect(result.data.goal).toBe(goal);
      }
    });

    it("works for female sex", () => {
      const result = generateNutritionTarget({ ...validInput, sex: "female", weightKg: 65, heightCm: 165 });
      expect(result.success).toBe(true);
      expect(result.data.estimatedBmr).toBeGreaterThan(0);
    });

    it("includes activity multiplier in output", () => {
      const result = generateNutritionTarget(validInput);
      expect(result.data.activityMultiplier).toBe(ACTIVITY_MULTIPLIERS.moderately_active);
    });
  });
});
