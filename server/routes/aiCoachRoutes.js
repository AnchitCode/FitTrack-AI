const express = require("express");
const router = express.Router();
const {
  getAIStatus,
  explainReview,
  generateProposal,
  getProposals,
  getProposalById,
  previewProposal,
  approveProposal,
  rejectProposal
} = require("../controllers/aiCoachController");

const authMiddleware = require("../middleware/authMiddleware");
const requireAIAccess = require("../middleware/aiAccessMiddleware");
const { aiRateLimiter } = require("../middleware/aiRateLimiter");

router.use(authMiddleware);

router.get("/status", getAIStatus);
router.post("/explain", requireAIAccess, aiRateLimiter('explain'), explainReview);
router.post("/proposals/generate", requireAIAccess, aiRateLimiter('generate'), generateProposal);
router.get("/proposals", requireAIAccess, getProposals);
router.get("/proposals/:id", requireAIAccess, getProposalById);
router.post("/proposals/:id/preview", requireAIAccess, previewProposal);
router.post("/proposals/:id/approve", requireAIAccess, approveProposal);
router.post("/proposals/:id/reject", requireAIAccess, rejectProposal);

module.exports = router;
