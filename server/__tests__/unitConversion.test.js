/**
 * unitConversion.test.js — Phase 3B
 *
 * Tests for unit conversion utilities.
 */

const {
  lbsToKg,
  kgToLbs,
  feetInchesToCm,
  cmToFeetInches,
  inchesToCm,
  cmToInches,
} = require("../services/unitConversion");

describe("unitConversion", () => {
  // ── Weight ──
  describe("lbsToKg", () => {
    it("converts 150 lbs to ~68.0 kg", () => {
      const result = lbsToKg(150);
      expect(result).toBeCloseTo(68.0, 0);
    });

    it("converts 0 lbs to 0 kg", () => {
      expect(lbsToKg(0)).toBe(0);
    });

    it("returns null for null", () => {
      expect(lbsToKg(null)).toBeNull();
    });

    it("returns null for NaN", () => {
      expect(lbsToKg(NaN)).toBeNull();
    });

    it("returns null for Infinity", () => {
      expect(lbsToKg(Infinity)).toBeNull();
    });
  });

  describe("kgToLbs", () => {
    it("converts 70 kg to ~154.3 lbs", () => {
      const result = kgToLbs(70);
      expect(result).toBeCloseTo(154.3, 0);
    });

    it("returns null for null", () => {
      expect(kgToLbs(null)).toBeNull();
    });

    it("round-trips correctly", () => {
      const kg = 75;
      const lbs = kgToLbs(kg);
      const back = lbsToKg(lbs);
      expect(back).toBeCloseTo(kg, 0);
    });
  });

  // ── Height ──
  describe("feetInchesToCm", () => {
    it("converts 5'10\" to ~177.8 cm", () => {
      const result = feetInchesToCm(5, 10);
      expect(result).toBeCloseTo(177.8, 0);
    });

    it("handles 6'0\" correctly", () => {
      const result = feetInchesToCm(6, 0);
      expect(result).toBeCloseTo(182.9, 0);
    });

    it("defaults inches to 0", () => {
      expect(feetInchesToCm(5)).toBeCloseTo(152.4, 0);
    });

    it("returns null for null feet", () => {
      expect(feetInchesToCm(null)).toBeNull();
    });
  });

  describe("cmToFeetInches", () => {
    it("converts 178 cm to approximately 5'10\"", () => {
      const result = cmToFeetInches(178);
      expect(result.feet).toBe(5);
      expect(result.inches).toBeCloseTo(10, 0);
    });

    it("returns null for null", () => {
      expect(cmToFeetInches(null)).toBeNull();
    });

    it("round-trips with feetInchesToCm", () => {
      const cm = feetInchesToCm(5, 10);
      const { feet, inches } = cmToFeetInches(cm);
      expect(feet).toBe(5);
      expect(inches).toBe(10);
    });
  });

  describe("inchesToCm", () => {
    it("converts 70 inches to 177.8 cm", () => {
      expect(inchesToCm(70)).toBeCloseTo(177.8, 0);
    });

    it("returns null for null", () => {
      expect(inchesToCm(null)).toBeNull();
    });
  });

  describe("cmToInches", () => {
    it("converts 178 cm to ~70.1 inches", () => {
      expect(cmToInches(178)).toBeCloseTo(70.1, 0);
    });

    it("returns null for null", () => {
      expect(cmToInches(null)).toBeNull();
    });
  });
});
