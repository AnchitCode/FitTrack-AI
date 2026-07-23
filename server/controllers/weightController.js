const { validationResult } = require("express-validator");
const WeightLog = require("../models/WeightLog");

async function updateWeight(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { weight, date } = req.body;
  const log = await WeightLog.create({
    userId: req.user.id,
    weight,
    date: date ? new Date(date) : new Date(),
  });

  return res.status(201).json({ log });
}

async function getWeightHistory(req, res) {
  const days = Math.min(Math.max(Number(req.query.days) || 180, 1), 3650);
  const since = new Date();
  since.setDate(since.getDate() - days);

  const logs = await WeightLog.find({ userId: req.user.id, date: { $gte: since } }).sort({ date: 1 });
  return res.json({ logs, since, days });
}

module.exports = { updateWeight, getWeightHistory };
