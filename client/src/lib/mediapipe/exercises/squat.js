/**
 * Squat Exercise Validator
 *
 * Primary angle : Hip → Knee → Ankle (knee bend)
 * Down threshold: ≤ 100° (bottom of squat)
 * Up threshold  : ≥ 155° (standing)
 *
 * Landmark indices (MediaPipe Pose):
 *   11/12: shoulders   23/24: hips   25/26: knees   27/28: ankles
 */
import { computeAngleFromLandmarks, landmarksVisible } from "../angleCalculator";

export const SQUAT_CONFIG = {
  id: "squat",
  name: "Squats",
  description: "Compound lower-body exercise targeting quads, glutes, and hamstrings",
  muscleGroups: ["Quadriceps", "Glutes", "Hamstrings"],
  difficulty: "Beginner",
  icon: "🦵",
  caloriesPerRep: 0.32,
  met: 5.0,

  primaryAngle: {
    left:  [23, 25, 27], // hip → knee → ankle
    right: [24, 26, 28],
  },

  downThreshold: 100,
  upThreshold: 155,
  repDirection: "standard", // angle decreases going down

  requiredLandmarks: [11, 12, 23, 24, 25, 26, 27, 28],
};

/**
 * Evaluate squat form for a single frame.
 * @param {Array} landmarks - 33 MediaPipe landmarks
 * @returns {{ good: boolean, feedback: string }}
 */
export function checkSquatForm(landmarks) {
  if (!landmarksVisible(landmarks, SQUAT_CONFIG.requiredLandmarks, 0.4)) {
    return { good: true, feedback: "Position yourself fully in frame" };
  }

  // ── Back angle: shoulder → hip → knee ──
  const backL = computeAngleFromLandmarks(landmarks, 11, 23, 25);
  const backR = computeAngleFromLandmarks(landmarks, 12, 24, 26);
  const backAngle = (backL + backR) / 2;

  if (backAngle > 0 && backAngle < 35) {
    return { good: false, feedback: "Keep your chest up" };
  }

  // ── Knee cave: knee drifting inward past ankle ──
  const lKnee  = landmarks[25];
  const lAnkle = landmarks[27];
  const rKnee  = landmarks[26];
  const rAnkle = landmarks[28];

  const kneeAngle =
    (computeAngleFromLandmarks(landmarks, 23, 25, 27) +
     computeAngleFromLandmarks(landmarks, 24, 26, 28)) / 2;

  if (lKnee && lAnkle && rKnee && rAnkle && kneeAngle < 130) {
    const leftInward  = lKnee.x - lAnkle.x;
    const rightInward = rAnkle.x - rKnee.x;

    if (leftInward > 0.05 || rightInward > 0.05) {
      return { good: false, feedback: "Push your knees outward" };
    }
  }

  return { good: true, feedback: "Great form!" };
}
