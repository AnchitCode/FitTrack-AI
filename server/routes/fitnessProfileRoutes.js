const express = require("express");
const auth = require("../middleware/authMiddleware");
const asyncHandler = require("../middleware/asyncHandler");
const {
  getProfile,
  updateProfile,
  completeOnboarding,
} = require("../controllers/fitnessProfileController");

const router = express.Router();

// GET /api/fitness-profile — get or create profile
router.get("/", auth, asyncHandler(getProfile));

// PATCH /api/fitness-profile — partial save (any step)
router.patch("/", auth, asyncHandler(updateProfile));

// POST /api/fitness-profile/complete — finalize onboarding
router.post("/complete", auth, asyncHandler(completeOnboarding));

module.exports = router;
