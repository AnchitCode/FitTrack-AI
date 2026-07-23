const { SchemaType } = require("@google/generative-ai");

const EXPLANATION_OBJECT_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    summary: { type: SchemaType.STRING, description: "Summary of weekly review (max 500 chars)." },
    positives: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: "1-3 positive observations.",
    },
    concerns: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: "1-3 concerns.",
    },
    nextStep: { type: SchemaType.STRING, description: "Recommended next step (max 300 chars)." },
    disclaimer: { type: SchemaType.STRING, description: "Medical disclaimer (max 250 chars)." },
  },
  required: ["summary", "positives", "concerns", "nextStep", "disclaimer"],
};

const PROPOSED_CHANGE_PAYLOAD_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    dayId: { type: SchemaType.STRING },
    oldExerciseId: { type: SchemaType.STRING },
    newExerciseId: { type: SchemaType.STRING },
    exerciseId: { type: SchemaType.STRING },
    sets: { type: SchemaType.NUMBER },
    reps: { type: SchemaType.NUMBER },
    fromDayId: { type: SchemaType.STRING },
    toDayId: { type: SchemaType.STRING },
    reason: { type: SchemaType.STRING },
  },
};

const PROPOSED_CHANGE_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    operation: {
      type: SchemaType.STRING,
      enum: [
        "REPLACE_EXERCISE",
        "ADJUST_SETS",
        "ADJUST_REPS",
        "MOVE_WORKOUT_DAY",
        "REPEAT_PLAN_WEEK",
        "TRIGGER_NUTRITION_RECALCULATION",
      ],
    },
    payload: PROPOSED_CHANGE_PAYLOAD_SCHEMA,
  },
  required: ["operation", "payload"],
};

const EXPLANATION_RESPONSE_SCHEMA = EXPLANATION_OBJECT_SCHEMA;

const PROPOSAL_RESPONSE_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    explanation: EXPLANATION_OBJECT_SCHEMA,
    proposalType: {
      type: SchemaType.STRING,
      enum: ["workout_adjustment", "nutrition_recalculation"],
    },
    proposedChanges: {
      type: SchemaType.ARRAY,
      items: PROPOSED_CHANGE_SCHEMA,
    },
  },
  required: ["explanation", "proposalType", "proposedChanges"],
};

module.exports = {
  EXPLANATION_RESPONSE_SCHEMA,
  PROPOSAL_RESPONSE_SCHEMA,
};
