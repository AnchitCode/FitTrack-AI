/**
 * planContribution.test.js — Phase 3F (Corrected)
 *
 * Unit & Integration tests for PlanContribution model, PlanProgress upsert,
 * global source deduplication, 100% target rule (sets AND reps),
 * and strict server-side status derivation.
 */

const mongoose = require("mongoose");
const { recordContribution, recomputeDayProgress } = require("../services/planContributionService");

// Mocks
jest.mock("../models/PlanContribution", () => ({
  create: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn(),
}));

jest.mock("../models/PlanProgress", () => ({
  findOneAndUpdate: jest.fn(),
}));

jest.mock("../models/WorkoutPlan", () => ({
  findOne: jest.fn(),
}));

jest.mock("../models/WorkoutPlanWeek", () => ({
  findOne: jest.fn(),
}));

const PlanContribution = require("../models/PlanContribution");
const PlanProgress = require("../models/PlanProgress");
const WorkoutPlan = require("../models/WorkoutPlan");
const WorkoutPlanWeek = require("../models/WorkoutPlanWeek");

beforeEach(() => {
  jest.clearAllMocks();
});

describe("planContributionService", () => {
  describe("recordContribution", () => {
    it("creates a vision_verified contribution record", async () => {
      PlanContribution.findOne.mockResolvedValue(null);
      PlanContribution.create.mockImplementation((data) => Promise.resolve({ _id: "c1", ...data }));

      const result = await recordContribution({
        userId: "u1",
        planId: "p1",
        planDayId: "d1",
        scheduledDateLocal: "2026-07-23",
        plannedExerciseId: "ex1_id",
        exerciseId: "squat_bodyweight",
        sourceType: "vision_verified",
        sourceId: "vs1",
        sessionRequestId: "req-123",
        completedReps: 12,
        completedSets: 3,
        formAccuracy: 95,
      });

      expect(result.created).toBe(true);
      expect(result.contribution.sourceType).toBe("vision_verified");
      expect(result.contribution.completedReps).toBe(12);
      expect(result.contribution.completedSets).toBe(3);
    });

    it("sessionRequestId idempotency: returns existing contribution on duplicate req", async () => {
      const existing = { _id: "c1", sessionRequestId: "req-dup", completedReps: 10 };
      PlanContribution.findOne.mockResolvedValue(existing);

      const result = await recordContribution({
        userId: "u1",
        planId: "p1",
        planDayId: "d1",
        scheduledDateLocal: "2026-07-23",
        plannedExerciseId: "ex1_id",
        exerciseId: "squat",
        sourceType: "vision_verified",
        sourceId: "vs1",
        sessionRequestId: "req-dup",
        completedReps: 10,
      });

      expect(result.created).toBe(false);
      expect(result.contribution).toBe(existing);
      expect(PlanContribution.create).not.toHaveBeenCalled();
    });

    it("global source deduplication: one VisionSession cannot contribute twice", async () => {
      const existingSource = { _id: "c1", sourceType: "vision_verified", sourceId: "vs1" };
      // First findOne for sessionRequestId is null, second for global dedupe is existingSource
      PlanContribution.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(existingSource);

      const result = await recordContribution({
        userId: "u1",
        planId: "p1",
        planDayId: "d1",
        scheduledDateLocal: "2026-07-23",
        plannedExerciseId: "ex1_id",
        exerciseId: "squat",
        sourceType: "vision_verified",
        sourceId: "vs1", // same sourceId
        sessionRequestId: "req-new",
        completedReps: 10,
      });

      expect(result.created).toBe(false);
      expect(result.contribution).toBe(existingSource);
      expect(PlanContribution.create).not.toHaveBeenCalled();
    });
  });

  describe("recomputeDayProgress", () => {
    it("1x30 does not complete a 3x10 target", async () => {
      const planDayId = new mongoose.Types.ObjectId();
      const mockPlan = {
        _id: "p1",
        days: [{ _id: planDayId, exercises: [{ _id: "ex1", exerciseId: "squat", sets: 3, reps: 10 }] }],
      };
      const mockWeekDay = { planDayId, scheduledDateLocal: "2026-07-23", status: "scheduled", completedExerciseIds: [] };
      const mockWeek = { scheduledDays: [mockWeekDay], save: jest.fn().mockResolvedValue(true) };

      WorkoutPlan.findOne.mockResolvedValue(mockPlan);
      WorkoutPlanWeek.findOne.mockResolvedValue(mockWeek);

      // 1 session, 1 set, 30 reps
      PlanContribution.find.mockResolvedValue([
        { plannedExerciseId: "ex1", exerciseId: "squat", completedReps: 30, completedSets: 1, sourceType: "vision_verified" },
      ]);

      const result = await recomputeDayProgress("u1", "2026-07-23");

      expect(result.status).toBe("partial");
      expect(result.exerciseProgress[0].isCompleted).toBe(false);
      expect(result.exerciseProgress[0].completedSets).toBe(1);
    });

    it("3x10 completes a 3x10 target", async () => {
      const planDayId = new mongoose.Types.ObjectId();
      const mockPlan = {
        _id: "p1",
        days: [{ _id: planDayId, exercises: [{ _id: "ex1", exerciseId: "squat", sets: 3, reps: 10 }] }],
      };
      const mockWeekDay = { planDayId, scheduledDateLocal: "2026-07-23", status: "scheduled", completedExerciseIds: [] };
      const mockWeek = { scheduledDays: [mockWeekDay], save: jest.fn().mockResolvedValue(true) };

      WorkoutPlan.findOne.mockResolvedValue(mockPlan);
      WorkoutPlanWeek.findOne.mockResolvedValue(mockWeek);

      // 1 session, 3 sets, 30 reps
      PlanContribution.find.mockResolvedValue([
        { plannedExerciseId: "ex1", exerciseId: "squat", completedReps: 30, completedSets: 3, sourceType: "vision_verified" },
      ]);

      const result = await recomputeDayProgress("u1", "2026-07-23");

      expect(result.status).toBe("completed");
      expect(result.exerciseProgress[0].isCompleted).toBe(true);
      expect(result.exerciseProgress[0].completedSets).toBe(3);
    });

    it("2x10 + 1x10 across two unique sessions completes it", async () => {
      const planDayId = new mongoose.Types.ObjectId();
      const mockPlan = {
        _id: "p1",
        days: [{ _id: planDayId, exercises: [{ _id: "ex1", exerciseId: "squat", sets: 3, reps: 10 }] }],
      };
      const mockWeekDay = { planDayId, scheduledDateLocal: "2026-07-23", status: "scheduled", completedExerciseIds: [] };
      const mockWeek = { scheduledDays: [mockWeekDay], save: jest.fn().mockResolvedValue(true) };

      WorkoutPlan.findOne.mockResolvedValue(mockPlan);
      WorkoutPlanWeek.findOne.mockResolvedValue(mockWeek);

      // 2 unique sessions
      PlanContribution.find.mockResolvedValue([
        { plannedExerciseId: "ex1", exerciseId: "squat", completedReps: 20, completedSets: 2, sourceType: "vision_verified" },
        { plannedExerciseId: "ex1", exerciseId: "squat", completedReps: 10, completedSets: 1, sourceType: "vision_verified" },
      ]);

      const result = await recomputeDayProgress("u1", "2026-07-23");

      expect(result.status).toBe("completed");
      expect(result.exerciseProgress[0].isCompleted).toBe(true);
      expect(result.exerciseProgress[0].completedSets).toBe(3);
      expect(result.exerciseProgress[0].completedReps).toBe(30);
    });

    it("PlanProgress matches PlanContribution aggregates", async () => {
      const planDayId = new mongoose.Types.ObjectId();
      const mockPlan = {
        _id: "p1",
        days: [{ _id: planDayId, exercises: [{ _id: "ex1", exerciseId: "squat", sets: 3, reps: 10 }] }],
      };
      const mockWeekDay = { planDayId, scheduledDateLocal: "2026-07-23", status: "scheduled", completedExerciseIds: [] };
      const mockWeek = { scheduledDays: [mockWeekDay], save: jest.fn().mockResolvedValue(true) };

      WorkoutPlan.findOne.mockResolvedValue(mockPlan);
      WorkoutPlanWeek.findOne.mockResolvedValue(mockWeek);

      PlanContribution.find.mockResolvedValue([
        { plannedExerciseId: "ex1", exerciseId: "squat", completedReps: 15, completedSets: 1, sourceType: "vision_verified" },
      ]);

      await recomputeDayProgress("u1", "2026-07-23");

      // Verify PlanProgress upsert was called with matching aggregates
      expect(PlanProgress.findOneAndUpdate).toHaveBeenCalledWith(
        { userId: "u1", scheduledDateLocal: "2026-07-23", plannedExerciseId: "ex1" },
        {
          $set: expect.objectContaining({
            completedSets: 1,
            completedReps: 15,
            isCompleted: false,
          }),
        },
        { upsert: true, new: true }
      );
    });
  });
});
