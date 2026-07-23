const { canUseAI, getAIStatusForUser } = require("../services/aiAccessService");
const requireAIAccess = require("../middleware/aiAccessMiddleware");
const aiCoachController = require("../controllers/aiCoachController");
const reviewController = require("../controllers/reviewController");
const WeeklyReview = require("../models/WeeklyReview");

jest.mock("../models/WeeklyReview");
jest.mock("../services/aiCoachEngine");
jest.mock("../services/reviewEngine");
jest.mock("../models/AIProposal");
jest.mock("../models/AIProposalEvent");

describe("Centralized AI Access Control & Allowlist Rollout", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe("canUseAI & getAIStatusForUser Service Logic", () => {
    it("denies access when AI is disabled globally (AI_ENABLED=false)", () => {
      process.env.AI_ENABLED = "false";
      process.env.AI_ACCESS_MODE = "everyone";

      const user = { id: "u1", email: "user@example.com" };
      expect(canUseAI(user)).toBe(false);
    });

    it("denies access when access mode is disabled (AI_ACCESS_MODE=disabled)", () => {
      process.env.AI_ENABLED = "true";
      process.env.AI_ACCESS_MODE = "disabled";

      const user = { id: "u1", email: "user@example.com" };
      expect(canUseAI(user)).toBe(false);
    });

    it("permits allowlisted email (AI_ACCESS_MODE=allowlist)", () => {
      process.env.AI_ENABLED = "true";
      process.env.AI_ACCESS_MODE = "allowlist";
      process.env.AI_ALLOWED_EMAILS = "email1@example.com,email2@example.com";

      const user = { id: "u1", email: "email2@example.com" };
      expect(canUseAI(user)).toBe(true);
    });

    it("permits allowlisted user ID first when available", () => {
      process.env.AI_ENABLED = "true";
      process.env.AI_ACCESS_MODE = "allowlist";
      process.env.AI_ALLOWED_USER_IDS = "user_id_100,user_id_200";
      process.env.AI_ALLOWED_EMAILS = "other@example.com";

      // Matches ID even though email is not in AI_ALLOWED_EMAILS
      const user = { id: "user_id_100", email: "not_listed@example.com" };
      expect(canUseAI(user)).toBe(true);
    });

    it("falls back to email when user ID is not in AI_ALLOWED_USER_IDS", () => {
      process.env.AI_ENABLED = "true";
      process.env.AI_ACCESS_MODE = "allowlist";
      process.env.AI_ALLOWED_USER_IDS = "user_id_999";
      process.env.AI_ALLOWED_EMAILS = "allowed@example.com";

      const user = { id: "user_id_100", email: "allowed@example.com" };
      expect(canUseAI(user)).toBe(true);
    });

    it("returns coming_soon status for non-allowlisted user", () => {
      process.env.AI_ENABLED = "true";
      process.env.AI_ACCESS_MODE = "allowlist";
      process.env.AI_ALLOWED_EMAILS = "allowed@example.com";

      const user = { id: "u1", email: "blocked@example.com" };
      expect(canUseAI(user)).toBe(false);
      expect(getAIStatusForUser(user)).toEqual({
        enabled: false,
        access: "coming_soon",
        providerAvailable: true,
      });
    });

    it("permits all users when access mode is everyone", () => {
      process.env.AI_ENABLED = "true";
      process.env.AI_ACCESS_MODE = "everyone";

      const user = { id: "any_id", email: "any_email@domain.com" };
      expect(canUseAI(user)).toBe(true);
      expect(getAIStatusForUser(user)).toEqual({
        enabled: true,
        access: "allowed",
        providerAvailable: true,
      });
    });

    it("performs normalized email matching (case-insensitive & trimmed)", () => {
      process.env.AI_ENABLED = "true";
      process.env.AI_ACCESS_MODE = "allowlist";
      process.env.AI_ALLOWED_EMAILS = "  AllowLISTED.User@Example.COM  ";

      const user = { id: "u1", email: "  allowlisted.user@example.com " };
      expect(canUseAI(user)).toBe(true);
    });
  });

  describe("Status Endpoint & Middleware Protection", () => {
    it("returns allowlisted status response for allowlisted user", () => {
      process.env.AI_ENABLED = "true";
      process.env.AI_ACCESS_MODE = "allowlist";
      process.env.AI_ALLOWED_EMAILS = "agbuild07@gmail.com";

      const req = { user: { id: "u1", email: "agbuild07@gmail.com" } };
      const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

      aiCoachController.getAIStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        enabled: true,
        access: "allowed",
        providerAvailable: true,
      });
    });

    it("returns non-allowlisted status response for non-allowlisted user", () => {
      process.env.AI_ENABLED = "true";
      process.env.AI_ACCESS_MODE = "allowlist";
      process.env.AI_ALLOWED_EMAILS = "agbuild07@gmail.com";

      const req = { user: { id: "u2", email: "other@example.com" } };
      const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

      aiCoachController.getAIStatus(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        enabled: false,
        access: "coming_soon",
        providerAvailable: true,
      });
    });

    it("requireAIAccess middleware blocks non-allowlisted user with HTTP 403 coming_soon", () => {
      process.env.AI_ENABLED = "true";
      process.env.AI_ACCESS_MODE = "allowlist";
      process.env.AI_ALLOWED_EMAILS = "agbuild07@gmail.com";

      const req = { user: { id: "u2", email: "other@example.com" } };
      const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
      const next = jest.fn();

      requireAIAccess(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        status: "unavailable",
        reason: "coming_soon",
        message: "AI Coach is coming soon for your account.",
      });
    });

    it("requireAIAccess middleware allows allowlisted user to proceed", () => {
      process.env.AI_ENABLED = "true";
      process.env.AI_ACCESS_MODE = "allowlist";
      process.env.AI_ALLOWED_EMAILS = "agbuild07@gmail.com";

      const req = { user: { id: "u1", email: "agbuild07@gmail.com" } };
      const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
      const next = jest.fn();

      requireAIAccess(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });
  });

const { generateLatestReview } = require("../services/reviewEngine");

  describe("Deterministic Weekly Review Accessibility for Non-Allowlisted Users", () => {
    it("allows non-allowlisted users to fetch latest review without AI access checks or 403 errors", async () => {
      process.env.AI_ENABLED = "true";
      process.env.AI_ACCESS_MODE = "allowlist";
      process.env.AI_ALLOWED_EMAILS = "agbuild07@gmail.com";

      const mockReview = {
        _id: "rev1",
        userId: "u2",
        weekStart: "2026-07-13",
        weekEnd: "2026-07-19",
        recommendation: { type: "keep_plan", message: "Great job!" },
      };

      generateLatestReview.mockResolvedValue({
        success: true,
        review: mockReview,
      });

      const req = { user: { id: "u2", email: "non_allowlisted@example.com" } };
      const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
      const next = jest.fn();

      await reviewController.getLatestReview(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockReview);
    });
  });
});
