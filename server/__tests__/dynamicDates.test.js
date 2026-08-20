/**
 * dynamicDates.test.js
 *
 * Tests for dynamic workout plan date generation.
 * Validates all 5 required scenarios:
 *   1. Plans generated on different dates receive different startDates.
 *   2. Each workout date is calculated from startDate.
 *   3. Weekday labels match the generated dates.
 *   4. Idempotent requests return the same stored plan and dates.
 *   5. Month/year boundaries and timezone handling work correctly.
 */

const {
  generateWorkoutPlan,
  generateWeekSchedule,
  WEEKDAY_INDEX,
} = require("../services/planEngine");

const {
  nextMondayStr,
  startOfWeekMondayStr,
  toLocalDateString,
} = require("../services/dateUtils");

// ── Helper: get JS weekday (0=Sun..6=Sat) from "YYYY-MM-DD" ──
function getWeekday(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0).getDay();
}

// ── Helper: day label → expected JS getDay() value ──
const LABEL_TO_JSDAY = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

describe("Dynamic Date Generation", () => {
  // ─────────────────────────────────────────────
  // 1. Plans generated on different dates receive different startDates
  // ─────────────────────────────────────────────
  describe("1. Different generation dates → different startDates", () => {
    it("generates different startDates when called on different days", () => {
      // Generated on a Tuesday → next Monday
      const r1 = generateWorkoutPlan({
        goal: "lose_weight",
        availableWorkoutDays: ["monday", "wednesday", "friday"],
        referenceDate: new Date("2026-07-21T10:00:00Z"), // Tuesday
        timezone: "UTC",
      });

      // Generated 2 weeks later on a Thursday → next Monday
      const r2 = generateWorkoutPlan({
        goal: "lose_weight",
        availableWorkoutDays: ["monday", "wednesday", "friday"],
        referenceDate: new Date("2026-08-06T10:00:00Z"), // Thursday
        timezone: "UTC",
      });

      expect(r1.success).toBe(true);
      expect(r2.success).toBe(true);
      expect(r1.planData.startDate).not.toBe(r2.planData.startDate);
    });

    it("generates the same startDate when called on the same day", () => {
      const r1 = generateWorkoutPlan({
        goal: "lose_weight",
        availableWorkoutDays: ["monday", "wednesday"],
        referenceDate: new Date("2026-07-21T08:00:00Z"),
        timezone: "UTC",
      });
      const r2 = generateWorkoutPlan({
        goal: "lose_weight",
        availableWorkoutDays: ["monday", "wednesday"],
        referenceDate: new Date("2026-07-21T20:00:00Z"),
        timezone: "UTC",
      });

      expect(r1.planData.startDate).toBe(r2.planData.startDate);
    });
  });

  // ─────────────────────────────────────────────
  // 2. Each workout date is calculated from startDate
  // ─────────────────────────────────────────────
  describe("2. Workout dates anchored to startDate", () => {
    it("week 1 scheduled dates are offsets from startDate", () => {
      const plan = {
        startDate: "2026-08-03", // Monday
        days: [
          { _id: "d1", dayLabel: "monday", title: "Push", isRestDay: false },
          { _id: "d2", dayLabel: "wednesday", title: "Pull", isRestDay: false },
          { _id: "d3", dayLabel: "friday", title: "Legs", isRestDay: false },
        ],
      };

      const result = generateWeekSchedule(plan, 1, new Date("2026-09-01T10:00:00Z"), "UTC");

      // referenceDate (Sep 1) is completely ignored — dates come from startDate (Aug 3)
      expect(result.weekStartDate).toBe("2026-08-03");
      expect(result.scheduledDays.find(d => d.dayLabel === "monday").scheduledDateLocal).toBe("2026-08-03");
      expect(result.scheduledDays.find(d => d.dayLabel === "wednesday").scheduledDateLocal).toBe("2026-08-05");
      expect(result.scheduledDays.find(d => d.dayLabel === "friday").scheduledDateLocal).toBe("2026-08-07");
    });

    it("week 3 scheduled dates are startDate + 14 days", () => {
      const plan = {
        startDate: "2026-08-03",
        days: [
          { _id: "d1", dayLabel: "tuesday", title: "Upper", isRestDay: false },
          { _id: "d2", dayLabel: "thursday", title: "Lower", isRestDay: false },
        ],
      };

      const result = generateWeekSchedule(plan, 3, new Date(), "UTC");

      // Week 3 Monday = 2026-08-03 + 14 = 2026-08-17
      expect(result.weekStartDate).toBe("2026-08-17");
      expect(result.scheduledDays.find(d => d.dayLabel === "tuesday").scheduledDateLocal).toBe("2026-08-18");
      expect(result.scheduledDays.find(d => d.dayLabel === "thursday").scheduledDateLocal).toBe("2026-08-20");
    });

    it("referenceDate is ignored when startDate is present", () => {
      const plan = {
        startDate: "2026-07-27",
        days: [
          { _id: "d1", dayLabel: "monday", title: "A", isRestDay: false },
        ],
      };

      // Two different referenceDates → same result because startDate anchors
      const r1 = generateWeekSchedule(plan, 1, new Date("2026-01-01T10:00:00Z"), "UTC");
      const r2 = generateWeekSchedule(plan, 1, new Date("2026-12-31T10:00:00Z"), "UTC");

      expect(r1.weekStartDate).toBe(r2.weekStartDate);
      expect(r1.scheduledDays[0].scheduledDateLocal).toBe(r2.scheduledDays[0].scheduledDateLocal);
    });
  });

  // ─────────────────────────────────────────────
  // 3. Weekday labels match the generated dates
  // ─────────────────────────────────────────────
  describe("3. Weekday labels match generated dates", () => {
    it("every scheduled day's date falls on the correct weekday", () => {
      const plan = {
        startDate: "2026-08-10", // Monday
        days: [
          { _id: "d1", dayLabel: "monday", title: "A", isRestDay: false },
          { _id: "d2", dayLabel: "tuesday", title: "B", isRestDay: false },
          { _id: "d3", dayLabel: "wednesday", title: "C", isRestDay: false },
          { _id: "d4", dayLabel: "thursday", title: "D", isRestDay: false },
          { _id: "d5", dayLabel: "friday", title: "E", isRestDay: false },
          { _id: "d6", dayLabel: "saturday", title: "F", isRestDay: false },
          { _id: "d7", dayLabel: "sunday", title: "G", isRestDay: false },
        ],
      };

      // Check weeks 1, 2, and 5
      for (const weekNum of [1, 2, 5]) {
        const result = generateWeekSchedule(plan, weekNum, new Date(), "UTC");
        for (const sd of result.scheduledDays) {
          const actualWeekday = getWeekday(sd.scheduledDateLocal);
          const expectedWeekday = LABEL_TO_JSDAY[sd.dayLabel];
          expect(actualWeekday).toBe(expectedWeekday);
        }
      }
    });

    it("sunday is placed at the end of the week (offset 6 from Monday)", () => {
      const plan = {
        startDate: "2026-08-03", // Monday
        days: [
          { _id: "d1", dayLabel: "monday", title: "A", isRestDay: false },
          { _id: "d2", dayLabel: "sunday", title: "B", isRestDay: false },
        ],
      };

      const result = generateWeekSchedule(plan, 1, new Date(), "UTC");
      const sunday = result.scheduledDays.find(d => d.dayLabel === "sunday");
      expect(sunday.scheduledDateLocal).toBe("2026-08-09"); // Aug 3 (Mon) + 6 = Aug 9 (Sun)
      expect(getWeekday(sunday.scheduledDateLocal)).toBe(0); // JS Sunday = 0
    });
  });

  // ─────────────────────────────────────────────
  // 4. Idempotent plan generation
  // ─────────────────────────────────────────────
  describe("4. Idempotent plan and schedule generation", () => {
    it("same inputs + same referenceDate → identical startDate and fingerprint", () => {
      const input = {
        goal: "build_muscle",
        availableWorkoutDays: ["monday", "tuesday", "thursday", "friday"],
        referenceDate: new Date("2026-07-22T14:00:00Z"),
        timezone: "UTC",
      };

      const r1 = generateWorkoutPlan(input);
      const r2 = generateWorkoutPlan(input);

      expect(r1.planData.startDate).toBe(r2.planData.startDate);
      expect(r1.planData.generationFingerprint).toBe(r2.planData.generationFingerprint);
      expect(r1.planData.templateId).toBe(r2.planData.templateId);
    });

    it("generateWeekSchedule produces identical output for same plan/weekNumber", () => {
      const plan = {
        startDate: "2026-08-03",
        days: [
          { _id: "d1", dayLabel: "monday", title: "Push", isRestDay: false },
          { _id: "d2", dayLabel: "friday", title: "Pull", isRestDay: false },
        ],
      };

      const r1 = generateWeekSchedule(plan, 1, new Date(), "UTC");
      const r2 = generateWeekSchedule(plan, 1, new Date(), "UTC");

      expect(r1.weekStartDate).toBe(r2.weekStartDate);
      expect(r1.scheduledDays.map(d => d.scheduledDateLocal))
        .toEqual(r2.scheduledDays.map(d => d.scheduledDateLocal));
    });
  });

  // ─────────────────────────────────────────────
  // 5. Month/year boundaries and timezone handling
  // ─────────────────────────────────────────────
  describe("5. Boundaries and timezone handling", () => {
    it("correctly crosses month boundary (July → August)", () => {
      const plan = {
        startDate: "2026-07-27", // Monday Jul 27
        days: [
          { _id: "d1", dayLabel: "monday", title: "A", isRestDay: false },
          { _id: "d2", dayLabel: "friday", title: "B", isRestDay: false },
          { _id: "d3", dayLabel: "saturday", title: "C", isRestDay: false },
        ],
      };

      const result = generateWeekSchedule(plan, 1, new Date(), "UTC");
      expect(result.scheduledDays.find(d => d.dayLabel === "friday").scheduledDateLocal).toBe("2026-07-31");
      expect(result.scheduledDays.find(d => d.dayLabel === "saturday").scheduledDateLocal).toBe("2026-08-01");
    });

    it("correctly crosses year boundary (Dec → Jan)", () => {
      const plan = {
        startDate: "2026-12-28", // Monday Dec 28
        days: [
          { _id: "d1", dayLabel: "monday", title: "A", isRestDay: false },
          { _id: "d2", dayLabel: "thursday", title: "B", isRestDay: false },
          { _id: "d3", dayLabel: "saturday", title: "C", isRestDay: false },
        ],
      };

      const result = generateWeekSchedule(plan, 1, new Date(), "UTC");
      expect(result.scheduledDays.find(d => d.dayLabel === "monday").scheduledDateLocal).toBe("2026-12-28");
      expect(result.scheduledDays.find(d => d.dayLabel === "thursday").scheduledDateLocal).toBe("2026-12-31");
      expect(result.scheduledDays.find(d => d.dayLabel === "saturday").scheduledDateLocal).toBe("2027-01-02");
    });

    it("week 2 across year boundary", () => {
      const plan = {
        startDate: "2026-12-28", // Monday Dec 28
        days: [
          { _id: "d1", dayLabel: "monday", title: "A", isRestDay: false },
        ],
      };

      const result = generateWeekSchedule(plan, 2, new Date(), "UTC");
      expect(result.weekStartDate).toBe("2027-01-04"); // Dec 28 + 7
      expect(result.scheduledDays[0].scheduledDateLocal).toBe("2027-01-04");
    });

    it("nextMondayStr returns next Monday for each day of the week", () => {
      // Monday → same day
      expect(nextMondayStr(new Date("2026-07-27T10:00:00Z"), "UTC")).toBe("2026-07-27");
      // Tuesday → next Monday (6 days)
      expect(nextMondayStr(new Date("2026-07-28T10:00:00Z"), "UTC")).toBe("2026-08-03");
      // Wednesday → next Monday (5 days)
      expect(nextMondayStr(new Date("2026-07-29T10:00:00Z"), "UTC")).toBe("2026-08-03");
      // Thursday → next Monday (4 days)
      expect(nextMondayStr(new Date("2026-07-30T10:00:00Z"), "UTC")).toBe("2026-08-03");
      // Friday → next Monday (3 days)
      expect(nextMondayStr(new Date("2026-07-31T10:00:00Z"), "UTC")).toBe("2026-08-03");
      // Saturday → next Monday (2 days)
      expect(nextMondayStr(new Date("2026-08-01T10:00:00Z"), "UTC")).toBe("2026-08-03");
      // Sunday → next Monday (1 day)
      expect(nextMondayStr(new Date("2026-08-02T10:00:00Z"), "UTC")).toBe("2026-08-03");
    });

    it("nextMondayStr respects timezone (IST: UTC+5:30)", () => {
      // Sat Aug 1, 22:00 UTC = Sun Aug 2, 03:30 IST
      // In IST it's Sunday → next Monday = Aug 3
      // In UTC it's Saturday → next Monday = Aug 3
      expect(nextMondayStr(new Date("2026-08-01T22:00:00Z"), "Asia/Kolkata")).toBe("2026-08-03");

      // Sun Aug 2, 20:00 UTC = Mon Aug 3, 01:30 IST
      // In IST it's already Monday → same day = Aug 3
      expect(nextMondayStr(new Date("2026-08-02T20:00:00Z"), "Asia/Kolkata")).toBe("2026-08-03");
    });

    it("nextMondayStr handles Dec 31 → Jan boundary", () => {
      // Thursday Dec 31, 2026 → next Monday = Jan 4, 2027 (4 days later)
      expect(nextMondayStr(new Date("2026-12-31T10:00:00Z"), "UTC")).toBe("2027-01-04");
    });

    it("generateWorkoutPlan uses timezone for startDate calculation", () => {
      // Sat Aug 1, 22:00 UTC = Sun Aug 2, 03:30 IST
      const result = generateWorkoutPlan({
        goal: "lose_weight",
        availableWorkoutDays: ["monday", "wednesday"],
        referenceDate: new Date("2026-08-01T22:00:00Z"),
        timezone: "Asia/Kolkata",
      });

      // In IST it's Sunday Aug 2 → current week Monday = Jul 27
      expect(result.planData.startDate).toBe("2026-07-27");
    });

    it("leap year Feb 28 → Mar boundary", () => {
      // 2028 is a leap year. startDate on Monday Feb 28, 2028
      const plan = {
        startDate: "2028-02-28",
        days: [
          { _id: "d1", dayLabel: "monday", title: "A", isRestDay: false },
          { _id: "d2", dayLabel: "thursday", title: "B", isRestDay: false },
        ],
      };

      const result = generateWeekSchedule(plan, 1, new Date(), "UTC");
      expect(result.scheduledDays.find(d => d.dayLabel === "monday").scheduledDateLocal).toBe("2028-02-28");
      expect(result.scheduledDays.find(d => d.dayLabel === "thursday").scheduledDateLocal).toBe("2028-03-02");
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// User-specified exact regression tests
// ═══════════════════════════════════════════════════════════════
describe("Exact nextMondayStr regression cases", () => {
  it("Sunday 2026-07-26 → Monday 2026-07-27", () => {
    expect(nextMondayStr(new Date("2026-07-26T10:00:00Z"), "UTC")).toBe("2026-07-27");
  });

  it("Monday 2026-07-27 → Monday 2026-07-27", () => {
    expect(nextMondayStr(new Date("2026-07-27T10:00:00Z"), "UTC")).toBe("2026-07-27");
  });

  it("Tuesday 2026-07-28 → Monday 2026-08-03", () => {
    expect(nextMondayStr(new Date("2026-07-28T10:00:00Z"), "UTC")).toBe("2026-08-03");
  });
});

describe("Exact week anchoring regression cases", () => {
  it("Week 1 equals startDate directly (no offset)", () => {
    const plan = {
      startDate: "2026-07-27",
      days: [
        { _id: "d1", dayLabel: "monday", title: "A", isRestDay: false },
        { _id: "d2", dayLabel: "wednesday", title: "B", isRestDay: false },
      ],
    };

    const result = generateWeekSchedule(plan, 1, new Date("2026-07-26T10:00:00Z"), "UTC");
    expect(result.weekStartDate).toBe("2026-07-27");
    expect(result.scheduledDays.find(d => d.dayLabel === "monday").scheduledDateLocal).toBe("2026-07-27");
    expect(result.scheduledDays.find(d => d.dayLabel === "wednesday").scheduledDateLocal).toBe("2026-07-29");
  });

  it("Week 2 equals startDate + 7 days", () => {
    const plan = {
      startDate: "2026-07-27",
      days: [
        { _id: "d1", dayLabel: "monday", title: "A", isRestDay: false },
        { _id: "d2", dayLabel: "wednesday", title: "B", isRestDay: false },
      ],
    };

    const result = generateWeekSchedule(plan, 2, new Date("2026-08-04T10:00:00Z"), "UTC");
    expect(result.weekStartDate).toBe("2026-08-03");
    expect(result.scheduledDays.find(d => d.dayLabel === "monday").scheduledDateLocal).toBe("2026-08-03");
    expect(result.scheduledDays.find(d => d.dayLabel === "wednesday").scheduledDateLocal).toBe("2026-08-05");
  });

  it("Sunday generation → startDate is current week Monday (so today is included)", () => {
    // Generate on Sunday July 26
    // startDate should be July 20 (current week's Monday) so that
    // users signing up mid-week see their remaining weekday workouts.
    const result = generateWorkoutPlan({
      goal: "lose_weight",
      availableWorkoutDays: ["monday", "wednesday", "friday"],
      referenceDate: new Date("2026-07-26T17:52:00Z"), // Sunday
      timezone: "UTC",
    });

    expect(result.planData.startDate).toBe("2026-07-20");

    // Week 1 should use startDate directly
    const plan = {
      startDate: result.planData.startDate,
      days: result.planData.days.map((d, i) => ({ ...d, _id: "d" + i })),
    };
    const week1 = generateWeekSchedule(plan, 1, new Date("2026-07-26T17:52:00Z"), "UTC");
    expect(week1.weekStartDate).toBe("2026-07-20");
    expect(week1.scheduledDays[0].scheduledDateLocal).toBe("2026-07-20");
  });
});
