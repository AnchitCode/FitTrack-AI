/**
 * migration.test.js — Phase 3A
 *
 * Verifies that Phase 3A changes do not break existing functionality.
 * Tests the VisionInsightEngine to ensure it still works correctly
 * after extracting safe-math utilities.
 */

const { generateVisionInsights } = require("../controllers/visionInsightEngine");

describe("Migration Safety — VisionInsightEngine", () => {
  it("returns empty insights for empty sessions", () => {
    const insights = generateVisionInsights([], []);
    expect(insights).toEqual([]);
  });

  it("returns empty insights for null sessions", () => {
    const insights = generateVisionInsights(null, null);
    expect(insights).toEqual([]);
  });

  it("generates exercise breakdown for valid sessions", () => {
    const now = new Date();
    const sessions = [
      {
        exerciseType: "squat",
        totalReps: 20,
        formAccuracy: 85,
        completedAt: new Date(now.getTime() - 1000 * 60 * 60), // 1hr ago
      },
      {
        exerciseType: "pushup",
        totalReps: 15,
        formAccuracy: 90,
        completedAt: new Date(now.getTime() - 1000 * 60 * 60 * 2), // 2hrs ago
      },
    ];

    const insights = generateVisionInsights(sessions, []);
    const breakdown = insights.find((i) => i.title === "Exercise Breakdown");
    expect(breakdown).toBeDefined();
    expect(breakdown.message).toContain("Squats");
    expect(breakdown.message).toContain("Push-ups");
  });

  it("generates session frequency insight without hardcoded target", () => {
    const now = new Date();
    const sessions = [
      {
        exerciseType: "squat",
        totalReps: 10,
        formAccuracy: 80,
        completedAt: new Date(now.getTime() - 1000 * 60 * 60), // 1hr ago
      },
    ];

    const insights = generateVisionInsights(sessions, []);
    const frequency = insights.find((i) => i.title === "AI Workout Frequency");
    expect(frequency).toBeDefined();

    // Phase 3A: No hardcoded target — message should NOT contain "target" or "hit 3"
    expect(frequency.message).not.toContain("target");
    expect(frequency.message).not.toContain("hit 3");
    expect(frequency.message).toContain("1 AI workout");

    // Meta should NOT contain a target field
    expect(frequency.meta).not.toHaveProperty("target");
    expect(frequency.meta).toHaveProperty("count", 1);
  });

  it("generates personal best insight for valid sessions", () => {
    const now = new Date();
    const sessions = [
      {
        exerciseType: "squat",
        totalReps: 50,
        formAccuracy: 90,
        completedAt: new Date(now.getTime() - 1000 * 60 * 30), // 30 min ago
      },
      {
        exerciseType: "squat",
        totalReps: 30,
        formAccuracy: 85,
        completedAt: new Date(now.getTime() - 1000 * 60 * 60 * 24), // yesterday
      },
    ];

    const insights = generateVisionInsights(sessions, []);
    const pb = insights.find((i) => i.title === "Personal Best This Week");
    expect(pb).toBeDefined();
    expect(pb.meta.reps).toBe(50);
  });

  it("handles sessions with missing formAccuracy gracefully", () => {
    const now = new Date();
    const sessions = [
      {
        exerciseType: "pushup",
        totalReps: 10,
        formAccuracy: null,
        completedAt: now,
      },
    ];

    // Should not throw
    const insights = generateVisionInsights(sessions, []);
    expect(Array.isArray(insights)).toBe(true);
  });

  it("generates AI vs Manual insight when applicable", () => {
    const now = new Date();
    const sessions = [
      {
        exerciseType: "squat",
        totalReps: 10,
        formAccuracy: 80,
        completedAt: now,
      },
    ];
    const activities = [
      { source: "ai-vision" },
      { source: "manual" },
      { source: "ai-vision" },
    ];

    const insights = generateVisionInsights(sessions, activities);
    const split = insights.find((i) => i.title === "AI vs Manual Tracking");
    expect(split).toBeDefined();
    expect(split.meta.aiCount).toBe(2);
    expect(split.meta.total).toBe(3);
  });
});

describe("Migration Safety — safeMath imports", () => {
  // Verify that visionInsightEngine still works after extracting safe math
  const { safeDivide, safeRound, safeAvg } = require("../services/safeMath");

  it("safeMath module exports match original function behavior", () => {
    // These tests verify the extracted functions produce the same results
    expect(safeDivide(10, 2)).toBe(5);
    expect(safeDivide(10, 0)).toBeNull();
    expect(safeRound(3.7)).toBe(4);
    expect(safeRound(null)).toBeNull();
    expect(safeAvg([10, 20, 30])).toBe(20);
    expect(safeAvg([])).toBeNull();
  });
});

describe("Migration Safety — dateUtils imports", () => {
  const dateUtils = require("../services/dateUtils");

  it("dateUtils module exports all expected functions", () => {
    expect(typeof dateUtils.getDayRange).toBe("function");
    expect(typeof dateUtils.startOfDay).toBe("function");
    expect(typeof dateUtils.endOfDay).toBe("function");
    expect(typeof dateUtils.startOfWeekMonday).toBe("function");
    expect(typeof dateUtils.dateKey).toBe("function");
    expect(typeof dateUtils.toLocalDateString).toBe("function");
  });
});
