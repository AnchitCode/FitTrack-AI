const express = require("express");
const auth = require("../middleware/authMiddleware");
const asyncHandler = require("../middleware/asyncHandler");
const { getCoachToday } = require("../controllers/coachController");

const router = express.Router();

router.get("/today", auth, asyncHandler(getCoachToday));

module.exports = router;
