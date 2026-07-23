const express = require("express");
const auth = require("../middleware/authMiddleware");
const asyncHandler = require("../middleware/asyncHandler");
const {
  getTargets,
  recalculate,
  todayProgress,
} = require("../controllers/nutritionController");

const router = express.Router();

// GET /api/nutrition/targets — active nutrition target
router.get("/targets", auth, asyncHandler(getTargets));

// POST /api/nutrition/recalculate — generate or regenerate target
router.post("/recalculate", auth, asyncHandler(recalculate));

// GET /api/nutrition/today-progress — today's intake vs target
router.get("/today-progress", auth, asyncHandler(todayProgress));

module.exports = router;
