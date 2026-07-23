const express = require("express");
const router = express.Router();
const {
  explainReview,
  generateProposal,
  getProposals,
  getProposalById,
  previewProposal,
  approveProposal,
  rejectProposal
} = require("../controllers/aiCoachController");

const { authMiddleware } = require("../middleware/authMiddleware");
const { aiRateLimiter } = require("../middleware/aiRateLimiter");

router.use(authMiddleware);

router.post("/explain", aiRateLimiter('explain'), explainReview);
router.post("/proposals/generate", aiRateLimiter('generate'), generateProposal);
router.get("/proposals", getProposals);
router.get("/proposals/:id", getProposalById);
router.post("/proposals/:id/preview", previewProposal);
router.post("/proposals/:id/approve", approveProposal);
router.post("/proposals/:id/reject", rejectProposal);

module.exports = router;
