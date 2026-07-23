/**
 * fitnessProfile.test.js — Phase 3B
 *
 * Tests for the fitness profile controller using mocked Mongoose model.
 */

// Mock the UserFitnessProfile model
const mockProfile = {
  findOne: jest.fn(),
  create: jest.fn(),
};

jest.mock("../models/UserFitnessProfile", () => mockProfile);

const {
  getProfile,
  updateProfile,
  completeOnboarding,
} = require("../controllers/fitnessProfileController");

// Helper to create mock req/res
function mockReqRes(body = {}) {
  const req = {
    body,
    user: { id: "user123" },
  };
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  return { req, res };
}

// Helper: fake profile doc with .save()
function fakeProfile(overrides = {}) {
  const doc = {
    userId: "user123",
    fitnessGoal: null,
    dateOfBirth: null,
    gender: null,
    heightCm: null,
    baselineWeightKg: null,
    targetWeightKg: null,
    activityLevel: null,
    availableWorkoutDays: [],
    healthConditions: [],
    healthNotes: "",
    onboarding: { status: "not_started", currentStep: null, completedAt: null },
    planSetup: { nutritionTargetReady: false, workoutPlanReady: false },
    save: jest.fn().mockResolvedValue(undefined),
    // Virtual getters
    get age() {
      if (!this.dateOfBirth) return null;
      const today = new Date();
      const birth = new Date(this.dateOfBirth);
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
      return age;
    },
    get isAdult() {
      return this.age !== null && this.age >= 18;
    },
    ...overrides,
  };
  return doc;
}

