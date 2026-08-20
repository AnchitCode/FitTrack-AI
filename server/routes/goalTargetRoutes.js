const express = require("express");
const auth = require("../middleware/authMiddleware");
const asyncHandler = require("../middleware/asyncHandler");
const { getActiveGoalTarget, generateGoalTarget, getGoalProgress } = require("../controllers/goalTargetController");

const router = express.Router();

router.get("/active", auth, asyncHandler(getActiveGoalTarget));
router.post("/generate", auth, asyncHandler(generateGoalTarget));
router.get("/progress", auth, asyncHandler(getGoalProgress));

module.exports = router;
