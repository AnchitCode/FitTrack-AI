const express = require("express");
const { body } = require("express-validator");
const auth = require("../middleware/authMiddleware");
const asyncHandler = require("../middleware/asyncHandler");
const { addFood, getTodayFood, getFoodHistory, searchFoods } = require("../controllers/foodController");

const router = express.Router();

router.post(
  "/add",
  auth,
  [
    body("foodId").optional().isString(),
    body("foodName").optional().isString().trim().isLength({ min: 1, max: 200 }),
    body("quantity").isNumeric(),
    body("calories").optional().isNumeric(),
    body("date").optional().isISO8601(),
  ],
  asyncHandler(addFood)
);

router.get("/search", auth, asyncHandler(searchFoods));
router.get("/today", auth, asyncHandler(getTodayFood));
router.get("/history", auth, asyncHandler(getFoodHistory));

module.exports = router;
