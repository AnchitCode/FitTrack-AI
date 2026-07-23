/**
 * Push-up Exercise Validator
 *
 * Primary angle : Shoulder → Elbow → Wrist
 * Down threshold: ≤ 90°  (bottom of push-up)
 * Up threshold  : ≥ 155° (arms extended)
 *
 * Landmark indices:
 *   11/12: shoulders   13/14: elbows   15/16: wrists
 *   23/24: hips        27/28: ankles
 */
import { computeAngleFromLandmarks, landmarksVisible } from "../angleCalculator";

export const PUSHUP_CONFIG = {
  id: "pushup",
  name: "Push-ups",
  description: "Upper-body compound exercise for chest, shoulders, and triceps",
  muscleGroups: ["Chest", "Shoulders", "Triceps"],
  difficulty: "Beginner",
  icon: "💪",
  caloriesPerRep: 0.36,
  met: 3.8,

  primaryAngle: {
    left:  [11, 13, 15], // shoulder → elbow → wrist
    right: [12, 14, 16],
  },

  downThreshold: 90,
  upThreshold: 155,
  repDirection: "standard",

  requiredLandmarks: [11, 12, 13, 14, 15, 16, 23, 24],
};

/**
 * Evaluate push-up form for a single frame.
 * @param {Array} landmarks
 * @returns {{ good: boolean, feedback: string }}
 */
export function checkPushupForm(landmarks) {
  if (!landmarksVisible(landmarks, PUSHUP_CONFIG.requiredLandmarks, 0.4)) {
    return { good: true, feedback: "Position yourself fully in frame" };
  }

  // ── Body alignment: shoulder → hip → ankle should be roughly linear ──
  // Use hip angle as proxy (only reliable if ankles are visible)
  const ankleVis =
    (landmarks[27]?.visibility ?? 0) > 0.3 && (landmarks[28]?.visibility ?? 0) > 0.3;

  if (ankleVis) {
    const bodyL = computeAngleFromLandmarks(landmarks, 11, 23, 27);
    const bodyR = computeAngleFromLandmarks(landmarks, 12, 24, 28);
    const bodyLine = (bodyL + bodyR) / 2;

    if (bodyLine > 0 && bodyLine < 155) {
      // Distinguish sag vs pike
      const hipY = ((landmarks[23]?.y ?? 0) + (landmarks[24]?.y ?? 0)) / 2;
      const shoulderY = ((landmarks[11]?.y ?? 0) + (landmarks[12]?.y ?? 0)) / 2;
      const ankleY = ((landmarks[27]?.y ?? 0) + (landmarks[28]?.y ?? 0)) / 2;
      const midY = (shoulderY + ankleY) / 2;

      if (hipY > midY) {
        return { good: false, feedback: "Don't let your hips sag" };
      }
      return { good: false, feedback: "Keep your body straight" };
    }
  }

  return { good: true, feedback: "Great form!" };
}
