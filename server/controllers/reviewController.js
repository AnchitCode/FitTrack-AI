/**
 * reviewController.js — Enhanced for Lifecycle Upgrade
 *
 * Endpoints:
 *   GET  /api/review/latest            → latest weekly review
 *   GET  /api/review/history           → paginated review history
 *   POST /api/review/generate-next-week → generate next week's plan with adaptations
 */

const { generateLatestReview } = require("../services/reviewEngine");
const { analyzeAndAdapt, applyWorkoutProgression } = require("../services/adaptationEngine");
const { calculateWeekActiveCalorieTargets } = require("../services/activeCalorieEngine");
const { generateWeekSchedule } = require("../services/planEngine");
const { getCurrentWeight } = require("../services/progressService");
const WeeklyReview = require("../models/WeeklyReview");
const WorkoutPlan = require("../models/WorkoutPlan");
const WorkoutPlanWeek = require("../models/WorkoutPlanWeek");
const GoalTarget = require("../models/GoalTarget");
const UserFitnessProfile = require("../models/UserFitnessProfile");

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

/**
 * POST /api/review/generate-next-week
 *
 * After reviewing the current week, generate the next week's plan with adaptations.
 * Only generates ONE week at a time (adaptive weekly planning).
 *
 * Body (optional):
 *   - reviewId: specific review to base adaptations on (defaults to latest)
 */
exports.generateNextWeek = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { reviewId } = req.body || {};

    // 1. Get the review to base adaptations on
    let review;
    if (reviewId) {
      review = await WeeklyReview.findOne({ _id: reviewId, userId });
    } else {
      review = await WeeklyReview.findOne({ userId }).sort({ weekStart: -1 });
    }

    // 2. Get active plan
    const plan = await WorkoutPlan.findOne({ userId, status: "active" });
    if (!plan) {
      return res.status(404).json({ message: "No active workout plan found." });
    }

    const profile = await UserFitnessProfile.findOne({ userId });
    const timezone = profile?.timezone || "UTC";

    // 3. Get goal target
    const goalTarget = await GoalTarget.findOne({ userId, isActive: true });

    // 4. Get recent reviews for trend analysis
    const recentReviews = await WeeklyReview.find({ userId })
      .sort({ weekStart: -1 })
      .limit(4);

    // 5. Analyze and determine adaptations
    const adaptation = analyzeAndAdapt({
      review,
      recentReviews: recentReviews.slice(1), // Exclude current
      goalTarget,
      currentPlan: plan,
    });

    // 6. Determine next week number
    const latestWeek = await WorkoutPlanWeek.findOne({ userId, planId: plan._id })
      .sort({ planWeekNumber: -1 });

    if (latestWeek) {
      const { toLocalDateString } = require("../services/dateUtils");
      const localTodayStr = toLocalDateString(new Date(), timezone);
      
      let lastDay = null;
      if (latestWeek.scheduledDays && latestWeek.scheduledDays.length > 0) {
        const sortedDays = [...latestWeek.scheduledDays].sort((a, b) => a.scheduledDateLocal.localeCompare(b.scheduledDateLocal));
        lastDay = sortedDays[sortedDays.length - 1].scheduledDateLocal;
      }
      
      if (lastDay && localTodayStr < lastDay) {
        return res.status(400).json({ 
          message: "Cannot generate the next week until the current week's scheduled workouts are completed." 
        });
      }
    }

    const nextWeekNum = (latestWeek?.planWeekNumber || 0) + 1;

    // 7. Apply workout progression if needed
    let adjustedDays = plan.days.map(d => d.toObject ? d.toObject() : d);
    if (adaptation.progressionType === "progress" || adaptation.progressionType === "deload") {
      adjustedDays = applyWorkoutProgression(adjustedDays, adaptation.workoutAdjustments);
    }

    // 8. Generate next week schedule
    const schedule = generateWeekSchedule(plan, nextWeekNum, new Date(), timezone);

    // 9. Calculate active calorie targets
    let weightKg = await getCurrentWeight(userId);
    if (!weightKg) weightKg = profile?.baselineWeightKg || 70;

    // Build exercise library map from exerciseLibrary.json
    const exerciseLibrary = require("../data/exerciseLibrary.json");
    const exerciseLibraryMap = {};
    for (const ex of exerciseLibrary.exercises) {
      exerciseLibraryMap[ex.id] = ex;
    }

    // Map scheduled days with plan exercises for calorie calculation
    const enrichedScheduledDays = schedule.scheduledDays.map(sd => {
      const planDay = adjustedDays.find(d => {
        const dId = d._id?.toString ? d._id.toString() : String(d._id);
        return dId === sd.planDayId.toString();
      });
      return {
        ...sd,
        exercises: planDay?.exercises || [],
        isRestDay: planDay?.isRestDay || false,
      };
    });

    const activeCalorieResult = calculateWeekActiveCalorieTargets({
      scheduledDays: enrichedScheduledDays,
      planDays: adjustedDays,
      weightKg,
      exerciseLibraryMap,
    });

    // 10. Apply active calorie targets to scheduled days
    const finalScheduledDays = schedule.scheduledDays.map(sd => {
      const acDay = activeCalorieResult.dailyTargets.find(
        d => d.scheduledDateLocal === sd.scheduledDateLocal
      );
      return {
        ...sd,
        activeCalorieTarget: acDay?.activeCalorieTarget || null,
      };
    });

    // Apply active calorie adjustment from adaptation if needed
    let weeklyActiveCalorieTarget = activeCalorieResult.weeklyTotal;
    if (adaptation.activeCalorieAdjustment?.modifier) {
      const modifier = 1 + adaptation.activeCalorieAdjustment.modifier;
      weeklyActiveCalorieTarget = Math.round(weeklyActiveCalorieTarget * modifier);
      for (const sd of finalScheduledDays) {
        if (sd.activeCalorieTarget != null) {
          sd.activeCalorieTarget = Math.round(sd.activeCalorieTarget * modifier);
        }
      }
    }

    // 11. Check if this week already exists
    const existingWeek = await WorkoutPlanWeek.findOne({
      userId,
      planId: plan._id,
      weekStartDate: schedule.weekStartDate,
    });

    if (existingWeek) {
      return res.status(200).json({
        week: existingWeek,
        adaptation,
        isExisting: true,
        message: "Next week's plan already exists.",
      });
    }

    // 12. Create the new week
    const newWeek = await WorkoutPlanWeek.create({
      userId,
      planId: plan._id,
      planVersion: plan.planVersion,
      weekStartDate: schedule.weekStartDate,
      planWeekNumber: nextWeekNum,
      weeklyActiveCalorieTarget,
      scheduledDays: finalScheduledDays,
    });

    return res.status(201).json({
      week: newWeek,
      adaptation,
      message: `Week ${nextWeekNum} plan generated with ${adaptation.progressionType} adjustments.`,
    });
  } catch (err) {
    next(err);
  }
};
