const express = require("express");
const auth = require("../middleware/authMiddleware");
const asyncHandler = require("../middleware/asyncHandler");
const {
  getActivePlan,
  getTodayWorkout,
  getWeekSchedule,
  generatePlan,
  updateDayStatus,
  logPlannedExercise,
  restorePlan
} = require("../controllers/planController");

const router = express.Router();

router.get("/active", auth, asyncHandler(getActivePlan));
router.get("/today", auth, asyncHandler(getTodayWorkout));
router.get("/week", auth, asyncHandler(getWeekSchedule));
router.post("/generate", auth, asyncHandler(generatePlan));
router.post("/update-day-status", auth, asyncHandler(updateDayStatus));
router.post("/log-exercise", auth, asyncHandler(logPlannedExercise));
router.post("/restore/:historicalPlanId", auth, asyncHandler(restorePlan));

module.exports = router;
