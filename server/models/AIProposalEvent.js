const mongoose = require("mongoose");

const aiProposalEventSchema = new mongoose.Schema({
  proposalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "AIProposal",
    required: false, // For generation_failed it might not exist yet if it failed before DB insert
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true
  },
  eventType: {
    type: String,
    enum: [
      "GENERATION_STARTED",
      "GENERATION_COMPLETED",
      "GENERATION_FAILED",
      "VALIDATION_FAILED",
      "APPROVED",
      "REJECTED",
      "EXPIRED",
      "STALE",
      "RESTORED"
    ],
    required: true
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: '180d' // Automatically drop audit logs older than 6 months
  }
});

module.exports = mongoose.model("AIProposalEvent", aiProposalEventSchema);
