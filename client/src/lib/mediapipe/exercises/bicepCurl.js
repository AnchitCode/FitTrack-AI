/**
 * Bicep Curl Exercise Validator
 *
 * Primary angle : Shoulder → Elbow → Wrist
 * Down threshold: ≥ 155° (arm extended — START of curl)
 * Up threshold  : ≤ 50°  (arm curled   — TOP of curl)
 *
 * NOTE: Inverted rep direction — angle is HIGH at rest and LOW at peak contraction.
 *
 * Landmark indices:
 *   11/12: shoulders   13/14: elbows   15/16: wrists   23/24: hips
 */
import { computeAngleFromLandmarks, landmarksVisible } from "../angleCalculator";

export const BICEP_CURL_CONFIG = {
  id: "bicep-curl",
  name: "Bicep Curls",
  description: "Isolation exercise targeting the biceps brachii",
  muscleGroups: ["Biceps", "Forearms"],
  difficulty: "Beginner",
  icon: "💪",
  caloriesPerRep: 0.15,
  met: 3.0,

  primaryAngle: {
    left:  [11, 13, 15], // shoulder → elbow → wrist
    right: [12, 14, 16],
  },

  // Inverted: extended arm (high angle) = "down", curled arm (low angle) = "up"
  downThreshold: 155,
  upThreshold: 50,
  repDirection: "inverted",

  requiredLandmarks: [11, 12, 13, 14, 15, 16],
};

/**
 * Evaluate bicep-curl form for a single frame.
 * @param {Array} landmarks
 * @returns {{ good: boolean, feedback: string }}
 */
export function checkBicepCurlForm(landmarks) {
  if (!landmarksVisible(landmarks, BICEP_CURL_CONFIG.requiredLandmarks, 0.4)) {
    return { good: true, feedback: "Position yourself fully in frame" };
  }

  // ── Upper arm stability: hip → shoulder → elbow angle ──
  // The upper arm should remain roughly alongside the torso.
  const hipVis =
    (landmarks[23]?.visibility ?? 0) > 0.3 && (landmarks[24]?.visibility ?? 0) > 0.3;

  if (hipVis) {
    const armSwingL = computeAngleFromLandmarks(landmarks, 23, 11, 13);
    const armSwingR = computeAngleFromLandmarks(landmarks, 24, 12, 14);

    if (armSwingL > 45 || armSwingR > 45) {
      return { good: false, feedback: "Keep your upper arms still" };
    }
  }

  // ── Body sway: shoulder horizontal drift ──
  const lSh = landmarks[11];
  const rSh = landmarks[12];
  const lHip = landmarks[23];
  const rHip = landmarks[24];

  if (lSh && rSh && lHip && rHip) {
    const shoulderMidX = (lSh.x + rSh.x) / 2;
    const hipMidX = (lHip.x + rHip.x) / 2;
    const torsoHeight = Math.abs((lSh.y + rSh.y) / 2 - (lHip.y + rHip.y) / 2);

    if (torsoHeight > 0 && Math.abs(shoulderMidX - hipMidX) / torsoHeight > 0.25) {
      return { good: false, feedback: "Avoid swinging your body" };
    }
  }

  return { good: true, feedback: "Great form!" };
}
