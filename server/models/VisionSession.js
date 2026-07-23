const mongoose = require("mongoose");

const visionSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    exerciseType: {
      type: String,
      required: true,
      enum: ["squat", "pushup", "bicep-curl", "lunge"],
      index: true,
    },
    totalReps: { type: Number, required: true, min: 0 },
    goodFormReps: { type: Number, required: true, min: 0 },
    badFormReps: { type: Number, required: true, min: 0 },
    formAccuracy: { type: Number, min: 0, max: 100 },
    sets: [
      {
        reps: { type: Number, required: true },
        goodFormReps: { type: Number, required: true, default: 0 },
        badFormReps: { type: Number, required: true, default: 0 },
        formAccuracy: { type: Number, default: null },
      },
    ],
    durationSeconds: { type: Number, required: true, min: 0 },
    caloriesBurned: { type: Number, required: true, min: 0 },
    completedAt: { type: Date, required: true },
    // ── Phase 3A: Client-generated UUID for idempotent saves ──
    // Optional to maintain backward compatibility with existing records.
    // New saves require this field (enforced at the controller level).
    sessionRequestId: { type: String },
  },
  { timestamps: true }
);

// Compound index for efficient user + time range queries
visionSessionSchema.index({ userId: 1, completedAt: -1 });
visionSessionSchema.index({ userId: 1, exerciseType: 1, completedAt: -1 });

// Idempotency: one session per user per requestId (sparse — old docs without the field are excluded)
visionSessionSchema.index(
  { userId: 1, sessionRequestId: 1 },
  { unique: true, sparse: true }
);

module.exports = mongoose.model("VisionSession", visionSessionSchema);
