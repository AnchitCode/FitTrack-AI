/**
 * coachEndpoint.test.js — Phase 3E
 *
 * Comprehensive tests for GET /api/coach/today.
 * Covers all required scenarios from the review checklist.
 */

const {
  getSetupStatus,
  getNutritionData,
  getWeekAdherence,
  getStats,
  generateInsight,
} = require("../controllers/coachController");

// ── Mocks ──

// We mock mongoose models by replacing the module cache
// For unit tests, we mock at the function level

jest.mock("../models/UserFitnessProfile", () => ({
  findOne: jest.fn(),
}));
jest.mock("../models/NutritionTarget", () => ({
  findOne: jest.fn(),
}));
jest.mock("../models/WorkoutPlan", () => ({
  findOne: jest.fn(),
}));
jest.mock("../models/WorkoutPlanWeek", () => ({
  findOne: jest.fn(),
  countDocuments: jest.fn(),
  create: jest.fn(),
}));
jest.mock("../models/FoodLog", () => ({
  find: jest.fn(),
}));
jest.mock("../models/WeightLog", () => ({
  findOne: jest.fn().mockReturnValue({ sort: jest.fn().mockResolvedValue(null) }),
  find: jest.fn().mockReturnValue({ sort: jest.fn().mockReturnValue({ limit: jest.fn().mockResolvedValue([]) }) }),
}));
jest.mock("../models/ActivityLog", () => ({
  find: jest.fn().mockReturnValue({
    sort: jest.fn().mockReturnValue({ limit: jest.fn().mockResolvedValue([]) }),
  }),
}));
jest.mock("../models/VisionSession", () => ({
  find: jest.fn().mockResolvedValue([]),
}));

const UserFitnessProfile = require("../models/UserFitnessProfile");
const NutritionTarget = require("../models/NutritionTarget");
const WorkoutPlan = require("../models/WorkoutPlan");
const WorkoutPlanWeek = require("../models/WorkoutPlanWeek");
const FoodLog = require("../models/FoodLog");
const WeightLog = require("../models/WeightLog");
const ActivityLog = require("../models/ActivityLog");
const VisionSession = require("../models/VisionSession");

// Helper: reset all mocks
beforeEach(() => {
  jest.clearAllMocks();
  ActivityLog.find.mockImplementation(() => {
    const query = {
      then: (resolve) => resolve([]),
      sort: jest.fn().mockReturnValue({
        limit: jest.fn().mockResolvedValue([]),
      }),
    };
    return query;
  });
  WeightLog.findOne.mockReturnValue({ sort: jest.fn().mockResolvedValue(null) });
  WeightLog.find.mockReturnValue({ sort: jest.fn().mockReturnValue({ limit: jest.fn().mockResolvedValue([]) }) });
  VisionSession.find.mockResolvedValue([]);
});

