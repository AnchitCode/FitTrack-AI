/**
 * dateUtils.test.js — Phase 3A
 *
 * Unit tests for shared date utilities.
 */

const {
  getDayRange,
  startOfDay,
  endOfDay,
  startOfWeekMonday,
  dateKey,
  toLocalDateString,
} = require("../services/dateUtils");

describe("dateUtils", () => {
  // ── getDayRange ──
  describe("getDayRange", () => {
    it("returns start and end of the same day", () => {
      const { start, end } = getDayRange(new Date("2026-07-22T14:30:00Z"));
      expect(start.getHours()).toBe(0);
      expect(start.getMinutes()).toBe(0);
      expect(start.getSeconds()).toBe(0);
      expect(start.getMilliseconds()).toBe(0);
      expect(end.getHours()).toBe(23);
      expect(end.getMinutes()).toBe(59);
      expect(end.getSeconds()).toBe(59);
      expect(end.getMilliseconds()).toBe(999);
    });

    it("start and end share the same date", () => {
      const { start, end } = getDayRange("2026-01-15T08:00:00Z");
      expect(start.getDate()).toBe(end.getDate());
      expect(start.getMonth()).toBe(end.getMonth());
    });
  });

  // ── startOfDay ──
  describe("startOfDay", () => {
    it("zeroes out time components", () => {
      const result = startOfDay(new Date("2026-06-01T18:45:30.123Z"));
      expect(result.getHours()).toBe(0);
      expect(result.getMinutes()).toBe(0);
      expect(result.getSeconds()).toBe(0);
      expect(result.getMilliseconds()).toBe(0);
    });

    it("accepts a string", () => {
      const result = startOfDay("2026-03-15T22:00:00Z");
      expect(result).toBeInstanceOf(Date);
      expect(result.getHours()).toBe(0);
    });
  });

  // ── endOfDay ──
  describe("endOfDay", () => {
    it("sets time to 23:59:59.999", () => {
      const result = endOfDay(new Date("2026-06-01T05:00:00Z"));
      expect(result.getHours()).toBe(23);
      expect(result.getMinutes()).toBe(59);
      expect(result.getSeconds()).toBe(59);
      expect(result.getMilliseconds()).toBe(999);
    });
  });

  // ── startOfWeekMonday ──
  describe("startOfWeekMonday", () => {
    it("returns Monday for a Tuesday", () => {
      const tue = new Date("2026-07-21T10:00:00"); // Tuesday
      const mon = startOfWeekMonday(tue);
      expect(mon.getDay()).toBe(1); // Monday
      expect(mon.getHours()).toBe(0);
    });

    it("returns Monday for a Sunday", () => {
      const sun = new Date("2026-07-19T10:00:00"); // Sunday
      const mon = startOfWeekMonday(sun);
      expect(mon.getDay()).toBe(1); // Monday = previous Monday
    });

    it("returns same day for a Monday", () => {
      const monday = new Date("2026-07-20T15:00:00"); // Monday
      const result = startOfWeekMonday(monday);
      expect(result.getDay()).toBe(1);
      expect(result.getDate()).toBe(monday.getDate());
    });
  });

  // ── dateKey ──
  describe("dateKey", () => {
    it("returns YYYY-MM-DD string", () => {
      const key = dateKey(new Date("2026-07-22T14:30:00Z"));
      expect(key).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it("is consistent for the same local day", () => {
      // Use local dates to avoid timezone-shift issues
      const d1 = new Date(2026, 6, 22, 0, 0, 0); // July 22, midnight local
      const d2 = new Date(2026, 6, 22, 23, 59, 59); // July 22, end of day local
      const k1 = dateKey(d1);
      const k2 = dateKey(d2);
      expect(k1).toBe(k2);
    });
  });

  // ── toLocalDateString ──
  describe("toLocalDateString", () => {
    it("returns YYYY-MM-DD for a valid timezone", () => {
      const result = toLocalDateString(new Date("2026-07-22T23:00:00Z"), "America/New_York");
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it("falls back to dateKey for invalid timezone", () => {
      const result = toLocalDateString(new Date("2026-07-22T12:00:00Z"), "Invalid/Zone");
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it("falls back to dateKey when timezone is null", () => {
      const result = toLocalDateString(new Date("2026-07-22T12:00:00Z"), null);
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it("handles timezone that crosses date boundary", () => {
      // Midnight UTC + 5:30 → same day or next day in IST
      const utcDate = new Date("2026-07-22T20:00:00Z");
      const istResult = toLocalDateString(utcDate, "Asia/Kolkata");
      // 20:00 UTC = 01:30 IST (July 23)
      expect(istResult).toBe("2026-07-23");
    });
  });
});
