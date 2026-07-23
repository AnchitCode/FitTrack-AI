/**
 * fitnessProfileController.js — Phase 3B
 *
 * Handles CRUD for the user's fitness profile and onboarding wizard.
 *
 * Endpoints:
 *   GET    /api/fitness-profile       → get or create profile
 *   PATCH  /api/fitness-profile       → partial save (any step)
 *   POST   /api/fitness-profile/complete → mark onboarding as completed
 *
 * Rules:
 *   - Profile is created lazily on first GET (status: "not_started")
 *   - PATCH sets status to "in_progress" if currently "not_started"
 *   - POST /complete validates required fields, sets status to "completed"
 *   - Phase 3B does NOT generate nutrition targets or workout plans
 *   - Adults-only gate: age < 18 is stored but flagged for later phases
 */

const UserFitnessProfile = require("../models/UserFitnessProfile");
const { lbsToKg, feetInchesToCm } = require("../services/unitConversion");

// Fields that can be patched via the onboarding wizard
const PATCHABLE_FIELDS = [
  "fitnessGoal",
  "dateOfBirth",
  "gender",
  "heightCm",
  "baselineWeightKg",
  "targetWeightKg",
  "activityLevel",
  "availableWorkoutDays",
  "healthConditions",
  "healthNotes",
  "timezone",
];

// Required fields to complete onboarding
const REQUIRED_FOR_COMPLETION = [
  "fitnessGoal",
  "dateOfBirth",
  "gender",
  "heightCm",
  "baselineWeightKg",
  "activityLevel",
  "availableWorkoutDays",
];

/**
 * GET /api/fitness-profile
 * Returns the user's fitness profile. Creates one if it doesn't exist.
 */
async function getProfile(req, res) {
  let profile = await UserFitnessProfile.findOne({ userId: req.user.id });

  if (!profile) {
    profile = await UserFitnessProfile.create({
      userId: req.user.id,
      onboarding: { status: "not_started", currentStep: null },
    });
  }

  return res.json({ profile });
}

/**
 * PATCH /api/fitness-profile
 * Partially update the profile. Accepts any subset of patchable fields.
 * Optionally accepts `currentStep` to track wizard progress.
 * Handles unit conversion if client sends imperial units.
 */
async function updateProfile(req, res) {
  let profile = await UserFitnessProfile.findOne({ userId: req.user.id });

  if (!profile) {
    profile = await UserFitnessProfile.create({
      userId: req.user.id,
      onboarding: { status: "not_started", currentStep: null },
    });
  }

  // Extract patchable fields from request body
  const updates = {};
  for (const field of PATCHABLE_FIELDS) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  // ── Unit conversion support ──
  // If client sends heightFeet/heightInches, convert to cm
  if (req.body.heightFeet != null) {
    const cm = feetInchesToCm(Number(req.body.heightFeet), Number(req.body.heightInches || 0));
    if (cm != null) updates.heightCm = cm;
  }
  // If client sends baselineWeightLbs, convert to kg
  if (req.body.baselineWeightLbs != null) {
    const kg = lbsToKg(Number(req.body.baselineWeightLbs));
    if (kg != null) updates.baselineWeightKg = kg;
  }
  // If client sends targetWeightLbs, convert to kg
  if (req.body.targetWeightLbs != null) {
    const kg = lbsToKg(Number(req.body.targetWeightLbs));
    if (kg != null) updates.targetWeightKg = kg;
  }

  // Validate availableWorkoutDays
  if (updates.availableWorkoutDays) {
    const validDays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
    if (!Array.isArray(updates.availableWorkoutDays)) {
      return res.status(400).json({ message: "availableWorkoutDays must be an array." });
    }
    const invalid = updates.availableWorkoutDays.filter(d => !validDays.includes(d));
    if (invalid.length > 0) {
      return res.status(400).json({ message: `Invalid workout days: ${invalid.join(", ")}` });
    }
  }

  // Validate dateOfBirth format
  if (updates.dateOfBirth != null) {
    const dob = new Date(updates.dateOfBirth);
    if (isNaN(dob.getTime())) {
      return res.status(400).json({ message: "Invalid date of birth." });
    }
    updates.dateOfBirth = dob;
  }

  // Apply updates
  Object.assign(profile, updates);

  // Track onboarding progress
  if (profile.onboarding.status === "not_started") {
    profile.onboarding.status = "in_progress";
  }
  if (req.body.currentStep) {
    profile.onboarding.currentStep = req.body.currentStep;
  }

  await profile.save();
  return res.json({ profile });
}

/**
 * POST /api/fitness-profile/complete
 * Validates that all required fields are filled and marks onboarding as completed.
 * Does NOT generate plans — that happens in Phase 3C/3D.
 */
async function completeOnboarding(req, res) {
  const profile = await UserFitnessProfile.findOne({ userId: req.user.id });

  if (!profile) {
    return res.status(404).json({ message: "Fitness profile not found. Please start onboarding first." });
  }

  if (profile.onboarding.status === "completed") {
    return res.json({ profile, message: "Onboarding already completed." });
  }

  // Validate required fields
  const missing = [];
  for (const field of REQUIRED_FOR_COMPLETION) {
    const value = profile[field];
    if (value == null || (Array.isArray(value) && value.length === 0) || value === "") {
      missing.push(field);
    }
  }

  if (missing.length > 0) {
    return res.status(400).json({
      message: "Cannot complete onboarding. Missing required fields.",
      missingFields: missing,
    });
  }

  // Mark completed
  profile.onboarding.status = "completed";
  profile.onboarding.currentStep = null;
  profile.onboarding.completedAt = new Date();

  await profile.save();

  return res.json({
    profile,
    message: "Onboarding completed successfully.",
    isAdult: profile.isAdult,
  });
}

module.exports = { getProfile, updateProfile, completeOnboarding };
