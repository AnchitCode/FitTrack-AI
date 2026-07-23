const express = require("express");
const { body } = require("express-validator");
const auth = require("../middleware/authMiddleware");
const asyncHandler = require("../middleware/asyncHandler");
const { addActivity, getTodayActivity, getActivityHistory, searchExercises } = require("../controllers/activityController");

const router = express.Router();

router.post(
  "/add",
  auth,
  [
    body("exerciseId").optional().isString(),
    body("activityType").optional().isString().trim().isLength({ min: 1, max: 120 }),
    body("duration").isNumeric(),
    body("caloriesBurned").optional().isNumeric(),
    body("met").optional().isNumeric(),
    body("date").optional().isISO8601(),
  ],
  asyncHandler(addActivity)
);

router.get("/search", auth, asyncHandler(searchExercises));
router.get("/today", auth, asyncHandler(getTodayActivity));
router.get("/history", auth, asyncHandler(getActivityHistory));

module.exports = router;
