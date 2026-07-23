/**
 * unitConversion.js — Phase 3B
 *
 * Pure-function utilities for converting between metric and imperial units.
 * Used by the onboarding wizard and fitness profile API.
 *
 * All functions guard against null/NaN/Infinity and return null on invalid input.
 */

const { safeRound } = require("./safeMath");

// ── Weight ──

/** Convert pounds to kilograms. */
function lbsToKg(lbs) {
  if (lbs == null || !isFinite(lbs)) return null;
  return safeRound(lbs * 0.45359237, 1);
}

/** Convert kilograms to pounds. */
function kgToLbs(kg) {
  if (kg == null || !isFinite(kg)) return null;
  return safeRound(kg / 0.45359237, 1);
}

// ── Height ──

/** Convert feet + inches to centimeters. */
function feetInchesToCm(feet, inches = 0) {
  if (feet == null || !isFinite(feet)) return null;
  if (inches == null || !isFinite(inches)) inches = 0;
  const totalInches = feet * 12 + inches;
  return safeRound(totalInches * 2.54, 1);
}

/** Convert centimeters to { feet, inches }. */
function cmToFeetInches(cm) {
  if (cm == null || !isFinite(cm)) return null;
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = safeRound(totalInches % 12, 0);
  return { feet, inches };
}

/** Convert inches to centimeters. */
function inchesToCm(inches) {
  if (inches == null || !isFinite(inches)) return null;
  return safeRound(inches * 2.54, 1);
}

/** Convert centimeters to inches. */
function cmToInches(cm) {
  if (cm == null || !isFinite(cm)) return null;
  return safeRound(cm / 2.54, 1);
}

module.exports = {
  lbsToKg,
  kgToLbs,
  feetInchesToCm,
  cmToFeetInches,
  inchesToCm,
  cmToInches,
};
