const express = require("express");
const { body } = require("express-validator");
const auth = require("../middleware/authMiddleware");
const asyncHandler = require("../middleware/asyncHandler");
const { updateWeight, getWeightHistory } = require("../controllers/weightController");

const router = express.Router();

router.post(
  "/update",
  auth,
  [body("weight").isNumeric(), body("date").optional().isISO8601()],
  asyncHandler(updateWeight)
);

router.get("/history", auth, asyncHandler(getWeightHistory));

module.exports = router;