describe("Fitness Profile Controller", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── GET /api/fitness-profile ──
  describe("getProfile", () => {
    it("returns existing profile", async () => {
      const existing = fakeProfile({ fitnessGoal: "lose_weight" });
      mockProfile.findOne.mockResolvedValue(existing);

      const { req, res } = mockReqRes();
      await getProfile(req, res);

      expect(mockProfile.findOne).toHaveBeenCalledWith({ userId: "user123" });
      expect(res.json).toHaveBeenCalledWith({ profile: existing });
    });

    it("creates a new profile if none exists", async () => {
      mockProfile.findOne.mockResolvedValue(null);
      const created = fakeProfile();
      mockProfile.create.mockResolvedValue(created);

      const { req, res } = mockReqRes();
      await getProfile(req, res);

      expect(mockProfile.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "user123",
          onboarding: { status: "not_started", currentStep: null },
        })
      );
      expect(res.json).toHaveBeenCalledWith({ profile: created });
    });
  });

  // ── PATCH /api/fitness-profile ──
  describe("updateProfile", () => {
    it("updates patchable fields", async () => {
      const existing = fakeProfile();
      mockProfile.findOne.mockResolvedValue(existing);

      const { req, res } = mockReqRes({
        fitnessGoal: "build_muscle",
        currentStep: "goal",
      });
      await updateProfile(req, res);

      expect(existing.fitnessGoal).toBe("build_muscle");
      expect(existing.onboarding.status).toBe("in_progress");
      expect(existing.onboarding.currentStep).toBe("goal");
      expect(existing.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({ profile: existing });
    });

    it("creates profile if not found then patches", async () => {
      mockProfile.findOne.mockResolvedValue(null);
      const created = fakeProfile();
      mockProfile.create.mockResolvedValue(created);

      const { req, res } = mockReqRes({ fitnessGoal: "lose_weight" });
      await updateProfile(req, res);

      expect(mockProfile.create).toHaveBeenCalled();
      expect(created.fitnessGoal).toBe("lose_weight");
      expect(created.save).toHaveBeenCalled();
    });

    it("validates availableWorkoutDays is an array", async () => {
      const existing = fakeProfile();
      mockProfile.findOne.mockResolvedValue(existing);

      const { req, res } = mockReqRes({ availableWorkoutDays: "monday" });
      await updateProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: "availableWorkoutDays must be an array." })
      );
    });

    it("validates invalid workout days", async () => {
      const existing = fakeProfile();
      mockProfile.findOne.mockResolvedValue(existing);

      const { req, res } = mockReqRes({
        availableWorkoutDays: ["monday", "funday"],
      });
      await updateProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: expect.stringContaining("funday") })
      );
    });

    it("validates dateOfBirth format", async () => {
      const existing = fakeProfile();
      mockProfile.findOne.mockResolvedValue(existing);

      const { req, res } = mockReqRes({ dateOfBirth: "not-a-date" });
      await updateProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: "Invalid date of birth." })
      );
    });

    it("does not set non-patchable fields", async () => {
      const existing = fakeProfile();
      mockProfile.findOne.mockResolvedValue(existing);

      const { req, res } = mockReqRes({
        userId: "hacker-id",
        planSetup: { nutritionTargetReady: true },
      });
      await updateProfile(req, res);

      // userId should NOT be overwritten
      expect(existing.userId).toBe("user123");
    });

    it("does not change status if already in_progress", async () => {
      const existing = fakeProfile({
        onboarding: { status: "in_progress", currentStep: "goal", completedAt: null },
      });
      mockProfile.findOne.mockResolvedValue(existing);

      const { req, res } = mockReqRes({ fitnessGoal: "lose_weight" });
      await updateProfile(req, res);

      expect(existing.onboarding.status).toBe("in_progress");
    });
  });

  // ── POST /api/fitness-profile/complete ──
  describe("completeOnboarding", () => {
    it("returns 404 if no profile exists", async () => {
      mockProfile.findOne.mockResolvedValue(null);

      const { req, res } = mockReqRes();
      await completeOnboarding(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it("returns success if already completed", async () => {
      const existing = fakeProfile({
        onboarding: { status: "completed", currentStep: null, completedAt: new Date() },
      });
      mockProfile.findOne.mockResolvedValue(existing);

      const { req, res } = mockReqRes();
      await completeOnboarding(req, res);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: "Onboarding already completed." })
      );
    });

    it("returns 400 with missing fields if profile is incomplete", async () => {
      const existing = fakeProfile({
        fitnessGoal: "lose_weight",
        // Missing: dateOfBirth, gender, heightCm, baselineWeightKg, activityLevel, availableWorkoutDays
        onboarding: { status: "in_progress", currentStep: "basic_info", completedAt: null },
      });
      mockProfile.findOne.mockResolvedValue(existing);

      const { req, res } = mockReqRes();
      await completeOnboarding(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          missingFields: expect.arrayContaining([
            "dateOfBirth",
            "gender",
            "heightCm",
            "baselineWeightKg",
            "activityLevel",
            "availableWorkoutDays",
          ]),
        })
      );
    });

    it("completes onboarding when all fields are present", async () => {
      const existing = fakeProfile({
        fitnessGoal: "lose_weight",
        dateOfBirth: new Date("1995-03-15"),
        gender: "male",
        heightCm: 178,
        baselineWeightKg: 80,
        activityLevel: "moderately_active",
        availableWorkoutDays: ["monday", "wednesday", "friday"],
        onboarding: { status: "in_progress", currentStep: "review", completedAt: null },
      });
      mockProfile.findOne.mockResolvedValue(existing);

      const { req, res } = mockReqRes();
      await completeOnboarding(req, res);

      expect(existing.onboarding.status).toBe("completed");
      expect(existing.onboarding.completedAt).toBeInstanceOf(Date);
      expect(existing.onboarding.currentStep).toBeNull();
      expect(existing.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Onboarding completed successfully.",
          isAdult: true,
        })
      );
    });

    it("flags under-18 users correctly", async () => {
      const birthDate = new Date();
      birthDate.setFullYear(birthDate.getFullYear() - 16); // 16 years old

      const existing = fakeProfile({
        fitnessGoal: "general_health",
        dateOfBirth: birthDate,
        gender: "female",
        heightCm: 165,
        baselineWeightKg: 55,
        activityLevel: "lightly_active",
        availableWorkoutDays: ["tuesday", "thursday"],
        onboarding: { status: "in_progress", currentStep: "review", completedAt: null },
      });
      mockProfile.findOne.mockResolvedValue(existing);

      const { req, res } = mockReqRes();
      await completeOnboarding(req, res);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          isAdult: false,
        })
      );
    });
  });
});
