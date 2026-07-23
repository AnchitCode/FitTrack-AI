const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema(
  {
    foodName: { type: String, required: true, trim: true, index: true },
    caloriesPer100g: { type: Number, required: true, min: 0 },
    protein: { type: Number, required: true, min: 0 },
    carbs: { type: Number, required: true, min: 0 },
    fat: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

foodSchema.index({ foodName: "text" });

module.exports = mongoose.model("Food", foodSchema, "foods");
