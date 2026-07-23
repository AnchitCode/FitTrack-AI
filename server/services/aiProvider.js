const { GoogleGenerativeAI } = require("@google/generative-ai");
const crypto = require("crypto");

class AIProviderError extends Error {
  constructor(message, statusCode, diagnostics = null) {
    super(message);
    this.statusCode = statusCode;
    this.diagnostics = diagnostics;
  }
}

const RESPONSE_MIME_TYPE = "application/json";

const SENSITIVE_PATTERNS = [
  /\bAIza[0-9A-Za-z\-_]{20,}\b/g,
  /\bsk-[A-Za-z0-9]{20,}\b/g,
  /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,
];

function sanitizeResponsePreview(text) {
  if (typeof text !== "string") {
    return "";
  }

  let sanitized = text;
  for (const pattern of SENSITIVE_PATTERNS) {
    sanitized = sanitized.replace(pattern, "[REDACTED]");
  }

  return sanitized.slice(0, 100);
}

function stripJsonCodeFence(text) {
  const trimmed = text.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fencedMatch) {
    return fencedMatch[1].trim();
  }

  const leadingFenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*)$/i);
  if (leadingFenceMatch) {
    return leadingFenceMatch[1].replace(/```\s*$/, "").trim();
  }

  return trimmed;
}

function isFencedJson(text) {
  return typeof text === "string" && /^```(?:json)?\s*[\s\S]*```\s*$/i.test(text.trim());
}

function looksTruncatedJson(text, finishReason) {
  if (finishReason === "MAX_TOKENS") {
    return true;
  }

  const candidate = stripJsonCodeFence(text || "");
  if (!candidate) {
    return false;
  }

  const openBraces = (candidate.match(/{/g) || []).length;
  const closeBraces = (candidate.match(/}/g) || []).length;
  const openBrackets = (candidate.match(/\[/g) || []).length;
  const closeBrackets = (candidate.match(/]/g) || []).length;

  return openBraces > closeBraces || openBrackets > closeBrackets;
}

function classifyParseFailure(text, finishReason) {
  if (!text || text.trim().length === 0) {
    return "empty response";
  }
  if (isFencedJson(text)) {
    return "fenced JSON";
  }
  if (looksTruncatedJson(text, finishReason)) {
    return "truncated response";
  }
  return "non-JSON response";
}

function parseStructuredJson(text, finishReason) {
  const attempts = [text, stripJsonCodeFence(text)];

  for (const candidate of attempts) {
    if (!candidate || candidate.trim().length === 0) {
      continue;
    }

    try {
      return JSON.parse(candidate);
    } catch (_err) {
      // Try next fallback shape.
    }
  }

  const failureKind = classifyParseFailure(text, finishReason);
  return { parseError: failureKind };
}

function buildSanitizedDiagnostics({ modelName, text, finishReason }) {
  return {
    configuredModel: modelName,
    responseMimeType: RESPONSE_MIME_TYPE,
    responseTextExists: Boolean(text && text.trim().length > 0),
    responsePreview: sanitizeResponsePreview(text || ""),
    parseFailureKind: classifyParseFailure(text, finishReason),
    finishReason: finishReason || "unknown",
  };
}

class MockAIProvider {
  constructor() {
    this.name = "mock";
    this.modelName = "mock-v1";
  }

  async generate(prompt) {
    const startTime = Date.now();
    const metadata = {
      provider: this.name,
      model: this.modelName,
      promptTokens: 10,
      completionTokens: 20,
      latencyMs: Date.now() - startTime,
      responseHash: crypto.createHash("sha256").update("mock-response").digest("hex"),
      resultStatus: "success",
    };

    // Standalone explanation prompt — return explanation-only structure (no proposalType)
    if (prompt.includes("structured explanation JSON")) {
      return {
        data: {
          summary: "Based on your data, your consistency is good but your sets could be optimized.",
          positives: ["Consistency"],
          concerns: ["Sets need optimization"],
          nextStep: "Optimize your set volume",
          disclaimer: "Not medical advice",
        },
        metadata,
      };
    }

    // Nutrition proposal
    if (prompt.includes("nutrition_recalculation")) {
      return {
        data: {
          proposalType: "nutrition_recalculation",
          explanation: {
            summary: "Your weight has stalled for 3 weeks.",
            positives: ["Consistency"],
            concerns: ["Plateau"],
            nextStep: "Recalculate target",
            disclaimer: "Not medical advice",
          },
          proposedChanges: [
            {
              operation: "TRIGGER_NUTRITION_RECALCULATION",
              payload: { reason: "Weight stalled for 3 weeks, deficit adjustment needed." },
            },
          ],
        },
        metadata,
      };
    }

    // Default: workout adjustment proposal
    return {
      data: {
        proposalType: "workout_adjustment",
        explanation: {
          summary: "I propose replacing your squats with lunges.",
          positives: ["Good form"],
          concerns: ["Knee strain risk"],
          nextStep: "Swap exercises",
          disclaimer: "Not medical advice",
        },
        proposedChanges: [
          {
            operation: "REPLACE_EXERCISE",
            payload: {
              dayId: "day_1",
              oldExerciseId: "squat_bodyweight",
              newExerciseId: "lunge_bodyweight",
            },
          },
        ],
      },
      metadata,
    };
  }
}

class GeminiProvider {
  constructor() {
    this.name = "gemini";
    this.modelName = process.env.AI_MODEL || "gemini-2.0-flash";
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "mock-key");
  }

  async generate(prompt, options = {}) {
    if (!process.env.GEMINI_API_KEY) {
      throw new AIProviderError("GEMINI_API_KEY is not set.", 500);
    }

    const { responseSchema } = options;
    if (!responseSchema) {
      throw new AIProviderError("provider_missing_response_schema", 500);
    }

    const MAX_INPUT_CHARS = process.env.AI_MAX_INPUT_CHARS
      ? parseInt(process.env.AI_MAX_INPUT_CHARS, 10)
      : 10000;
    if (prompt.length > MAX_INPUT_CHARS) {
      throw new AIProviderError("context_too_large", 400);
    }

    const model = this.genAI.getGenerativeModel({ model: this.modelName });
    const TIMEOUT_MS = process.env.AI_TIMEOUT_MS ? parseInt(process.env.AI_TIMEOUT_MS, 10) : 10000;

    const startTime = Date.now();
    let result;
    let response;
    let text = "";
    let finishReason;

    try {
      const generationPromise = model.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: RESPONSE_MIME_TYPE,
          responseSchema,
          maxOutputTokens: process.env.AI_MAX_OUTPUT_TOKENS
            ? parseInt(process.env.AI_MAX_OUTPUT_TOKENS, 10)
            : 2048,
          temperature: 0.1,
        },
      });

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new AIProviderError("provider_timeout", 503)), TIMEOUT_MS)
      );

      result = await Promise.race([generationPromise, timeoutPromise]);
      response = result.response;
      finishReason = response.candidates?.[0]?.finishReason;

      try {
        text = response.text();
      } catch (textError) {
        const diagnostics = buildSanitizedDiagnostics({
          modelName: this.modelName,
          text: "",
          finishReason,
        });
        console.error("[GeminiProvider] Failed to read response text:", diagnostics);
        throw new AIProviderError("provider_invalid_json", 502, diagnostics);
      }
    } catch (e) {
      if (e instanceof AIProviderError) {
        throw e;
      }
      if (e.message && e.message.includes("429")) {
        throw new AIProviderError("provider_quota_exceeded", 429);
      }
      throw new AIProviderError(`provider_error: ${e.message}`, 503);
    }

    const latencyMs = Date.now() - startTime;
    const tokenUsage = response.usageMetadata?.totalTokenCount || 0;
    const promptTokenCount = response.usageMetadata?.promptTokenCount || 0;
    const candidatesTokenCount = response.usageMetadata?.candidatesTokenCount || 0;
    const responseHash = crypto.createHash("sha256").update(text || "").digest("hex");

    const parsedResult = parseStructuredJson(text, finishReason);
    if (parsedResult.parseError) {
      const diagnostics = buildSanitizedDiagnostics({
        modelName: this.modelName,
        text,
        finishReason,
      });
      console.error("[GeminiProvider] Structured JSON parse failed:", diagnostics);
      throw new AIProviderError("provider_invalid_json", 502, diagnostics);
    }

    return {
      data: parsedResult,
      metadata: {
        provider: this.name,
        model: this.modelName,
        latencyMs,
        promptTokens: promptTokenCount,
        completionTokens: candidatesTokenCount,
        tokenUsage,
        responseHash,
        resultStatus: "success",
        responseMimeType: RESPONSE_MIME_TYPE,
      },
    };
  }
}

class AIProviderFactory {
  static getProvider() {
    const isEnabled = process.env.AI_ENABLED === "true";
    if (!isEnabled) {
      throw new AIProviderError("ai_disabled", 503);
    }

    const providerStr = process.env.AI_PROVIDER || "gemini";

    if (providerStr === "mock") {
      return new MockAIProvider();
    }

    return new GeminiProvider();
  }
}

module.exports = {
  AIProviderFactory,
  AIProviderError,
  MockAIProvider,
  GeminiProvider,
  sanitizeResponsePreview,
  stripJsonCodeFence,
  classifyParseFailure,
  parseStructuredJson,
};
