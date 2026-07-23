const { validationResult } = require("express-validator");
const FoodLog = require("../models/FoodLog");
const Food = require("../models/Food");
const { getDayRange } = require("../services/dateUtils");

async function addFood(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { foodId, foodName, quantity, calories, date } = req.body;

  // New preferred path: compute from dataset food + grams
  let resolvedFoodName = foodName;
  let computedCalories = calories;
  let macros = { protein: 0, carbs: 0, fat: 0 };

  if (foodId) {
    const food = await Food.findById(foodId);
    if (!food) return res.status(404).json({ message: "Food not found." });

    const grams = Number(quantity);
    if (!Number.isFinite(grams) || grams <= 0) {
      return res.status(400).json({ message: "Quantity must be grams > 0." });
    }

    const factor = grams / 100;
    resolvedFoodName = food.foodName;
    computedCalories = Math.round(food.caloriesPer100g * factor);
    macros = {
      protein: Number((food.protein * factor).toFixed(1)),
      carbs: Number((food.carbs * factor).toFixed(1)),
      fat: Number((food.fat * factor).toFixed(1)),
    };
  }

  if (!resolvedFoodName) return res.status(400).json({ message: "foodName is required." });
  if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
    return res.status(400).json({ message: "quantity must be > 0." });
  }
  if (!Number.isFinite(Number(computedCalories)) || Number(computedCalories) < 0) {
    return res.status(400).json({ message: "calories must be >= 0." });
  }

  const log = await FoodLog.create({
    userId: req.user.id,
    foodId: foodId || undefined,
    foodName: resolvedFoodName,
    quantity: Number(quantity),
    calories: Number(computedCalories),
    macros,
    date: date ? new Date(date) : new Date(),
  });

  return res.status(201).json({ log });
}

async function getTodayFood(req, res) {
  const { start, end } = getDayRange(new Date());
  const logs = await FoodLog.find({ userId: req.user.id, date: { $gte: start, $lte: end } }).sort({
    date: -1,
  });

  const totalCalories = logs.reduce((sum, l) => sum + (l.calories || 0), 0);
  return res.json({ logs, totalCalories, start, end });
}

async function getFoodHistory(req, res) {
  const days = Math.min(Math.max(Number(req.query.days) || 30, 1), 365);
  const since = new Date();
  since.setDate(since.getDate() - days);

  const logs = await FoodLog.find({ userId: req.user.id, date: { $gte: since } }).sort({ date: -1 });
  return res.json({ logs, since, days });
}

async function searchFoods(req, res) {
  const q = String(req.query.q || "").trim();
  if (!q) return res.json({ foods: [] });

  const foods = await Food.find(
    { $text: { $search: q } },
    { score: { $meta: "textScore" }, foodName: 1, caloriesPer100g: 1, protein: 1, carbs: 1, fat: 1 }
  )
    .sort({ score: { $meta: "textScore" } })
    .limit(12);

  return res.json({ foods });
}

module.exports = { addFood, getTodayFood, getFoodHistory, searchFoods };
