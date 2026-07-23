/**
 * unitConversion.js — Phase 3B (Client-side)
 *
 * Pure-function utilities for metric/imperial conversion in the UI.
 */

export function lbsToKg(lbs) {
  if (lbs == null || !isFinite(lbs)) return null;
  return Math.round(lbs * 0.45359237 * 10) / 10;
}

export function kgToLbs(kg) {
  if (kg == null || !isFinite(kg)) return null;
  return Math.round((kg / 0.45359237) * 10) / 10;
}

export function feetInchesToCm(feet, inches = 0) {
  if (feet == null || !isFinite(feet)) return null;
  if (inches == null || !isFinite(inches)) inches = 0;
  const totalInches = feet * 12 + inches;
  return Math.round(totalInches * 2.54 * 10) / 10;
}

export function cmToFeetInches(cm) {
  if (cm == null || !isFinite(cm)) return null;
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return { feet, inches };
}
