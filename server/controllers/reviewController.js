/**
 * reviewController.js — Phase 3G
 */

const { generateLatestReview } = require("../services/reviewEngine");
const WeeklyReview = require("../models/WeeklyReview");

exports.getLatestReview = async (req, res, next) => {
  try {
    const result = await generateLatestReview(req.user.id);
    if (!result.success) {
      return res.status(200).json({
        review: null,
        status: "insufficient_data",
        reason: "no_completed_week_data"
      });
    }
    res.status(200).json(result.review);
  } catch (err) {
    next(err);
  }
};

exports.getReviewHistory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    // Validate pagination
    if (page < 1 || limit < 1 || limit > 50) {
      return res.status(400).json({ message: "Invalid pagination parameters." });
    }

    const skip = (page - 1) * limit;

    const reviews = await WeeklyReview.find({ userId: req.user.id })
      .sort({ weekStart: -1 })
      .skip(skip)
      .limit(limit);

    const total = await WeeklyReview.countDocuments({ userId: req.user.id });

    res.status(200).json({
      reviews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};
