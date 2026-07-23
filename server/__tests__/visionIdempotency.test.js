/**
 * visionIdempotency.test.js — Phase 3A
 *
 * Tests for the VisionSession idempotency design.
 * Uses mocking to verify controller logic without a live database.
 */

// We need to mock mongoose models before requiring the controller
const mockVisionSession = {
  create: jest.fn(),
  findOne: jest.fn(),
};

const mockActivityLog = {
  create: jest.fn(),
  findOne: jest.fn(),
};

jest.mock("../models/VisionSession", () => mockVisionSession);
jest.mock("../models/ActivityLog", () => mockActivityLog);
jest.mock("express-validator", () => ({
  validationResult: jest.fn(() => ({ isEmpty: () => true, array: () => [] })),
}));
jest.mock("../controllers/visionInsightEngine", () => ({
  generateVisionInsights: jest.fn(() => []),
}));

const { saveSession } = require("../controllers/visionController");

// Helper to create mock req/res
function mockReqRes(body = {}) {
  const req = {
    body: {
      exerciseType: "squat",
      totalReps: 10,
      goodFormReps: 8,
      badFormReps: 2,
      formAccuracy: 80,
      durationSeconds: 120,
      caloriesBurned: 15,
      sessionRequestId: "test-uuid-123",
      ...body,
    },
    user: { id: "user123" },
  };
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  return { req, res };
}

describe("Vision Session Idempotency", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("requires sessionRequestId in the POST body", async () => {
    const { req, res } = mockReqRes({ sessionRequestId: "" });

    await saveSession(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: "sessionRequestId is required." })
    );
  });

  it("rejects null sessionRequestId", async () => {
    const { req, res } = mockReqRes({ sessionRequestId: null });

    await saveSession(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("creates a new session on first submission", async () => {
    const fakeSession = {
      _id: "session-id-1",
      userId: "user123",
      sessionRequestId: "test-uuid-123",
      completedAt: new Date(),
    };
    const fakeActivity = { _id: "activity-id-1" };

    mockVisionSession.create.mockResolvedValue(fakeSession);
    mockActivityLog.create.mockResolvedValue(fakeActivity);

    const { req, res } = mockReqRes();
    await saveSession(req, res);

    expect(mockVisionSession.create).toHaveBeenCalledTimes(1);
    expect(mockVisionSession.create).toHaveBeenCalledWith(
      expect.objectContaining({ sessionRequestId: "test-uuid-123" })
    );
    expect(mockActivityLog.create).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ session: fakeSession, activityLog: fakeActivity })
    );
  });

  it("returns existing session on duplicate sessionRequestId (idempotent)", async () => {
    const existingSession = {
      _id: "session-id-1",
      userId: "user123",
      sessionRequestId: "test-uuid-123",
      completedAt: new Date(),
    };
    const existingActivity = { _id: "activity-id-1" };

    // Simulate duplicate key error on create
    const dupError = new Error("E11000 duplicate key");
    dupError.code = 11000;
    dupError.keyPattern = { sessionRequestId: 1 };
    mockVisionSession.create.mockRejectedValue(dupError);
    mockVisionSession.findOne.mockResolvedValue(existingSession);
    mockActivityLog.findOne.mockResolvedValue(existingActivity);

    const { req, res } = mockReqRes();
    await saveSession(req, res);

    // Should NOT create another ActivityLog
    expect(mockActivityLog.create).not.toHaveBeenCalled();
    // Should return 200 (not 201) with existing data
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        session: existingSession,
        activityLog: existingActivity,
      })
    );
  });

  it("handles ActivityLog bridge duplicate gracefully", async () => {
    const fakeSession = {
      _id: "session-id-1",
      userId: "user123",
      sessionRequestId: "test-uuid-123",
      completedAt: new Date(),
    };
    const existingActivity = { _id: "activity-id-1" };

    mockVisionSession.create.mockResolvedValue(fakeSession);

    // Simulate duplicate key on ActivityLog create
    const bridgeDupError = new Error("E11000 duplicate key");
    bridgeDupError.code = 11000;
    mockActivityLog.create.mockRejectedValue(bridgeDupError);
    mockActivityLog.findOne.mockResolvedValue(existingActivity);

    const { req, res } = mockReqRes();
    await saveSession(req, res);

    // Should still succeed
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        session: fakeSession,
        activityLog: existingActivity,
      })
    );
  });

  it("re-throws non-duplicate errors from VisionSession.create", async () => {
    const otherError = new Error("Connection error");
    otherError.code = 0;
    mockVisionSession.create.mockRejectedValue(otherError);

    const { req, res } = mockReqRes();
    await expect(saveSession(req, res)).rejects.toThrow("Connection error");
  });

  it("re-throws non-duplicate errors from ActivityLog.create", async () => {
    const fakeSession = {
      _id: "session-id-1",
      userId: "user123",
      sessionRequestId: "test-uuid-123",
      completedAt: new Date(),
    };
    mockVisionSession.create.mockResolvedValue(fakeSession);

    const otherError = new Error("Validation error");
    otherError.code = 1234;
    mockActivityLog.create.mockRejectedValue(otherError);

    const { req, res } = mockReqRes();
    await expect(saveSession(req, res)).rejects.toThrow("Validation error");
  });

  it("sessionRequestId is stored on the VisionSession document", async () => {
    const fakeSession = {
      _id: "session-id-1",
      userId: "user123",
      sessionRequestId: "my-unique-id",
      completedAt: new Date(),
    };
    mockVisionSession.create.mockResolvedValue(fakeSession);
    mockActivityLog.create.mockResolvedValue({ _id: "a1" });

    const { req, res } = mockReqRes({ sessionRequestId: "my-unique-id" });
    await saveSession(req, res);

    expect(mockVisionSession.create).toHaveBeenCalledWith(
      expect.objectContaining({ sessionRequestId: "my-unique-id" })
    );
  });

  it("trims sessionRequestId whitespace", async () => {
    const fakeSession = {
      _id: "session-id-1",
      userId: "user123",
      sessionRequestId: "trimmed-id",
      completedAt: new Date(),
    };
    mockVisionSession.create.mockResolvedValue(fakeSession);
    mockActivityLog.create.mockResolvedValue({ _id: "a1" });

    const { req, res } = mockReqRes({ sessionRequestId: "  trimmed-id  " });
    await saveSession(req, res);

    expect(mockVisionSession.create).toHaveBeenCalledWith(
      expect.objectContaining({ sessionRequestId: "trimmed-id" })
    );
  });
});