describe("coachController", () => {

  // ── Setup Status ──
  describe("getSetupStatus", () => {
    it("no profile → not set up, next action is onboarding", async () => {
      UserFitnessProfile.findOne.mockResolvedValue(null);
      const result = await getSetupStatus("user1");
      expect(result.fullySetUp).toBe(false);
      expect(result.onboardingDone).toBe(false);
      expect(result.nextAction.type).toBe("onboarding_setup");
      expect(result.nextAction.action).toBe("complete_onboarding");
    });

    it("incomplete onboarding → next action is onboarding", async () => {
      UserFitnessProfile.findOne.mockResolvedValue({
        onboarding: { status: "in_progress" },
        planSetup: { nutritionTargetReady: false, workoutPlanReady: false },
      });
      const result = await getSetupStatus("user1");
      expect(result.onboardingDone).toBe(false);
      expect(result.nextAction.type).toBe("onboarding_setup");
    });

    it("onboarding done, no nutrition → next action is nutrition_setup", async () => {
      UserFitnessProfile.findOne.mockResolvedValue({
        onboarding: { status: "completed" },
        planSetup: { nutritionTargetReady: false, workoutPlanReady: false },
      });
      const result = await getSetupStatus("user1");
      expect(result.onboardingDone).toBe(true);
      expect(result.nutritionReady).toBe(false);
      expect(result.nextAction.type).toBe("nutrition_setup");
      expect(result.nextAction.action).toBe("generate_nutrition_target");
    });

    it("nutrition ready, no plan → next action is plan_setup", async () => {
      UserFitnessProfile.findOne.mockResolvedValue({
        onboarding: { status: "completed" },
        planSetup: { nutritionTargetReady: true, workoutPlanReady: false },
      });
      const result = await getSetupStatus("user1");
      expect(result.nutritionReady).toBe(true);
      expect(result.workoutReady).toBe(false);
      expect(result.nextAction.type).toBe("plan_setup");
      expect(result.nextAction.action).toBe("generate_workout_plan");
    });

    it("fully configured → no next action", async () => {
      UserFitnessProfile.findOne.mockResolvedValue({
        onboarding: { status: "completed" },
        planSetup: { nutritionTargetReady: true, workoutPlanReady: true },
      });
      const result = await getSetupStatus("user1");
      expect(result.fullySetUp).toBe(true);
      expect(result.nextAction).toBeNull();
    });

    it("returns semantic types, not UI styling", async () => {
      UserFitnessProfile.findOne.mockResolvedValue({
        onboarding: { status: "completed" },
        planSetup: { nutritionTargetReady: false, workoutPlanReady: false },
      });
      const result = await getSetupStatus("user1");
      const action = result.nextAction;
      // Must NOT have icon, color, link, or label
      expect(action).not.toHaveProperty("icon");
      expect(action).not.toHaveProperty("color");
      expect(action).not.toHaveProperty("link");
      expect(action).not.toHaveProperty("label");
      // Must have semantic type + action
      expect(action).toHaveProperty("type");
      expect(action).toHaveProperty("action");
    });

    it("checklist contains exactly 3 items", async () => {
      UserFitnessProfile.findOne.mockResolvedValue(null);
      const result = await getSetupStatus("user1");
      expect(result.checklist).toHaveLength(3);
      expect(result.checklist.map(c => c.key)).toEqual(["onboarding", "nutrition", "plan"]);
    });
  });

  // ── Nutrition Data ──
  describe("getNutritionData", () => {
    it("no nutrition target → hasTarget false, macros null", async () => {
      NutritionTarget.findOne.mockResolvedValue(null);
      FoodLog.find.mockResolvedValue([]);
      const result = await getNutritionData("user1");
      expect(result.hasTarget).toBe(false);
      expect(result.macros).toBeNull();
      expect(result.target).toBeNull();
    });

    it("no food logged → consumed all zeros", async () => {
      NutritionTarget.findOne.mockResolvedValue({
        targetCalories: 2000, proteinG: 150, carbsG: 250, fatG: 60, goal: "lose_weight",
      });
      FoodLog.find.mockResolvedValue([]);
      const result = await getNutritionData("user1");
      expect(result.consumed).toEqual({ calories: 0, protein: 0, carbs: 0, fat: 0 });
      expect(result.hasTarget).toBe(true);
    });

    it("returns macros without UI color property", async () => {
      NutritionTarget.findOne.mockResolvedValue({
        targetCalories: 2000, proteinG: 150, carbsG: 250, fatG: 60, goal: "lose_weight",
      });
      FoodLog.find.mockResolvedValue([]);
      const result = await getNutritionData("user1");
      for (const m of result.macros) {
        expect(m).not.toHaveProperty("color");
        expect(m).toHaveProperty("key");
        expect(m).toHaveProperty("label");
        expect(m).toHaveProperty("consumed");
        expect(m).toHaveProperty("target");
        expect(m).toHaveProperty("unit");
      }
    });

    it("sums food logs correctly", async () => {
      NutritionTarget.findOne.mockResolvedValue({
        targetCalories: 2000, proteinG: 150, carbsG: 250, fatG: 60, goal: "lose_weight",
      });
      FoodLog.find.mockResolvedValue([
        { calories: 500, macros: { protein: 30, carbs: 50, fat: 15 } },
        { calories: 300, macros: { protein: 20, carbs: 40, fat: 10 } },
      ]);
      const result = await getNutritionData("user1");
      expect(result.consumed.calories).toBe(800);
      expect(result.consumed.protein).toBe(50);
      expect(result.consumed.carbs).toBe(90);
      expect(result.consumed.fat).toBe(25);
    });

    it("exercise calories NOT added to eating allowance", async () => {
      NutritionTarget.findOne.mockResolvedValue({
        targetCalories: 2000, proteinG: 150, carbsG: 250, fatG: 60, goal: "lose_weight",
      });
      FoodLog.find.mockResolvedValue([]);
      const result = await getNutritionData("user1");
      // Target should be the raw nutrition target, not adjusted by burned calories
      expect(result.target.calories).toBe(2000);
      // No "adjusted" or "remaining after exercise" field
      expect(result).not.toHaveProperty("adjustedTarget");
      expect(result).not.toHaveProperty("calorieBalance");
    });

    it("handles food logs with missing macros gracefully (no NaN)", async () => {
      NutritionTarget.findOne.mockResolvedValue({
        targetCalories: 2000, proteinG: 150, carbsG: 250, fatG: 60, goal: "lose_weight",
      });
      FoodLog.find.mockResolvedValue([
        { calories: 200, macros: null },
        { calories: null, macros: { protein: 10 } },
      ]);
      const result = await getNutritionData("user1");
      expect(Number.isFinite(result.consumed.calories)).toBe(true);
      expect(Number.isFinite(result.consumed.protein)).toBe(true);
      expect(Number.isFinite(result.consumed.carbs)).toBe(true);
      expect(Number.isFinite(result.consumed.fat)).toBe(true);
    });
  });

  // ── Week Adherence ──
  describe("getWeekAdherence", () => {
    it("no active plan → all zeros", async () => {
      WorkoutPlan.findOne.mockResolvedValue(null);
      const result = await getWeekAdherence("user1");
      expect(result).toEqual({ planned: 0, completed: 0, skipped: 0, pending: 0, pct: 0 });
    });

    it("counts only 'completed' status as completed", async () => {
      WorkoutPlan.findOne.mockResolvedValue({ _id: "plan1" });
      WorkoutPlanWeek.findOne.mockResolvedValue({
        scheduledDays: [
          { status: "completed" },
          { status: "scheduled" },
          { status: "skipped" },
        ],
      });
      const result = await getWeekAdherence("user1");
      expect(result.planned).toBe(3);
      expect(result.completed).toBe(1);
      expect(result.skipped).toBe(1);
      expect(result.pending).toBe(1);
      expect(result.pct).toBe(33);
    });

    it("does NOT use ActivityLog for adherence", async () => {
      WorkoutPlan.findOne.mockResolvedValue({ _id: "plan1" });
      WorkoutPlanWeek.findOne.mockResolvedValue({
        scheduledDays: [{ status: "scheduled" }, { status: "scheduled" }],
      });
      const result = await getWeekAdherence("user1");
      // Even if ActivityLog has entries, adherence should be 0 because
      // no scheduled day has status "completed"
      expect(result.completed).toBe(0);
      expect(ActivityLog.find).not.toHaveBeenCalled();
    });

    it("partial workout NOT counted as completed", async () => {
      WorkoutPlan.findOne.mockResolvedValue({ _id: "plan1" });
      WorkoutPlanWeek.findOne.mockResolvedValue({
        scheduledDays: [
          { status: "partial", completedExerciseIds: ["ex1"] }, // 1 of 3 exercises
          { status: "completed", completedExerciseIds: ["ex1", "ex2", "ex3"] },
        ],
      });
      const result = await getWeekAdherence("user1");
      expect(result.planned).toBe(2);
      expect(result.completed).toBe(1); // partial is NOT completed
      expect(result.pct).toBe(50);
    });

    it("tracks skipped and missed days separately without incrementing completed", async () => {
      WorkoutPlan.findOne.mockResolvedValue({ _id: "plan1" });
      WorkoutPlanWeek.findOne.mockResolvedValue({
        scheduledDays: [
          { status: "skipped" },
          { status: "missed" },
          { status: "scheduled" },
        ],
      });
      const result = await getWeekAdherence("user1");
      expect(result.planned).toBe(3);
      expect(result.completed).toBe(0);
      expect(result.skipped).toBe(2);
      expect(result.pending).toBe(1);
      expect(result.pct).toBe(0);
    });
  });

  // ── Stats ──
  describe("getStats", () => {
    it("missing weight → currentWeight null", async () => {
      WeightLog.findOne.mockReturnValue({ sort: jest.fn().mockResolvedValue(null) });
      WeightLog.find.mockReturnValue({ sort: jest.fn().mockReturnValue({ limit: jest.fn().mockResolvedValue([]) }) });

      const result = await getStats("user1");
      expect(result.currentWeight).toBeNull();
      expect(result.weightTrend).toBeNull();
    });

    it("no NaN or Infinity in any field", async () => {
      WeightLog.findOne.mockReturnValue({ sort: jest.fn().mockResolvedValue(null) });
      WeightLog.find.mockReturnValue({ sort: jest.fn().mockReturnValue({ limit: jest.fn().mockResolvedValue([]) }) });

      const result = await getStats("user1");
      const values = [
        result.caloriesBurnedToday,
        result.weekSessions,
        result.weekDistinctDays,
        result.streak,
        result.aiWorkoutsThisWeek,
        result.avgFormAccuracy,
      ];
      for (const v of values) {
        expect(Number.isFinite(v)).toBe(true);
      }
    });
  });

  // ── Insight Generation ──
  describe("generateInsight", () => {
    const fullySetup = { onboardingDone: true, nutritionReady: true, workoutReady: true };
    const noNutrition = { hasTarget: false, consumed: { calories: 0 }, target: null };
    const zeroStats = { streak: 0, caloriesBurnedToday: 0 };
    const zeroAdherence = { planned: 0, completed: 0, pct: 0 };

    it("onboarding incomplete → info type", () => {
      const result = generateInsight(
        { onboardingDone: false, nutritionReady: false, workoutReady: false },
        noNutrition, zeroStats, zeroAdherence
      );
      expect(result.type).toBe("info");
      expect(result.title).toBe("Get Started");
    });

    it("no nutrition target → tip type", () => {
      const result = generateInsight(
        { onboardingDone: true, nutritionReady: false, workoutReady: false },
        noNutrition, zeroStats, zeroAdherence
      );
      expect(result.type).toBe("tip");
      expect(result.title).toContain("Nutrition");
    });

    it("no workout plan → tip type", () => {
      const result = generateInsight(
        { onboardingDone: true, nutritionReady: true, workoutReady: false },
        noNutrition, zeroStats, zeroAdherence
      );
      expect(result.type).toBe("tip");
      expect(result.title).toContain("Workout");
    });

    it("over 120% calorie target → warning", () => {
      const result = generateInsight(
        fullySetup,
        { hasTarget: true, consumed: { calories: 2500 }, target: { calories: 2000 } },
        zeroStats, zeroAdherence
      );
      expect(result.type).toBe("warning");
    });

    it("80-100% calorie target → success", () => {
      const result = generateInsight(
        fullySetup,
        { hasTarget: true, consumed: { calories: 1800 }, target: { calories: 2000 } },
        zeroStats, zeroAdherence
      );
      expect(result.type).toBe("success");
      expect(result.title).toBe("On Track");
    });

    it("7+ day streak → success with streak count", () => {
      const result = generateInsight(
        fullySetup, noNutrition, { streak: 10 }, zeroAdherence
      );
      expect(result.type).toBe("success");
      expect(result.title).toContain("10");
    });

    it("always returns type, title, message", () => {
      const cases = [
        [{ onboardingDone: false }, noNutrition, zeroStats, zeroAdherence],
        [fullySetup, noNutrition, zeroStats, zeroAdherence],
        [fullySetup, noNutrition, { streak: 5 }, zeroAdherence],
      ];
      for (const args of cases) {
        const result = generateInsight(...args);
        expect(result).toHaveProperty("type");
        expect(result).toHaveProperty("title");
        expect(result).toHaveProperty("message");
        expect(typeof result.type).toBe("string");
        expect(typeof result.title).toBe("string");
        expect(typeof result.message).toBe("string");
      }
    });
  });
});
