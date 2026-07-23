const Redis = require("ioredis");

const isProd = process.env.NODE_ENV === "production";
const redisUrl = process.env.REDIS_URL;

// Parse configuration
const getEnvInt = (key, defaultVal) => {
  const v = parseInt(process.env[key], 10);
  return isNaN(v) || v <= 0 ? defaultVal : v;
};

const EXPLAIN_LIMIT = getEnvInt("AI_RATE_LIMIT_EXPLAIN", 10);
const GENERATE_LIMIT = getEnvInt("AI_RATE_LIMIT_GENERATE", 5);
const GLOBAL_CONCURRENCY = getEnvInt("AI_GLOBAL_CONCURRENCY", 3);
const SEMAPHORE_TTL = getEnvInt("AI_SEMAPHORE_TTL", 60);
const WINDOW_SECONDS = getEnvInt("AI_RATE_LIMIT_WINDOW", 3600);
const PROVIDER_TIMEOUT_MS = getEnvInt("AI_TIMEOUT_MS", 10000);
const LEASE_DURATION_MINS = getEnvInt("AI_LEASE_MINS", 5);
const MAX_INPUT_CHARS = getEnvInt("AI_MAX_INPUT_CHARS", 10000);
const MAX_OUTPUT_TOKENS = getEnvInt("AI_MAX_OUTPUT_TOKENS", 800);

if (SEMAPHORE_TTL * 1000 <= PROVIDER_TIMEOUT_MS) {
  throw new Error("AI_SEMAPHORE_TTL must be strictly greater than AI_TIMEOUT_MS.");
}

class RateLimiterAdapter {
  constructor() {
    if (isProd) {
      if (!redisUrl) {
        throw new Error("REDIS_URL is required in production for aiRateLimiter.");
      }
      this.client = new Redis(redisUrl, {
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false
      });
      this.client.on("error", (err) => {
        console.error("Redis Error:", err);
      });
      this.isRedis = true;
    } else {
      this.client = redisUrl ? new Redis(redisUrl) : null;
      this.isRedis = !!this.client;
      if (!this.isRedis) {
        this.memoryStore = new Map();
      }
    }
  }

  async incrementAndGet(key, windowSeconds) {
    if (this.isRedis) {
      try {
        const current = await this.client.incr(key);
        if (current === 1) {
          await this.client.expire(key, windowSeconds);
        }
        return current;
      } catch (err) {
        if (isProd) throw err;
        return this._memoryIncrement(key, windowSeconds);
      }
    } else {
      return this._memoryIncrement(key, windowSeconds);
    }
  }

  _memoryIncrement(key, windowSeconds) {
    if (!this.memoryStore) this.memoryStore = new Map();
    const now = Date.now();
    const entry = this.memoryStore.get(key) || { count: 0, expiresAt: now + windowSeconds * 1000 };

    if (now > entry.expiresAt) {
      entry.count = 1;
      entry.expiresAt = now + windowSeconds * 1000;
    } else {
      entry.count += 1;
    }

    this.memoryStore.set(key, entry);
    return entry.count;
  }

  // Atomic Global Semaphore with Ownership Tokens
  async acquireGlobalLock(ownerToken, maxConcurrency, ttlSeconds = SEMAPHORE_TTL) {
    const key = "ai_global_concurrency_set";
    if (this.isRedis) {
      // Use a sorted set where score is expiry timestamp
      // 1. ZREMRANGEBYSCORE to remove expired locks
      // 2. ZCARD to get current active locks
      // 3. If < maxConcurrency, ZADD token with score (now + ttl)
      const script = `
        redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', ARGV[1])
        local current = redis.call('ZCARD', KEYS[1])
        if current < tonumber(ARGV[2]) then
          redis.call('ZADD', KEYS[1], ARGV[3], ARGV[4])
          redis.call('EXPIRE', KEYS[1], tonumber(ARGV[5]))
          return 1
        else
          return 0
        end
      `;
      const now = Date.now();
      const expiry = now + (ttlSeconds * 1000);
      const result = await this.client.eval(script, 1, key, now.toString(), maxConcurrency.toString(), expiry.toString(), ownerToken, ttlSeconds.toString());
      return result === 1;
    } else {
      if (!this.memoryStore) this.memoryStore = new Map();
      const locks = this.memoryStore.get(key) || [];
      const now = Date.now();
      const validLocks = locks.filter(l => l.expiry > now);
      if (validLocks.length < maxConcurrency) {
        validLocks.push({ token: ownerToken, expiry: now + ttlSeconds * 1000 });
        this.memoryStore.set(key, validLocks);
        return true;
      }
      this.memoryStore.set(key, validLocks); // update cleaned list
      return false;
    }
  }

  async releaseGlobalLock(ownerToken) {
    const key = "ai_global_concurrency_set";
    if (this.isRedis) {
      await this.client.zrem(key, ownerToken);
    } else {
      if (!this.memoryStore) this.memoryStore = new Map();
      let locks = this.memoryStore.get(key) || [];
      locks = locks.filter(l => l.token !== ownerToken);
      this.memoryStore.set(key, locks);
    }
  }
}

let adapter;
try {
  adapter = new RateLimiterAdapter();
} catch (e) {
  if (isProd) throw e;
}

const aiRateLimiter = (type) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.id;
      const key = `ratelimit:${type}:${userId}`;
      const limit = type === 'explain' ? EXPLAIN_LIMIT : GENERATE_LIMIT;

      const current = await adapter.incrementAndGet(key, WINDOW_SECONDS);

      if (current > limit) {
        return res.status(429).json({
          message: `Rate limit exceeded for AI ${type}. Please try again later.`
        });
      }

      next();
    } catch (error) {
      if (isProd) {
        return res.status(503).json({ message: "AI service temporarily unavailable due to rate limiter outage." });
      }
      next();
    }
  };
};

module.exports = {
  aiRateLimiter,
  adapter,
  GLOBAL_CONCURRENCY,
  PROVIDER_TIMEOUT_MS,
  LEASE_DURATION_MINS,
  MAX_INPUT_CHARS,
  MAX_OUTPUT_TOKENS
};
