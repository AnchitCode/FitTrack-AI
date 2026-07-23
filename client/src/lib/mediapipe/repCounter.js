/**
 * Rep Counter — Finite State Machine
 *
 * Counts exercise repetitions by tracking joint-angle threshold crossings.
 *
 * Standard exercises (squat, pushup, lunge):
 *   angle ↓ below downThreshold → DOWN
 *   angle ↑ above upThreshold   → rep completed
 *
 * Inverted exercises (bicep curl):
 *   angle ↑ above downThreshold → DOWN  (arm extended)
 *   angle ↓ below upThreshold   → rep completed  (arm curled)
 *
 * Form quality is tracked per-rep: if ≥ 60 % of frames during a rep
 * had good form, the rep counts as "good"; otherwise "bad".
 */

/**
 * Create a new rep counter bound to an exercise configuration.
 *
 * @param {{ downThreshold: number, upThreshold: number, repDirection?: string }} config
 * @returns {{ update: Function, getState: Function, reset: Function, getStats: Function }}
 */
export function createRepCounter(config) {
  const { downThreshold, upThreshold, repDirection = "standard" } = config;
  const inverted = repDirection === "inverted";

  // ── Internal state ──
  let phase = "IDLE"; // IDLE → DOWN → (back to IDLE on rep complete)
  let reps = 0;
  let goodFormReps = 0;
  let badFormReps = 0;
  let currentRepFormScores = [];
  let repTimestamps = [];
  let lastAngle = null;

  /** Is the angle in the "bottom" position? */
  function isDown(angle) {
    return inverted ? angle >= downThreshold : angle <= downThreshold;
  }

  /** Is the angle in the "top" (completed) position? */
  function isUp(angle) {
    return inverted ? angle <= upThreshold : angle >= upThreshold;
  }

  /**
   * Feed a new frame reading into the counter.
   * @param {number} angle      - Current primary joint angle (degrees)
   * @param {{ good: boolean }} formResult - Form quality for this frame
   * @returns {Object} Current rep state
   */
  function update(angle, formResult) {
    if (angle === 0) return getState(); // skip invalid / missing readings

    lastAngle = angle;

    switch (phase) {
      case "IDLE":
        if (isDown(angle)) {
          phase = "DOWN";
          currentRepFormScores = [formResult.good ? 1 : 0];
        }
        break;

      case "DOWN":
        currentRepFormScores.push(formResult.good ? 1 : 0);

        if (isUp(angle)) {
          // ── Rep complete ──
          reps++;
          repTimestamps.push(Date.now());

          // Evaluate per-rep form quality
          const avg =
            currentRepFormScores.reduce((a, b) => a + b, 0) /
            currentRepFormScores.length;

          if (avg >= 0.6) {
            goodFormReps++;
          } else {
            badFormReps++;
          }

          currentRepFormScores = [];
          phase = "IDLE";
        }
        break;

      default:
        phase = "IDLE";
    }

    return getState();
  }

  /** Snapshot of current counters. */
  function getState() {
    return {
      reps,
      goodFormReps,
      badFormReps,
      formAccuracy: reps > 0 ? Math.round((goodFormReps / reps) * 100) : 100,
      phase,
      lastAngle,
    };
  }

  /** Reset all counters (e.g. new workout). */
  function reset() {
    phase = "IDLE";
    reps = 0;
    goodFormReps = 0;
    badFormReps = 0;
    currentRepFormScores = [];
    repTimestamps = [];
    lastAngle = null;
  }

  /** Extended stats including rep pacing. */
  function getStats() {
    const avgRepDurationMs =
      repTimestamps.length >= 2
        ? (repTimestamps[repTimestamps.length - 1] - repTimestamps[0]) /
          (repTimestamps.length - 1)
        : 0;

    return { ...getState(), avgRepDurationMs, repTimestamps: [...repTimestamps] };
  }

  return { update, getState, reset, getStats };
}
