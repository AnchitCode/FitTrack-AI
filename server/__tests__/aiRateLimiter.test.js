const { aiRateLimiter, adapter } = require("../middleware/aiRateLimiter");

describe("aiRateLimiter", () => {
  let req, res, next;

  beforeEach(() => {
    jest.clearAllMocks();
    req = { user: { id: "u1" } };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    next = jest.fn();
    adapter.memoryStore = new Map();
    // Simulate non-prod by default in tests, but we'll override below for prod behavior.
  });

  it("acquires and releases global locks with owner tokens", async () => {
    const token1 = "token-1";
    const token2 = "token-2";

    // Acquire two locks. Assuming global limit is 3.
    const res1 = await adapter.acquireGlobalLock(token1, 3);
    const res2 = await adapter.acquireGlobalLock(token2, 3);
    expect(res1).toBe(true);
    expect(res2).toBe(true);

    // Attempt to acquire a third
    const res3 = await adapter.acquireGlobalLock("token-3", 3);
    expect(res3).toBe(true);

    // Attempt fourth should fail
    const res4 = await adapter.acquireGlobalLock("token-4", 3);
    expect(res4).toBe(false);

    // Release token1 and attempt again
    await adapter.releaseGlobalLock(token1);
    const res5 = await adapter.acquireGlobalLock("token-5", 3);
    expect(res5).toBe(true);
  });

  it("releases ONLY the lock for the given token, not others", async () => {
    await adapter.acquireGlobalLock("token-1", 3);
    await adapter.acquireGlobalLock("token-2", 3);

    await adapter.releaseGlobalLock("token-1");
    // "token-2" should still be acquired
    const locks = adapter.memoryStore.get("ai_global_concurrency_set");
    expect(locks.some(l => l.token === "token-2")).toBe(true);
    expect(locks.some(l => l.token === "token-1")).toBe(false);
  });
});
