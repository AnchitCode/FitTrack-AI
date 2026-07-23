const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const User = require("../models/User");
const ActivityLog = require("../models/ActivityLog");
const WeightLog = require("../models/WeightLog");

function signToken(user) {
  return jwt.sign({ id: user._id.toString(), email: user.email }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}

async function register(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const messages = errors.array().map(err => {
        if (err.path === 'email') return 'Invalid email format';
        if (err.path === 'password') return 'Password must be at least 6 characters';
        if (err.path === 'name') return 'Name must be between 2 and 80 characters';
        return err.msg;
      });
      return res.status(400).json({ message: messages[0], errors: errors.array() });
    }

    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "This email is already registered. Please sign in instead." });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: passwordHash });

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt },
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Register error:", err);
    return res.status(500).json({ message: "Registration failed. Please try again." });
  }
}

async function login(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const messages = errors.array().map(err => {
        if (err.path === 'email') return 'Invalid email format';
        if (err.path === 'password') return 'Password is required';
        return err.msg;
      });
      return res.status(400).json({ message: messages[0], errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Email or password is incorrect." });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Email or password is incorrect." });

    const token = signToken(user);
    return res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt },
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Login error:", err);
    return res.status(500).json({ message: "Login failed. Please try again." });
  }
}

async function getProfile(req, res) {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });

    // Compute fitness stats
    const now = new Date();

    // Workout streak: consecutive days with at least 1 session going backwards from today
    const activities = await ActivityLog.find({ userId }).sort({ date: -1 }).limit(365);
    let workoutStreak = 0;
    let lastDateChecked = null;
    for (const activity of activities) {
      const activityDate = new Date(activity.date);
      activityDate.setHours(0, 0, 0, 0);

      if (lastDateChecked === null) {
        lastDateChecked = new Date(now);
        lastDateChecked.setHours(0, 0, 0, 0);
        // Only start streak from today if there's activity today
        if (activityDate.getTime() !== lastDateChecked.getTime()) {
          break;
        }
        workoutStreak = 1;
      } else {
        lastDateChecked.setDate(lastDateChecked.getDate() - 1);
        if (activityDate.getTime() === lastDateChecked.getTime()) {
          workoutStreak++;
        } else {
          break;
        }
      }
    }

    // Total sessions logged
    const totalSessions = await ActivityLog.countDocuments({ userId });

    // Weight progress (last 30 days)
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const weights = await WeightLog.find({ userId, date: { $gte: thirtyDaysAgo } }).sort({ date: 1 });
    let weightProgress = 0;
    if (weights.length >= 2) {
      const startWeight = weights[0].weight;
      const endWeight = weights[weights.length - 1].weight;
      weightProgress = Number((endWeight - startWeight).toFixed(1));
    }

    // Current weight
    const latestWeight = await WeightLog.findOne({ userId }).sort({ date: -1 });
    const currentWeight = latestWeight ? latestWeight.weight : null;

    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
      stats: {
        workoutStreak,
        totalSessions,
        weightProgress,
        currentWeight,
      },
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Get profile error:", err);
    return res.status(500).json({ message: "Failed to load profile." });
  }
}

module.exports = { register, login, getProfile };
