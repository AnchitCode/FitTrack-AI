/**
 * safeMath.test.js — Phase 3A
 *
 * Unit tests for safe math utilities.
 */

const { safeDivide, safeRound, safeAvg, safeClamp } = require("../services/safeMath");

describe("safeMath", () => {
  // ── safeDivide ──
  describe("safeDivide", () => {
    it("divides two finite numbers", () => {
      expect(safeDivide(10, 2)).toBe(5);
    });

    it("returns null for division by zero", () => {
      expect(safeDivide(10, 0)).toBeNull();
    });

    it("returns null for null numerator", () => {
      expect(safeDivide(null, 2)).toBeNull();
    });

    it("returns null for null divisor", () => {
      expect(safeDivide(10, null)).toBeNull();
    });

    it("returns null for NaN numerator", () => {
      expect(safeDivide(NaN, 2)).toBeNull();
    });

    it("returns null for Infinity divisor", () => {
      expect(safeDivide(10, Infinity)).toBeNull();
    });

    it("returns null for undefined inputs", () => {
      expect(safeDivide(undefined, 2)).toBeNull();
      expect(safeDivide(10, undefined)).toBeNull();
    });

    it("handles negative numbers", () => {
      expect(safeDivide(-10, 2)).toBe(-5);
      expect(safeDivide(10, -2)).toBe(-5);
    });

    it("returns 0 for zero numerator", () => {
      expect(safeDivide(0, 5)).toBe(0);
    });
  });

  // ── safeRound ──
  describe("safeRound", () => {
    it("rounds to 0 decimals by default", () => {
      expect(safeRound(3.7)).toBe(4);
      expect(safeRound(3.2)).toBe(3);
    });

    it("rounds to specified decimals", () => {
      expect(safeRound(3.456, 2)).toBe(3.46);
      expect(safeRound(3.451, 2)).toBe(3.45);
    });

    it("returns null for null", () => {
      expect(safeRound(null)).toBeNull();
    });

    it("returns null for NaN", () => {
      expect(safeRound(NaN)).toBeNull();
    });

    it("returns null for Infinity", () => {
      expect(safeRound(Infinity)).toBeNull();
    });

    it("returns null for undefined", () => {
      expect(safeRound(undefined)).toBeNull();
    });

    it("handles zero", () => {
      expect(safeRound(0)).toBe(0);
    });

    it("handles negative numbers", () => {
      expect(safeRound(-3.7)).toBe(-4);
    });
  });

  // ── safeAvg ──
  describe("safeAvg", () => {
    it("averages an array of numbers", () => {
      expect(safeAvg([10, 20, 30])).toBe(20);
    });

    it("returns null for empty array", () => {
      expect(safeAvg([])).toBeNull();
    });

    it("returns null for non-array", () => {
      expect(safeAvg(null)).toBeNull();
      expect(safeAvg(undefined)).toBeNull();
      expect(safeAvg("string")).toBeNull();
    });

    it("filters out null values", () => {
      expect(safeAvg([10, null, 20])).toBe(15);
    });

    it("filters out NaN values", () => {
      expect(safeAvg([10, NaN, 30])).toBe(20);
    });

    it("filters out Infinity values", () => {
      expect(safeAvg([10, Infinity, 30])).toBe(20);
    });

    it("returns null if all values are invalid", () => {
      expect(safeAvg([null, NaN, undefined])).toBeNull();
    });

    it("handles single valid element", () => {
      expect(safeAvg([42])).toBe(42);
    });
  });

  // ── safeClamp ──
  describe("safeClamp", () => {
    it("clamps value within range", () => {
      expect(safeClamp(5, 0, 10)).toBe(5);
    });

    it("clamps to min", () => {
      expect(safeClamp(-5, 0, 10)).toBe(0);
    });

    it("clamps to max", () => {
      expect(safeClamp(15, 0, 10)).toBe(10);
    });

    it("returns null for null value", () => {
      expect(safeClamp(null, 0, 10)).toBeNull();
    });

    it("returns null for NaN value", () => {
      expect(safeClamp(NaN, 0, 10)).toBeNull();
    });

    it("returns null for Infinity", () => {
      expect(safeClamp(Infinity, 0, 10)).toBeNull();
    });
  });
});
