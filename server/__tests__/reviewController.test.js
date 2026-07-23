const reviewController = require("../controllers/reviewController");
const { generateLatestReview } = require("../services/reviewEngine");
const WeeklyReview = require("../models/WeeklyReview");

jest.mock("../services/reviewEngine");
jest.mock("../models/WeeklyReview");

describe("reviewController", () => {
  let req, res, next;

  beforeEach(() => {
    jest.clearAllMocks();
    req = {
      user: { id: "u1" },
      query: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
  });

  describe("getLatestReview", () => {
    it("returns 200 with structured insufficient_data when no active plan", async () => {
      generateLatestReview.mockResolvedValue({ success: false, message: "No active plan found to review." });
      await reviewController.getLatestReview(req, res, next);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        review: null,
        status: "insufficient_data",
        reason: "no_completed_week_data"
      });
    });

    it("returns 200 with review when successful", async () => {
      generateLatestReview.mockResolvedValue({ success: true, review: { _id: "r1" } });
      await reviewController.getLatestReview(req, res, next);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ _id: "r1" });
    });
  });

  describe("getReviewHistory", () => {
    it("History pagination and invalid pagination (negative page)", async () => {
      req.query = { page: "-1", limit: "10" };
      await reviewController.getReviewHistory(req, res, next);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid pagination parameters." });
    });

    it("History pagination and invalid pagination (over limit)", async () => {
      req.query = { page: "1", limit: "100" };
      await reviewController.getReviewHistory(req, res, next);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid pagination parameters." });
    });

    it("returns paginated history successfully", async () => {
      req.query = { page: "2", limit: "10" };

      const mockSkip = jest.fn().mockReturnThis();
      const mockLimit = jest.fn().mockResolvedValue([{ _id: "r1" }, { _id: "r2" }]);
      const mockSort = jest.fn().mockReturnValue({ skip: mockSkip, limit: mockLimit });

      WeeklyReview.find.mockReturnValue({ sort: mockSort });
      WeeklyReview.countDocuments.mockResolvedValue(12);

      await reviewController.getReviewHistory(req, res, next);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        reviews: [{ _id: "r1" }, { _id: "r2" }],
        pagination: {
          page: 2,
          limit: 10,
          total: 12,
          totalPages: 2
        }
      });
    });
  });
});
