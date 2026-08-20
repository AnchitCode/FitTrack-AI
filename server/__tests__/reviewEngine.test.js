const { generateLatestReview, getLastCompletedWeekBounds } = require("../services/reviewEngine");
const WeeklyReview = require("../models/WeeklyReview");
const UserFitnessProfile = require("../models/UserFitnessProfile");
const WorkoutPlan = require("../models/WorkoutPlan");
const WorkoutPlanWeek = require("../models/WorkoutPlanWeek");
const NutritionTarget = require("../models/NutritionTarget");
const FoodLog = require("../models/FoodLog");
const WeightLog = require("../models/WeightLog");
const VisionSession = require("../models/VisionSession");
const { dateKey } = require("../services/dateUtils");
const ActivityLog = require("../models/ActivityLog");
const GoalTarget = require("../models/GoalTarget");

jest.mock("../models/WeeklyReview", () => {
  const mockFindOne = jest.fn();
  const mockFind = jest.fn();
  const mockCountDocuments = jest.fn();

  function WeeklyReviewMock(data) {
    Object.assign(this, data);
    this.save = WeeklyReviewMock.prototype.save || jest.fn().mockResolvedValue(true);
  }

  WeeklyReviewMock.findOne = mockFindOne;
  WeeklyReviewMock.find = mockFind;
  WeeklyReviewMock.countDocuments = mockCountDocuments;

  return WeeklyReviewMock;
});
jest.mock("../models/UserFitnessProfile");
jest.mock("../models/WorkoutPlan");
jest.mock("../models/WorkoutPlanWeek");
jest.mock("../models/NutritionTarget");
jest.mock("../models/FoodLog");
jest.mock("../models/WeightLog");
jest.mock("../models/VisionSession");
jest.mock("../models/ActivityLog");
jest.mock("../models/GoalTarget");

beforeEach(() => {
  jest.clearAllMocks();
  WeeklyReview.findOne.mockReset();
  WeeklyReview.find.mockReset();
  WeeklyReview.prototype.save = undefined;

  UserFitnessProfile.findOne.mockResolvedValue({ userId: "u1", timezone: "UTC", goal: "fat_loss" });
  WorkoutPlan.findOne.mockResolvedValue({ _id: "p1", userId: "u1", version: 1 });

  WeeklyReview.findOne.mockResolvedValue(null);
  WeeklyReview.find.mockReturnValue({
    sort: () => ({ limit: jest.fn().mockResolvedValue([]) })
  });

  WorkoutPlanWeek.findOne.mockResolvedValue(null);
  WorkoutPlanWeek.find.mockReturnValue({
    sort: jest.fn().mockResolvedValue([
      {
        weekStartDate: "2026-07-13",
        scheduledDays: [
          { scheduledDateLocal: "2026-07-13" },
          { scheduledDateLocal: "2026-07-15" },
          { scheduledDateLocal: "2026-07-17" },
        ],
      },
    ])
  });
  NutritionTarget.find.mockReturnValue({
    sort: jest.fn().mockResolvedValue([])
  });
  FoodLog.find.mockResolvedValue([]);
  WeightLog.find.mockResolvedValue([]);
  VisionSession.find.mockResolvedValue([]);
  ActivityLog.find.mockResolvedValue([]);
  GoalTarget.findOne.mockResolvedValue(null);
});

afterEach(() => {
  jest.useRealTimers();
});

