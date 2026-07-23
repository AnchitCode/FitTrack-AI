/**
 * 3D Angle Computation via Vector Dot Product
 *
 * Given three 3D landmark points A, B, C (where B is the joint),
 * computes the angle at B using:
 *   cos(θ) = (BA · BC) / (|BA| × |BC|)
 */

/**
 * Compute the angle (in degrees) at vertex B formed by rays BA and BC.
 * @param {{ x: number, y: number, z: number }} a - First point
 * @param {{ x: number, y: number, z: number }} b - Vertex (the joint)
 * @param {{ x: number, y: number, z: number }} c - Third point
 * @returns {number} Angle in degrees (0–180)
 */
export function computeAngle(a, b, c) {
  const ba = { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
  const bc = { x: c.x - b.x, y: c.y - b.y, z: c.z - b.z };

  const dot = ba.x * bc.x + ba.y * bc.y + ba.z * bc.z;
  const magBA = Math.sqrt(ba.x ** 2 + ba.y ** 2 + ba.z ** 2);
  const magBC = Math.sqrt(bc.x ** 2 + bc.y ** 2 + bc.z ** 2);

  // Guard against division by zero (degenerate landmarks)
  if (magBA === 0 || magBC === 0) return 0;

  // Clamp to [-1, 1] to prevent NaN from floating-point drift
  const cosAngle = Math.max(-1, Math.min(1, dot / (magBA * magBC)));
  return Math.acos(cosAngle) * (180 / Math.PI);
}

/**
 * Compute angle from a landmarks array using landmark indices.
 * @param {Array<{ x: number, y: number, z: number }>} landmarks
 * @param {number} indexA - Index of first point
 * @param {number} indexB - Index of vertex (joint)
 * @param {number} indexC - Index of third point
 * @returns {number} Angle in degrees (0 if any landmark missing)
 */
export function computeAngleFromLandmarks(landmarks, indexA, indexB, indexC) {
  const a = landmarks[indexA];
  const b = landmarks[indexB];
  const c = landmarks[indexC];

  if (!a || !b || !c) return 0;

  return computeAngle(a, b, c);
}

/**
 * Average two bilateral angles (left and right sides).
 * If either is 0 (invalid), returns the valid one.
 * @param {number} angleLeft
 * @param {number} angleRight
 * @returns {number}
 */
export function averageAngles(angleLeft, angleRight) {
  if (angleLeft === 0 && angleRight === 0) return 0;
  if (angleLeft === 0) return angleRight;
  if (angleRight === 0) return angleLeft;
  return (angleLeft + angleRight) / 2;
}

/**
 * Check whether key landmarks have sufficient visibility confidence.
 * Skips form checks / rep counting when the person is partially out of frame.
 * @param {Array} landmarks
 * @param {number[]} indices - Landmark indices to verify
 * @param {number} [threshold=0.5] - Minimum visibility (0–1)
 * @returns {boolean}
 */
export function landmarksVisible(landmarks, indices, threshold = 0.5) {
  if (!landmarks || landmarks.length === 0) return false;
  return indices.every((i) => {
    const lm = landmarks[i];
    return lm && (lm.visibility ?? 0) >= threshold;
  });
}
