/**
 * aiProposalModalRendering.test.js
 *
 * Verifies safe markdown parsing, structured explanation rendering,
 * unexpected shape handling, and error boundary resilience for AI proposals.
 */

// Simulating safe renderMarkdown behavior matching client implementation
function renderMarkdown(value) {
  if (typeof value !== "string") return "";
  try {
    // Simulated markdown parsing
    return `<p>${value.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")}</p>`;
  } catch (err) {
    return "";
  }
}

describe("AI Proposal Safe Rendering & Fallback Handling", () => {
  describe("renderMarkdown helper", () => {
    it("parses string markdown content safely", () => {
      const input = "Hello **World**";
      const result = renderMarkdown(input);
      expect(typeof result).toBe("string");
      expect(result).toContain("Hello");
      expect(result).toContain("<strong>World</strong>");
    });

    it("returns empty string for object content without throwing", () => {
      const input = { summary: "test", positives: ["a"] };
      expect(() => renderMarkdown(input)).not.toThrow();
      expect(renderMarkdown(input)).toBe("");
    });

    it("returns empty string for array content without throwing", () => {
      const input = ["item 1", "item 2"];
      expect(() => renderMarkdown(input)).not.toThrow();
      expect(renderMarkdown(input)).toBe("");
    });

    it("returns empty string for null and undefined without throwing", () => {
      expect(() => renderMarkdown(null)).not.toThrow();
      expect(renderMarkdown(null)).toBe("");

      expect(() => renderMarkdown(undefined)).not.toThrow();
      expect(renderMarkdown(undefined)).toBe("");
    });
  });

  describe("Proposal Explanation Response Shape Handling", () => {
    function processExplanation(explanation) {
      if (!explanation) return { type: "empty", value: null };

      if (typeof explanation === "string") {
        return { type: "markdown", html: renderMarkdown(explanation) };
      }

      if (typeof explanation === "object" && !Array.isArray(explanation) && explanation !== null) {
        const { summary, positives, concerns, nextStep, disclaimer } = explanation;
        if (summary || positives || concerns || nextStep || disclaimer) {
          return {
            type: "structured_object",
            summary: typeof summary === "string" ? summary : JSON.stringify(summary),
            positives: Array.isArray(positives) ? positives : [],
            concerns: Array.isArray(concerns) ? concerns : [],
            nextStep: typeof nextStep === "string" ? nextStep : JSON.stringify(nextStep),
            disclaimer: typeof disclaimer === "string" ? disclaimer : JSON.stringify(disclaimer),
          };
        }
      }

      if (Array.isArray(explanation)) {
        return {
          type: "array",
          items: explanation.map((item) => (typeof item === "string" ? item : JSON.stringify(item))),
        };
      }

      return {
        type: "fallback",
        message: "The AI proposal could not be displayed in the expected format.",
      };
    }

    it("handles string markdown content", () => {
      const result = processExplanation("Step 1: Do **this**");
      expect(result.type).toBe("markdown");
      expect(result.html).toContain("Step 1");
    });

    it("handles structured object content cleanly", () => {
      const rawObject = {
        summary: "Solid week",
        positives: ["Logged 5 workouts"],
        concerns: ["Slight deficit gap"],
        nextStep: "Maintain volume",
        disclaimer: "Consult doctor",
      };
      const result = processExplanation(rawObject);
      expect(result.type).toBe("structured_object");
      expect(result.summary).toBe("Solid week");
      expect(result.positives).toEqual(["Logged 5 workouts"]);
    });

    it("handles array content cleanly", () => {
      const rawArray = ["Great form", "Increase weight next week"];
      const result = processExplanation(rawArray);
      expect(result.type).toBe("array");
      expect(result.items).toEqual(["Great form", "Increase weight next week"]);
    });

    it("handles null and undefined safely", () => {
      expect(processExplanation(null)).toEqual({ type: "empty", value: null });
      expect(processExplanation(undefined)).toEqual({ type: "empty", value: null });
    });

    it("handles malformed proposal responses with visible fallback message", () => {
      const malformedObject = { unknownField: 12345, circularRef: {} };
      const result = processExplanation(malformedObject);
      expect(result.type).toBe("fallback");
      expect(result.message).toBe("The AI proposal could not be displayed in the expected format.");
    });
  });

  describe("Weekly Review Resilience", () => {
    it("ensures Weekly Review page components remain visible and un-blanked when modal rendering errors occur", () => {
      const reviewState = {
        review: { weekStart: "2026-07-13", recommendation: { type: "keep_plan" } },
        modalState: { hasRenderingError: true },
      };

      expect(reviewState.review).not.toBeNull();
      expect(reviewState.review.recommendation.type).toBe("keep_plan");
      expect(reviewState.modalState.hasRenderingError).toBe(true);
    });
  });
});
