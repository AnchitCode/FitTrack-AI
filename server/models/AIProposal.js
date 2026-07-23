const mongoose = require("mongoose");

const aiProposalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  reviewId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  reviewCalculationVersion: {
    type: String, // e.g. "1.0"
    default: null
  },
  reviewGeneratedAt: {
    type: Date,
    default: null
  },

  // Source tracking for staleness
  workoutPlanId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  workoutPlanVersion: {
    type: Number,
    default: null
  },
  nutritionTargetId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  nutritionTargetVersion: {
    type: Number,
    default: null
  },
  profileUpdatedAt: {
    type: Date,
    required: true
  },

  // Idempotency Keys and Active Lock
  generationRequestId: {
    type: String,
    required: true
  },
  approvalRequestId: {
    type: String,
    default: null
  },
  activeGenerationKey: {
    type: String,
    default: undefined
  },

  // Leases
  ownerRequestId: {
    type: String,
    default: null
  },
  leaseExpiresAt: {
    type: Date,
    default: null
  },

  // Applied State tracking
  appliedResourceType: {
    type: String,
    enum: ["workoutPlan", "nutritionTarget", null],
    default: null
  },
  appliedResourceId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  },
  appliedVersion: {
    type: Number,
    default: null
  },

  expiresAt: {
    type: Date,
    required: true
  },

  proposalType: {
    type: String,
    enum: ["workout_adjustment", "nutrition_recalculation"],
    required: true
  },

  explanation: {
    summary: { type: String, maxlength: 500 },
    positives: {
      type: [String],
      validate: [
        {
          validator: function (v) { return v.length <= 3; },
          message: 'positives array can have at most 3 items.'
        },
        {
          validator: function (v) { return v.every(str => typeof str === 'string' && str.length <= 250); },
          message: 'positives items must be strings of max 250 characters.'
        }
      ]
    },
    concerns: {
      type: [String],
      validate: [
        {
          validator: function (v) { return v.length <= 3; },
          message: 'concerns array can have at most 3 items.'
        },
        {
          validator: function (v) { return v.every(str => typeof str === 'string' && str.length <= 250); },
          message: 'concerns items must be strings of max 250 characters.'
        }
      ]
    },
    nextStep: { type: String, maxlength: 300 },
    disclaimer: { type: String, maxlength: 250 }
  },

  proposedChanges: [{
    operation: {
      type: String,
      enum: [
        "REPLACE_EXERCISE",
        "ADJUST_SETS",
        "ADJUST_REPS",
        "MOVE_WORKOUT_DAY",
        "REPEAT_PLAN_WEEK",
        "TRIGGER_NUTRITION_RECALCULATION"
      ],
      required: true
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    }
  }],

  status: {
    type: String,
    enum: [
      "generating",
      "pending",
      "approved",
      "rejected",
      "failed_generation",
      "failed_validation",
      "stale",
      "expired",
      "superseded"
    ],
    default: "generating"
  },

  providerMetadata: {
    requestId: { type: String, default: null },
    responseHash: { type: String, default: null },
    latencyMs: { type: Number, default: null },
    tokenUsage: { type: Number, default: null },
    resultStatus: { type: String, default: null } // e.g. success, timeout, quota_exceeded
  },

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Unique generation request per user to prevent duplicate retries firing off.
aiProposalSchema.index({ userId: 1, generationRequestId: 1 }, { unique: true });

// Unique active generation key to prevent multiple active generations per user/review/type
aiProposalSchema.index(
  { activeGenerationKey: 1 },
  { unique: true, partialFilterExpression: { activeGenerationKey: { $type: "string" } } }
);

aiProposalSchema.pre('save', function (next) {
  this.updatedAt = Date.now();

  if (this.isModified('status')) {
    const terminalStates = [
      "approved",
      "rejected",
      "expired",
      "stale",
      "failed_generation",
      "failed_validation",
      "superseded"
    ];
    if (terminalStates.includes(this.status)) {
      this.activeGenerationKey = undefined;
    }
  }

  next();
});

module.exports = mongoose.model("AIProposal", aiProposalSchema);
