/**
 * Lunge Exercise Validator
 *
 * Primary angle : Hip → Knee → Ankle (front leg — auto-detected)
 * Down threshold: ≤ 105°
 * Up threshold  : ≥ 150°
 *
 * Front leg detection: whichever knee is more bent (smaller angle) is the front leg.
 *
 * Landmark indices:
 *   11/12: shoulders   23/24: hips   25/26: knees   27/28: ankles
 */
import { computeAngleFromLandmarks, landmarksVisible } from "../angleCalculator";

export const LUNGE_CONFIG = {
  id: "lunge",
  name: "Lunges",
  description: "Unilateral lower-body exercise for legs and balance",
  muscleGroups: ["Quadriceps", "Glutes", "Hamstrings"],
  difficulty: "Intermediate",
  icon: "🏃",
  caloriesPerRep: 0.28,
  met: 4.0,

  primaryAngle: {
    left:  [23, 25, 27], // hip → knee → ankle
    right: [24, 26, 28],
  },

  downThreshold: 105,
  upThreshold: 150,
  repDirection: "standard",

  requiredLandmarks: [11, 12, 23, 24, 25, 26, 27, 28],
};

/**
 * Evaluate lunge form for a single frame.
 * @param {Array} landmarks
 * @returns {{ good: boolean, feedback: string }}
 */
export function checkLungeForm(landmarks) {
  if (!landmarksVisible(landmarks, LUNGE_CONFIG.requiredLandmarks, 0.4)) {
    return { good: true, feedback: "Position yourself fully in frame" };
  }

  // ── Torso uprightness: shoulder-midpoint vs hip-midpoint lean ──
  const lSh = landmarks[11];
  const rSh = landmarks[12];
  const lHip = landmarks[23];
  const rHip = landmarks[24];

  if (lSh && rSh && lHip && rHip) {
    const shMidX  = (lSh.x + rSh.x) / 2;
    const shMidY  = (lSh.y + rSh.y) / 2;
    const hipMidX = (lHip.x + rHip.x) / 2;
    const hipMidY = (lHip.y + rHip.y) / 2;

    const lean = Math.abs(shMidX - hipMidX);
    const torsoH = Math.abs(shMidY - hipMidY);

    if (torsoH > 0 && lean / torsoH > 0.3) {
      return { good: false, feedback: "Keep your torso upright" };
    }
  }

  // ── Front knee past toes check ──
  // Find the front leg (more bent knee)
  const kneeAngleL = computeAngleFromLandmarks(landmarks, 23, 25, 27);
  const kneeAngleR = computeAngleFromLandmarks(landmarks, 24, 26, 28);
  const frontIsLeft = kneeAngleL <= kneeAngleR;

  const frontKnee  = frontIsLeft ? landmarks[25] : landmarks[26];
  const frontAnkle = frontIsLeft ? landmarks[27] : landmarks[28];

  if (frontKnee && frontAnkle) {
    // In normalised coords, "past toes" means knee.y > ankle.y significantly
    // (since y increases downward, knee above ankle is fine, knee far below is suspect)
    // We actually check horizontal overshoot relative to leg length.
    const kneeBend = frontIsLeft ? kneeAngleL : kneeAngleR;
    if (kneeBend < 110) {
      // Only warn when deep in lunge
      const dx = Math.abs(frontKnee.x - frontAnkle.x);
      const legLen = Math.abs(frontKnee.y - frontAnkle.y);
      if (legLen > 0 && dx / legLen > 0.6) {
        return { good: false, feedback: "Don't let your knee pass your toes" };
      }
    }
  }

  return { good: true, feedback: "Great form!" };
}
