const exerciseLibrary = require("../data/exerciseLibrary.json");

function isValidExercise(exerciseId) {
  return exerciseLibrary.exercises.some(ex => ex.id === exerciseId);
}

function escapeHtml(unsafe) {
  if (typeof unsafe !== 'string') return unsafe;
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function validateStringField(val, name, maxLen, errors) {
  if (typeof val !== 'string') {
    errors.push(`Explanation is missing required string field: ${name}`);
    return null;
  }
  const trimmed = val.trim();
  if (trimmed.length > maxLen) {
    errors.push(`Explanation field ${name} exceeds ${maxLen} characters.`);
    return null;
  }
  return escapeHtml(trimmed);
}

function validateStringArrayField(val, name, maxItems, maxLen, errors) {
  if (!Array.isArray(val)) {
    errors.push(`Explanation is missing required array field: ${name}`);
    return null;
  }
  if (val.length > maxItems) {
    errors.push(`Explanation field ${name} exceeds ${maxItems} items.`);
  }

  const sanitizedArray = [];
  const seen = new Set();

  for (let i = 0; i < Math.min(val.length, maxItems); i++) {
    const item = val[i];
    if (typeof item !== 'string') {
      errors.push(`Explanation array ${name} contains non-string item.`);
      continue;
    }
    const trimmed = item.trim();
    if (trimmed.length === 0) {
      errors.push(`Explanation array ${name} contains empty string item.`);
      continue;
    }
    if (trimmed.length > maxLen) {
      errors.push(`Explanation array ${name} item exceeds ${maxLen} characters.`);
      continue;
    }

    if (seen.has(trimmed)) {
      // handle duplicate item consistently by skipping
      continue;
    }
    seen.add(trimmed);
    sanitizedArray.push(escapeHtml(trimmed));
  }
  return sanitizedArray;
}

const validateProposal = (proposal) => {
  const errors = [];

  if (!proposal || typeof proposal !== 'object') {
    return { isValid: false, errors: ["Proposal must be a JSON object."] };
  }

  // 1. Validate Explanation Structure
  if (proposal.explanation && typeof proposal.explanation === 'object') {
    const requiredKeys = ["summary", "positives", "concerns", "nextStep", "disclaimer"];
    const actualKeys = Object.keys(proposal.explanation);

    for (const key of actualKeys) {
       if (!requiredKeys.includes(key)) {
          errors.push(`Explanation contains unknown field: ${key}`);
       }
    }

    const summary = validateStringField(proposal.explanation.summary, 'summary', 500, errors);
    const nextStep = validateStringField(proposal.explanation.nextStep, 'nextStep', 300, errors);
    const disclaimer = validateStringField(proposal.explanation.disclaimer, 'disclaimer', 250, errors);

    const positives = validateStringArrayField(proposal.explanation.positives, 'positives', 3, 250, errors);
    const concerns = validateStringArrayField(proposal.explanation.concerns, 'concerns', 3, 250, errors);

    // We update the proposal object with sanitized/trimmed values directly to ensure downstream gets the safe values.
    proposal.explanation.summary = summary;
    proposal.explanation.nextStep = nextStep;
    proposal.explanation.disclaimer = disclaimer;
    if (positives) proposal.explanation.positives = positives;
    if (concerns) proposal.explanation.concerns = concerns;

  } else {
    errors.push("Explanation must be an object.");
  }

  if (!proposal.proposalType || !proposal.proposedChanges) {
    if (!proposal.type && !proposal.proposalType) {
      return { isValid: false, errors: [...errors, "Malformed proposal structure: missing type."] };
    }
  }

  const type = proposal.proposalType || proposal.type;
  if (!Array.isArray(proposal.proposedChanges)) {
    return { isValid: false, errors: [...errors, "proposedChanges must be an array."] };
  }

  if (proposal.proposedChanges.length > 20) {
    errors.push("Too many proposed changes (max 20).");
  }

  const hasWorkoutOps = proposal.proposedChanges.some(op => op.operation !== "TRIGGER_NUTRITION_RECALCULATION");
  const hasNutritionOps = proposal.proposedChanges.some(op => op.operation === "TRIGGER_NUTRITION_RECALCULATION");

  if (hasWorkoutOps && hasNutritionOps) {
    errors.push("Cannot mix workout and nutrition operations.");
  }

  if (hasWorkoutOps && type !== "workout_adjustment") {
    errors.push(`Type mismatch: operations are workout-related but type is not 'workout_adjustment'.`);
  }

  if (hasNutritionOps && type !== "nutrition_recalculation") {
    errors.push(`Type mismatch: operations are nutrition-related but type is not 'nutrition_recalculation'.`);
  }

  for (let i = 0; i < proposal.proposedChanges.length; i++) {
    const change = proposal.proposedChanges[i];
    if (!["REPLACE_EXERCISE", "ADJUST_SETS", "ADJUST_REPS", "MOVE_WORKOUT_DAY", "REPEAT_PLAN_WEEK", "TRIGGER_NUTRITION_RECALCULATION"].includes(change.operation)) {
      errors.push(`Change ${i}: Unknown operation '${change.operation}'.`);
    }
    if (!change.payload || typeof change.payload !== 'object') {
      errors.push(`Change ${i}: Payload is required and must be an object.`);
      continue;
    }
    if (change.operation === "REPLACE_EXERCISE") {
       if (change.payload.newExerciseId && !isValidExercise(change.payload.newExerciseId)) {
          errors.push(`Change ${i}: Unknown newExerciseId '${change.payload.newExerciseId}'.`);
       }
    }
  }

  return { isValid: errors.length === 0, errors };
};

module.exports = { validateProposal };