describe("reviewEngine", () => {
  describe("getLastCompletedWeekBounds", () => {
    it("Current-week exclusion", () => {
      // Wednesday July 22, 2026. Current week is July 20-26.
      // Last completed week must be July 13-19.
      jest.useFakeTimers().setSystemTime(new Date("2026-07-22T12:00:00Z"));
      const bounds = getLastCompletedWeekBounds("UTC");
      expect(bounds.weekStart).toBe("2026-07-13");
      expect(bounds.weekEnd).toBe("2026-07-19");
    });
  });

  describe("generateLatestReview", () => {

    it("Idempotent repeated generation", async () => {
      WeeklyReview.findOne.mockResolvedValue({ _id: "existingId" });
      const r1 = await generateLatestReview("u1");
      expect(r1.success).toBe(true);
      expect(r1.review._id).toBe("existingId");

      const r2 = await generateLatestReview("u1");
      expect(r2.review._id).toBe("existingId");
    });

    it("Concurrent duplicate-key recovery", async () => {
      WeeklyReview.prototype.save = jest.fn().mockRejectedValue({ code: 11000 });
      WeeklyReview.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ _id: "concurrentRev" });

      const result = await generateLatestReview("u1");
      expect(result.success).toBe(true);
      expect(result.review._id).toBe("concurrentRev");
    });

    it("Cross-user isolation", async () => {
      jest.useFakeTimers().setSystemTime(new Date("2026-07-22T12:00:00Z")); // July 13-19
      await generateLatestReview("u1");

      expect(WeeklyReview.findOne).toHaveBeenCalledWith(
        expect.objectContaining({ userId: "u1" })
      );
      expect(WorkoutPlan.findOne).toHaveBeenCalledWith(
        expect.objectContaining({ userId: "u1" })
      );
    });

    it("Midweek nutrition-target changes", async () => {
      jest.useFakeTimers().setSystemTime(new Date("2026-07-22T12:00:00Z")); // July 13-19

      NutritionTarget.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue([
          { targetCalories: 2000, proteinG: 150, activatedAt: "2026-07-01T00:00:00Z", deactivatedAt: "2026-07-16T00:00:00Z" },
          { targetCalories: 1800, proteinG: 140, activatedAt: "2026-07-16T00:00:00Z", deactivatedAt: null }
        ])
      });

      FoodLog.find.mockResolvedValue([
        { date: "2026-07-14T12:00:00Z", macros: { calories: 2000, proteinG: 150 } }, // Meets 2000
        { date: "2026-07-17T12:00:00Z", macros: { calories: 1800, proteinG: 100 } }  // Meets 1800 cal, fails 140 pro
      ]);

      const result = await generateLatestReview("u1");
      const n = result.review.nutrition;
      expect(n.loggedDays).toBe(2);
      expect(n.daysWithinTargetRange).toBe(2);
      expect(n.daysReachingProteinTarget).toBe(1);
    });

    it("Nutrition recommendation minimum logged days", async () => {
      jest.useFakeTimers().setSystemTime(new Date("2026-07-22T12:00:00Z"));
      NutritionTarget.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue([{ targetCalories: 2000, proteinG: 150, activatedAt: "2026-07-01T00:00:00Z" }])
      });
      FoodLog.find.mockResolvedValue([
        { date: "2026-07-14T12:00:00Z", macros: { calories: 2000, proteinG: 150 } },
        { date: "2026-07-15T12:00:00Z", macros: { calories: 2000, proteinG: 150 } },
        { date: "2026-07-16T12:00:00Z", macros: { calories: 2000, proteinG: 150 } }
      ]); // Only 3 days

      const result = await generateLatestReview("u1");
      expect(result.review.nutrition.dataAvailable).toBe(true);
      expect(result.review.nutrition.sufficientForRecommendation).toBe(false); // Needs 4
    });

    it("Missing applicable target", async () => {
      jest.useFakeTimers().setSystemTime(new Date("2026-07-22T12:00:00Z"));
      // Target starts in the FUTURE
      NutritionTarget.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue([{ targetCalories: 2000, proteinG: 150, activatedAt: "2026-08-01T00:00:00Z" }])
      });
      FoodLog.find.mockResolvedValue([
        { date: "2026-07-14T12:00:00Z", macros: { calories: 2000, proteinG: 150 } }
      ]);

      const result = await generateLatestReview("u1");
      const n = result.review.nutrition;
      expect(n.daysWithinTargetRange).toBe(0); // No applicable target found for the day
      expect(n.daysReachingProteinTarget).toBe(0);
    });

    it("Workout adherence denominator", async () => {
      WorkoutPlanWeek.findOne.mockResolvedValue({
        scheduledDays: [
          { status: "completed" },
          { status: "partial" },
          { status: "skipped" }, // Normal skip -> counts
          { status: "rest" },    // Rest -> ignored
          { status: "rescheduled" }, // Rescheduled -> ignored
          { status: "cancelled" }    // Cancelled -> ignored
        ]
      });
      const result = await generateLatestReview("u1");
      const w = result.review.workouts;
      // Denominator: completed(1) + partial(1) + skipped(1) = 3
      expect(w.eligibleDays).toBe(3);
      expect(w.completedDays).toBe(1);
      expect(w.strictAdherencePct).toBe(33); // 1/3
    });

    it("Nutrition recommendation without a workout plan", async () => {
      jest.useFakeTimers().setSystemTime(new Date("2026-07-22T12:00:00Z"));
      // Workout is missing, Nutrition has >= 4 days
      WorkoutPlanWeek.findOne.mockResolvedValue(null);
      NutritionTarget.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue([{ targetCalories: 2000, proteinG: 150, activatedAt: "2026-07-01T00:00:00Z" }])
      });
      FoodLog.find.mockResolvedValue([
        { date: "2026-07-13T12:00:00Z", macros: { calories: 3000, proteinG: 50 } },
        { date: "2026-07-14T12:00:00Z", macros: { calories: 3000, proteinG: 50 } },
        { date: "2026-07-15T12:00:00Z", macros: { calories: 3000, proteinG: 50 } },
        { date: "2026-07-16T12:00:00Z", macros: { calories: 3000, proteinG: 50 } }
      ]);
      const result = await generateLatestReview("u1");
      expect(result.review.workouts.dataAvailable).toBe(false);
      expect(result.review.nutrition.sufficientForRecommendation).toBe(true);
      // It should still recommend something! Not insufficient_data
      expect(result.review.recommendation.type).not.toBe("insufficient_data");
    });

    it("Weight minimum logs in both weeks", async () => {
      jest.useFakeTimers().setSystemTime(new Date("2026-07-22T12:00:00Z"));
      WeightLog.find.mockImplementation(({ date }) => {
        const startStr = date.$gte.toISOString().slice(0, 10);
        if (startStr === "2026-07-13") return Promise.resolve([{ weight: 70 }, { weight: 70 }]); // 2 logs
        if (startStr === "2026-07-06") return Promise.resolve([{ weight: 70 }]); // 1 log (needs 2)
        return Promise.resolve([]);
      });

      const result = await generateLatestReview("u1");
      const w = result.review.weight;
      expect(w.sufficientForRecommendation).toBe(false); // Trend disabled
      expect(w.trend).toBe("insufficient_data");
    });

    it("Vision ranking threshold", async () => {
      jest.useFakeTimers().setSystemTime(new Date("2026-07-22T12:00:00Z"));
      // 1 session, 40 reps -> missing session minimum (needs 2)
      VisionSession.find.mockResolvedValue([
        { exerciseType: "squat", totalReps: 40, formAccuracy: 60 }
      ]);
      const result = await generateLatestReview("u1");
      expect(result.review.vision.sufficientForRecommendation).toBe(false);
    });

    it("Multiweek focus_form", async () => {
      jest.useFakeTimers().setSystemTime(new Date("2026-07-22T12:00:00Z"));
      VisionSession.find.mockResolvedValue([
        { exerciseType: "squat", totalReps: 20, formAccuracy: 60 },
        { exerciseType: "squat", totalReps: 20, formAccuracy: 60 }
      ]); // 2 sessions, 40 reps, 60% avg
      WeeklyReview.find.mockReturnValue({
        sort: () => ({ limit: jest.fn().mockResolvedValue([{ vision: { needsAttentionExercise: "squat", avgFormAccuracy: 60 } }]) })
      });
      const result = await generateLatestReview("u1");
      expect(result.review.recommendation.type).toBe("focus_form");
    });

    it("Recommendation-priority collisions", async () => {
      // Setup worst-case for everything:
      // Workouts: <50% (reduce_workout_days) [Priority 2]
      // Nutrition: <40% consistency (improve_nutrition) [Priority 4]
      // Weight: opposite trend (recalc) [Priority 5]
      // Because reduce_workout_days is highest, it should win.

      WorkoutPlanWeek.findOne.mockResolvedValue({ scheduledDays: [{ status: "skipped" }, { status: "skipped" }] }); // Adherence 0%

      NutritionTarget.find.mockReturnValue({ sort: jest.fn().mockResolvedValue([{ targetCalories: 2000, proteinG: 150, activatedAt: "2026-01-01T00:00:00Z" }]) });
      FoodLog.find.mockResolvedValue([
        { date: "2026-07-13T12:00:00Z", macros: { calories: 3000, proteinG: 10 } },
        { date: "2026-07-14T12:00:00Z", macros: { calories: 3000, proteinG: 10 } },
        { date: "2026-07-15T12:00:00Z", macros: { calories: 3000, proteinG: 10 } },
        { date: "2026-07-16T12:00:00Z", macros: { calories: 3000, proteinG: 10 } }
      ]); // Adherence 0%

      const result = await generateLatestReview("u1");
      expect(result.review.recommendation.type).toBe("reduce_workout_days"); // Highest priority rule
    });

    it("Historical immutability after source edits", async () => {
      // Just tests that if it exists, it ignores source data completely
      WeeklyReview.findOne.mockResolvedValue({ _id: "historical", workouts: { eligibleDays: 10 } });
      WorkoutPlanWeek.findOne.mockResolvedValue({ scheduledDays: [] }); // 0 days
      WorkoutPlanWeek.find.mockReturnValue({
        sort: jest.fn().mockResolvedValue([
          { weekStartDate: "2026-07-13", scheduledDays: [{ scheduledDateLocal: "2026-07-13" }] },
        ])
      });

      const result = await generateLatestReview("u1");
      // Result returns historical data (eligibleDays: 10) instead of recalculating 0
      expect(result.review.workouts.eligibleDays).toBe(10);
    });

  });
});
