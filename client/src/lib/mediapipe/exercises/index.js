/**
 * Exercise Registry
 *
 * Central export for all supported vision-tracked exercises.
 * Each entry merges the static config with its form-check function.
 */
import { SQUAT_CONFIG, checkSquatForm } from "./squat";
import { PUSHUP_CONFIG, checkPushupForm } from "./pushup";
import { BICEP_CURL_CONFIG, checkBicepCurlForm } from "./bicepCurl";
import { LUNGE_CONFIG, checkLungeForm } from "./lunge";

export const EXERCISES = {
  squat:        { ...SQUAT_CONFIG,      checkForm: checkSquatForm },
  pushup:       { ...PUSHUP_CONFIG,     checkForm: checkPushupForm },
  "bicep-curl": { ...BICEP_CURL_CONFIG, checkForm: checkBicepCurlForm },
  lunge:        { ...LUNGE_CONFIG,      checkForm: checkLungeForm },
};

/** Flat list for iteration (exercise selector grid, etc.) */
export const EXERCISE_LIST = Object.values(EXERCISES);

/**
 * Look up an exercise by ID.
 * @param {string} id
 * @returns {Object|null}
 */
export function getExercise(id) {
  return EXERCISES[id] || null;
}
