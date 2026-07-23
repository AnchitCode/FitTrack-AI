/**
 * Safe Math Utilities — Phase 3A
 *
 * Extracted from visionInsightEngine.js for shared use across
 * all services and controllers. Every function guards against
 * NaN, Infinity, null, and zero division.
 */

/**
 * Safe division — returns null if divisor is 0, NaN, or Infinity.
 * @param {number} a - numerator
 * @param {number} b - divisor
 * @returns {number|null}
 */
function safeDivide(a, b) {
  if (b == null || !isFinite(b) || b === 0) return null;
  if (a == null || !isFinite(a)) return null;
  const result = a / b;
  return isFinite(result) ? result : null;
}

/**
 * Safe round — returns null if value is NaN/Infinity/null.
 * @param {number} value
 * @param {number} [decimals=0]
 * @returns {number|null}
 */
function safeRound(value, decimals = 0) {
  if (value == null || !isFinite(value)) return null;
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Safe average of an array — returns null if no valid values.
 * @param {number[]} arr
 * @returns {number|null}
 */
function safeAvg(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return null;
  const valid = arr.filter((v) => v != null && isFinite(v));
  if (valid.length === 0) return null;
  return safeDivide(
    valid.reduce((a, b) => a + b, 0),
    valid.length
  );
}

/**
 * Clamp a number between min and max. Returns null for invalid input.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number|null}
 */
function safeClamp(value, min, max) {
  if (value == null || !isFinite(value)) return null;
  return Math.max(min, Math.min(max, value));
}

module.exports = {
  safeDivide,
  safeRound,
  safeAvg,
  safeClamp,
};
