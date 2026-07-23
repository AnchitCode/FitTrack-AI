const mongoose = require("mongoose");

const foodLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    foodId: { type: mongoose.Schema.Types.ObjectId, ref: "Food", index: true },
    foodName: { type: String, required: true, trim: true, maxlength: 200 },
    quantity: { type: Number, required: true, min: 0 }, // grams
    calories: { type: Number, required: true, min: 0 },
    macros: {
      protein: { type: Number, min: 0, default: 0 },
      carbs: { type: Number, min: 0, default: 0 },
      fat: { type: Number, min: 0, default: 0 },
    },
    date: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("FoodLog", foodLogSchema);
