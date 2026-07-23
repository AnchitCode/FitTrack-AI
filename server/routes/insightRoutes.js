const express = require("express");
const auth = require("../middleware/authMiddleware");
const asyncHandler = require("../middleware/asyncHandler");
const { getSummary } = require("../controllers/insightController");

const router = express.Router();

router.get("/summary", auth, asyncHandler(getSummary));

module.exports = router;
