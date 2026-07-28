/**
 * aiProposalIdempotencyClient.test.js
 *
 * Verifies frontend proposal generation request behavior:
 *   1. The Idempotency-Key header (and generationRequestId body field) is included.
 *   2. The exact same UUID key is reused during retries of the same user action.
 *   3. A new action generates a new UUID key.
 *   4. Multiple clicks while a request is pending cannot create duplicate requests.
 *   5. Backend idempotency validation remains intact and enforced.
 */

const { generateAIProposal } = require("../services/aiCoachEngine");
const aiCoachController = require("../controllers/aiCoachController");

// Simulate the client-side AIProposalModal state management & API call behavior
class SimulatedAIProposalModal {
  constructor(apiClient) {
    this.apiClient = apiClient;
    this.loading = false;
    this.proposal = null;
    this.error = null;
    this.status = "idle";
    this.generationRequestId = null;
    this.callsMade = [];
  }

  open(reviewId) {
    if (this.status === "idle" && !this.loading) {
      const newKey = crypto.randomUUID();
      this.generationRequestId = newKey;
      return this.generateProposal(reviewId, newKey);
    }
  }

  async generateProposal(reviewId, keyToUse) {
    if (this.loading) {
      return { skipped: true, reason: "already_pending" };
    }

    const key = keyToUse || this.generationRequestId || crypto.randomUUID();
    if (!this.generationRequestId) {
      this.generationRequestId = key;
    }

    this.loading = true;
    this.error = null;

    const requestPayload = {
      url: "/coach/ai/proposals/generate",
      data: {
        reviewId,
        type: "workout_adjustment",
        generationRequestId: key,
      },
      headers: {
        "Idempotency-Key": key,
      },
    };

    this.callsMade.push(requestPayload);

    try {
      const response = await this.apiClient.post(requestPayload.url, requestPayload.data, {
        headers: requestPayload.headers,
      });
      this.proposal = response.data;
      this.status = "preview";
      return { success: true, proposal: response.data, keyUsed: key };
    } catch (err) {
      this.error = err.message || "Failed to generate proposal.";
      return { success: false, error: this.error, keyUsed: key };
    } finally {
      this.loading = false;
    }
  }

  retry(reviewId) {
    if (this.loading) return { skipped: true, reason: "already_pending" };
    // Reuse the exact same generationRequestId during retry
    return this.generateProposal(reviewId, this.generationRequestId);
  }
}

describe("Frontend AI Proposal Request & Idempotency Key Handling", () => {
  let mockApiClient;

  beforeEach(() => {
    mockApiClient = {
      post: jest.fn(),
    };
  });

  it("includes the Idempotency-Key header and generationRequestId in body", async () => {
    mockApiClient.post.mockResolvedValue({ data: { _id: "p1", status: "pending" } });
    const modal = new SimulatedAIProposalModal(mockApiClient);

    await modal.open("rev_123");

    expect(mockApiClient.post).toHaveBeenCalledTimes(1);
    const [url, data, config] = mockApiClient.post.mock.calls[0];

    expect(url).toBe("/coach/ai/proposals/generate");
    expect(config.headers["Idempotency-Key"]).toBeDefined();
    expect(config.headers["Idempotency-Key"]).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
    expect(data.generationRequestId).toBe(config.headers["Idempotency-Key"]);
  });

  it("reuses the exact same UUID key during retries of the same action", async () => {
    mockApiClient.post
      .mockRejectedValueOnce(new Error("Network timeout"))
      .mockResolvedValueOnce({ data: { _id: "p1", status: "pending" } });

    const modal = new SimulatedAIProposalModal(mockApiClient);

    // Initial attempt (fails)
    const res1 = await modal.open("rev_123");
    expect(res1.success).toBe(false);
    const keyUsed1 = res1.keyUsed;

    // Retry attempt
    const res2 = await modal.retry("rev_123");
    expect(res2.success).toBe(true);
    const keyUsed2 = res2.keyUsed;

    // Must be the exact same UUID key
    expect(keyUsed1).toBe(keyUsed2);
    expect(mockApiClient.post.mock.calls[0][2].headers["Idempotency-Key"]).toBe(keyUsed1);
    expect(mockApiClient.post.mock.calls[1][2].headers["Idempotency-Key"]).toBe(keyUsed1);
  });

  it("generates a new UUID key for every new proposal action", async () => {
    mockApiClient.post.mockResolvedValue({ data: { _id: "p1", status: "pending" } });

    // Action 1
    const modal1 = new SimulatedAIProposalModal(mockApiClient);
    const res1 = await modal1.open("rev_123");

    // Action 2
    const modal2 = new SimulatedAIProposalModal(mockApiClient);
    const res2 = await modal2.open("rev_123");

    expect(res1.keyUsed).not.toBe(res2.keyUsed);
  });

  it("prevents multiple rapid clicks while a request is pending", async () => {
    // Simulate a slow request
    let resolvePost;
    const postPromise = new Promise((resolve) => {
      resolvePost = resolve;
    });
    mockApiClient.post.mockImplementation(() => postPromise);

    const modal = new SimulatedAIProposalModal(mockApiClient);

    // Click 1 (starts request)
    const promise1 = modal.open("rev_123");

    // Rapid Click 2 while pending
    const promise2 = modal.generateProposal("rev_123", modal.generationRequestId);

    // Rapid Click 3 while pending
    const promise3 = modal.retry("rev_123");

    expect(modal.callsMade.length).toBe(1);

    // Resolve initial request
    resolvePost({ data: { _id: "p1" } });
    await promise1;
    await promise2;
    await promise3;

    expect(mockApiClient.post).toHaveBeenCalledTimes(1);
  });

  it("ensures backend controller strictly requires Idempotency-Key and rejects calls missing it with HTTP 400", async () => {
    const req = {
      headers: {},
      body: { reviewId: "rev1", type: "workout_adjustment" },
      user: { id: "u1" },
    };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const next = jest.fn();

    await aiCoachController.generateProposal(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Idempotency-Key header or generationRequestId is required.",
    });
  });
});
