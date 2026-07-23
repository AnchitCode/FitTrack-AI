/**
 * safetyChecks.test.js — Phase 3C
 *
 * Tests for safety validation before plan generation.
 */

const {
  calculateBmi,
  runSafetyChecks,
  validateCalorieTarget,
} = require("../services/safetyChecks");

describe("safetyChecks", () => {
  // ── BMI Calculation ──
  describe("calculateBmi", () => {
    it("calculates BMI correctly", () => {
      // 80kg, 178cm → BMI = 80 / (1.78)^2 ≈ 25.25
      const bmi = calculateBmi(178, 80);
      expect(bmi).toBeCloseTo(25.25, 1);
    });

    it("returns null for invalid inputs", () => {
      expect(calculateBmi(null, 80)).toBeNull();
      expect(calculateBmi(178, null)).toBeNull();
      expect(calculateBmi(0, 80)).toBeNull();
    });
  });

  // ── runSafetyChecks ──
  describe("runSafetyChecks", () => {
    const validParams = {
      age: 30,
      sex: "male",
      heightCm: 178,
      weightKg: 80,
      goal: "lose_weight",
      healthConditions: [],
    };

    it("allows valid adult profile", () => {
      const result = runSafetyChecks(validParams);
      expect(result.allowed).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("age < 18 → automated plan generation blocked", () => {
      const result = runSafetyChecks({ ...validParams, age: 17 });
      expect(result.allowed).toBe(false);
      expect(result.errors[0]).toContain("18 or older");
    });

    it("age 18 → plan allowed", () => {
      const result = runSafetyChecks({ ...validParams, age: 18 });
      expect(result.allowed).toBe(true);
    });

    it("age null → blocked", () => {
      const result = runSafetyChecks({ ...validParams, age: null });
      expect(result.allowed).toBe(false);
    });

    it("BMI < 16 → deficit goals blocked", () => {
      // 178cm, 45kg → BMI ≈ 14.2
      const result = runSafetyChecks({ ...validParams, weightKg: 45, goal: "lose_weight" });
      expect(result.allowed).toBe(false);
      expect(result.errors.some(e => e.includes("severely underweight"))).toBe(true);
    });

    it("BMI < 16 with non-deficit goal → allowed", () => {
      const result = runSafetyChecks({ ...validParams, weightKg: 45, goal: "maintain_fitness" });
      expect(result.allowed).toBe(true);
    });

    it("BMI > 40 → conservative defaults + warning", () => {
      // 178cm, 140kg → BMI ≈ 44.2
      const result = runSafetyChecks({ ...validParams, weightKg: 140 });
      expect(result.allowed).toBe(true);
      expect(result.warnings.some(w => w.includes("Class III obesity"))).toBe(true);
    });

    it("pregnant → automated generation blocked", () => {
      const result = runSafetyChecks({
        ...validParams,
        healthConditions: ["Pregnancy"],
      });
      expect(result.allowed).toBe(false);
      expect(result.errors.some(e => e.includes("Pregnancy"))).toBe(true);
    });

    it("breastfeeding → automated generation blocked", () => {
      const result = runSafetyChecks({
        ...validParams,
        healthConditions: ["Breastfeeding"],
      });
      expect(result.allowed).toBe(false);
    });

    it("case-insensitive health condition matching", () => {
      const result = runSafetyChecks({
        ...validParams,
        healthConditions: ["pregnancy"],
      });
      expect(result.allowed).toBe(false);
    });

    it("non-blocking conditions are allowed", () => {
      const result = runSafetyChecks({
        ...validParams,
        healthConditions: ["High blood pressure", "Diabetes"],
      });
      expect(result.allowed).toBe(true);
    });

    it("returns BMI value", () => {
      const result = runSafetyChecks(validParams);
      expect(result.bmi).toBeCloseTo(25.25, 1);
    });
  });

  // ── validateCalorieTarget ──
  describe("validateCalorieTarget", () => {
    it("allows safe target", () => {
      const result = validateCalorieTarget(2400, 2000, "male");
      expect(result.safe).toBe(true);
      expect(result.adjustedCalories).toBe(2000);
    });

    it("deficit > 25% of TDEE → rejected", () => {
      // TDEE=2000, target=1200 → deficit=800 → 40% > 25%
      const result = validateCalorieTarget(2000, 1200, "male");
      expect(result.safe).toBe(false);
      expect(result.adjustedCalories).toBe(1500); // max(2000-500, 1500 floor)
    });

    it("deficit exactly 25% → allowed", () => {
      // TDEE=2000, target=1500 → deficit=500 = 25% exactly
      const result = validateCalorieTarget(2000, 1500, "male");
      expect(result.safe).toBe(true);
      expect(result.adjustedCalories).toBe(1500);
    });

    it("below female floor → adjusted to 1200", () => {
      const result = validateCalorieTarget(1800, 1100, "female");
      expect(result.adjustedCalories).toBeGreaterThanOrEqual(1200);
    });

    it("below male floor → adjusted to 1500", () => {
      const result = validateCalorieTarget(1800, 1400, "male");
      expect(result.adjustedCalories).toBeGreaterThanOrEqual(1500);
    });

    it("surplus targets pass through unchanged", () => {
      const result = validateCalorieTarget(2400, 2700, "male");
      expect(result.safe).toBe(true);
      expect(result.adjustedCalories).toBe(2700);
    });
  });
});
