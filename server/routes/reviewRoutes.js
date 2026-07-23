const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const reviewController = require("../controllers/reviewController");

router.use(auth);

router.get("/latest", reviewController.getLatestReview);
router.get("/history", reviewController.getReviewHistory);

module.exports = router;
