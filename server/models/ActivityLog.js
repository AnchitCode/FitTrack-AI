const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    exerciseId: { type: mongoose.Schema.Types.ObjectId, ref: "Exercise", index: true },
    activityType: { type: String, required: true, trim: true, maxlength: 120 },
    met: { type: Number, min: 0, default: 0 },
    duration: { type: Number, required: true, min: 0 }, // minutes
    caloriesBurned: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true, index: true },
    // AI Vision Trainer fields (Phase 1)
    source: { type: String, enum: ["manual", "ai-vision"], default: "manual" },
    visionSessionId: { type: mongoose.Schema.Types.ObjectId, ref: "VisionSession" },
    reps: { type: Number, min: 0 },
    formAccuracy: { type: Number, min: 0, max: 100 },
  },
  { timestamps: true }
);

// Phase 3A: Prevent duplicate AI Vision → ActivityLog bridge entries.
// partialFilterExpression: only applies when visionSessionId is a real ObjectId,
// so manual logs (no visionSessionId) are never constrained.
activityLogSchema.index(
  { userId: 1, visionSessionId: 1 },
  { unique: true, partialFilterExpression: { visionSessionId: { $type: "objectId" } } }
);

module.exports = mongoose.model("ActivityLog", activityLogSchema);
