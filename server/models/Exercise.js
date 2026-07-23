const mongoose = require("mongoose");

const exerciseSchema = new mongoose.Schema(
  {
    activityName: { type: String, required: true, trim: true, index: true },
    met: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      required: true,
      enum: ["cardio", "strength", "sports", "mobility", "other"],
      index: true,
    },
  },
  { timestamps: true }
);

exerciseSchema.index({ activityName: "text" });

module.exports = mongoose.model("Exercise", exerciseSchema, "exercises");
