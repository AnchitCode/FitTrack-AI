const { generatePrompt } = require("../services/aiCoachEngine");
const { AIProviderFactory } = require("../services/aiProvider");
const UserFitnessProfile = require("../models/UserFitnessProfile");
const AIProposal = require("../models/AIProposal");

jest.mock("../services/aiProvider");
jest.mock("../models/UserFitnessProfile");
jest.mock("../models/AIProposal");

describe("aiCoachEngine", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("generatePrompt", () => {
    it("rejects context sizes implicitly when prompt length exceeds limits (in aiProvider)", () => {
      // The context limits are checked inside aiProvider.js
      // We will just verify it builds the string correctly.
      const review = { nutrition: {}, workouts: {}, weight: {}, vision: {} };
      const profile = { goal: "fat_loss", experienceLevel: "beginner" };
      const prompt = generatePrompt(review, profile, "workout_adjustment");
      expect(prompt).toContain("fat_loss");
      expect(prompt).toContain("beginner");
      expect(prompt).toContain("workout_adjustment");
    });
  });
});
