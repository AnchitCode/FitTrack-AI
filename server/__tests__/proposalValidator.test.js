const { validateProposal } = require("../services/proposalValidator");

describe("proposalValidator", () => {
  it("allows valid workout adjustments", () => {
    const input = {
      proposalType: "workout_adjustment",
      explanation: {
        summary: "S",
        positives: ["P1", "P2"],
        concerns: ["C1"],
        nextStep: "N",
        disclaimer: "D"
      },
      proposedChanges: [
        { operation: "REPLACE_EXERCISE", payload: { dayId: "d1", oldExerciseId: "squat_bodyweight", newExerciseId: "lunge_bodyweight" } }
      ]
    };
    const result = validateProposal(input);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
    // Values were trimmed/escaped
    expect(input.explanation.positives).toEqual(["P1", "P2"]);
  });

  it("rejects unknown operations", () => {
    const input = {
      proposalType: "workout_adjustment",
      explanation: {
        summary: "S", positives: ["P"], concerns: ["C"], nextStep: "N", disclaimer: "D"
      },
      proposedChanges: [
        { operation: "HACK_DATABASE", payload: {} }
      ]
    };
    const result = validateProposal(input);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain("Change 0: Unknown operation 'HACK_DATABASE'.");
  });

  it("rejects mismatched resource types", () => {
    const input = {
      proposalType: "workout_adjustment",
      explanation: {
        summary: "S", positives: ["P"], concerns: ["C"], nextStep: "N", disclaimer: "D"
      },
      proposedChanges: [
        { operation: "TRIGGER_NUTRITION_RECALCULATION", payload: { reason: "test" } }
      ]
    };
    const result = validateProposal(input);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain("Type mismatch: operations are nutrition-related but type is not 'nutrition_recalculation'.");
  });

  it("rejects invalid explanation structure", () => {
    const input = {
      proposalType: "workout_adjustment",
      explanation: "This is just a string now which is invalid",
      proposedChanges: []
    };
    const result = validateProposal(input);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain("Explanation must be an object.");
  });

  it("rejects explanation with missing fields", () => {
    const input = {
      proposalType: "workout_adjustment",
      explanation: {
        summary: "S", positives: ["P"] // missing concerns, nextStep, disclaimer
      },
      proposedChanges: []
    };
    const result = validateProposal(input);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain("Explanation is missing required array field: concerns");
  });

  it("rejects too many positives or concerns", () => {
    const input = {
      proposalType: "workout_adjustment",
      explanation: {
        summary: "S",
        positives: ["1", "2", "3", "4"],
        concerns: ["C"],
        nextStep: "N",
        disclaimer: "D"
      },
      proposedChanges: []
    };
    const result = validateProposal(input);
    // validator processes it but logs an error
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain("Explanation field positives exceeds 3 items.");
  });

  it("handles duplicate strings in array by keeping unique", () => {
    const input = {
      proposalType: "workout_adjustment",
      explanation: {
        summary: "S",
        positives: ["1", "1", "2"],
        concerns: ["C"],
        nextStep: "N",
        disclaimer: "D"
      },
      proposedChanges: []
    };
    const result = validateProposal(input);
    expect(result.isValid).toBe(true);
    expect(input.explanation.positives).toEqual(["1", "2"]); // duplicates skipped
  });

  it("rejects overly long strings", () => {
    const input = {
      proposalType: "workout_adjustment",
      explanation: {
        summary: "S".repeat(501),
        positives: ["P"],
        concerns: ["C"],
        nextStep: "N",
        disclaimer: "D"
      },
      proposedChanges: []
    };
    const result = validateProposal(input);
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain("Explanation field summary exceeds 500 characters.");
  });

  it("escapes HTML", () => {
    const input = {
      proposalType: "workout_adjustment",
      explanation: {
        summary: "S",
        positives: ["<script>alert('1')</script>"],
        concerns: ["C"],
        nextStep: "N",
        disclaimer: "D"
      },
      proposedChanges: []
    };
    validateProposal(input);
    expect(input.explanation.positives[0]).toBe("&lt;script&gt;alert(&#039;1&#039;)&lt;/script&gt;");
  });
});
