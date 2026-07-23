const express = require("express");
const { body } = require("express-validator");
const auth = require("../middleware/authMiddleware");
const asyncHandler = require("../middleware/asyncHandler");
const {
  saveSession,
  getHistory,
  getStats,
  getVisionInsights,
} = require("../controllers/visionController");

const router = express.Router();

router.post(
  "/session",
  auth,
  [
    body("exerciseType").isString().trim().notEmpty(),
    body("totalReps").isInt({ min: 0 }),
    body("goodFormReps").isInt({ min: 0 }),
    body("badFormReps").isInt({ min: 0 }),
    body("formAccuracy").isFloat({ min: 0, max: 100 }),
    body("durationSeconds").isInt({ min: 0 }),
    body("caloriesBurned").isFloat({ min: 0 }),
    body("sessionRequestId").isString().trim().notEmpty()
      .withMessage("sessionRequestId is required"),
  ],
  asyncHandler(saveSession)
);

router.get("/history", auth, asyncHandler(getHistory));
router.get("/stats", auth, asyncHandler(getStats));
router.get("/insights", auth, asyncHandler(getVisionInsights));

module.exports = router;
