const mongoose = require("mongoose");

const weightLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    weight: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("WeightLog", weightLogSchema);
