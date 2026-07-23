/**
 * Canvas Skeleton Renderer
 *
 * Draws pose landmarks and skeleton connections on a canvas overlay
 * using the FitTrackAI neon design system colours.
 * Coordinates are mirrored on X-axis for selfie (front-camera) view.
 */

// ── Skeleton topology ───────────────────────────────
const CONNECTIONS = [
  // Torso
  [11, 12], // shoulders
  [11, 23], // left shoulder → hip
  [12, 24], // right shoulder → hip
  [23, 24], // hips
  // Left arm
  [11, 13], [13, 15],
  // Right arm
  [12, 14], [14, 16],
  // Left leg
  [23, 25], [25, 27],
  // Right leg
  [24, 26], [26, 28],
];

const KEY_JOINTS = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

// ── Theme colours ───────────────────────────────────
const GOOD = {
  line: "rgba(79, 209, 255, 0.55)",   // neon-blue
  glow: "rgba(34, 197, 94, 0.7)",     // neon-green
  ring: "#4FD1FF",
};

const BAD = {
  line: "rgba(251, 113, 133, 0.55)",  // neon-pink
  glow: "rgba(251, 113, 133, 0.7)",
  ring: "#FB7185",
};

const JOINT_FILL = "rgba(255, 255, 255, 0.9)";
const MIN_VISIBILITY = 0.45;

// ── Public API ──────────────────────────────────────

/**
 * Draw the full pose skeleton on a 2D canvas context.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array} landmarks - 33 normalised MediaPipe landmarks
 * @param {number} w        - Canvas width  (px)
 * @param {number} h        - Canvas height (px)
 * @param {boolean} formGood
 */
export function drawSkeleton(ctx, landmarks, w, h, formGood) {
  if (!landmarks || landmarks.length === 0) return;

  const palette = formGood ? GOOD : BAD;

  // ── Draw connections ──
  ctx.strokeStyle = palette.line;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";

  for (const [i, j] of CONNECTIONS) {
    const a = landmarks[i];
    const b = landmarks[j];
    if (!a || !b) continue;
    if ((a.visibility ?? 0) < MIN_VISIBILITY || (b.visibility ?? 0) < MIN_VISIBILITY) continue;

    ctx.beginPath();
    ctx.moveTo((1 - a.x) * w, a.y * h);
    ctx.lineTo((1 - b.x) * w, b.y * h);
    ctx.stroke();
  }

  // ── Draw key joints ──
  for (const i of KEY_JOINTS) {
    const lm = landmarks[i];
    if (!lm || (lm.visibility ?? 0) < MIN_VISIBILITY) continue;

    const x = (1 - lm.x) * w;
    const y = lm.y * h;

    // Outer glow
    ctx.save();
    ctx.shadowColor = palette.glow;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = "transparent";
    ctx.fill();
    ctx.restore();

    // Inner circle
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = JOINT_FILL;
    ctx.strokeStyle = palette.ring;
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
  }
}
