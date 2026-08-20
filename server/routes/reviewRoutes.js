const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const reviewController = require("../controllers/reviewController");

router.use(auth);

router.get("/latest", reviewController.getLatestReview);
router.get("/history", reviewController.getReviewHistory);
router.post("/generate-next-week", reviewController.generateNextWeek);

module.exports = router;
