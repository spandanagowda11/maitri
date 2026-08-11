const StressReliefSession = require('../models/StressReliefSession');

const listSessions = async (req, res, next) => {
  try {
    const sessions = await StressReliefSession.find({ userId: req.userId }).sort({ timestamp: -1 });
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
};

const createSession = async (req, res, next) => {
  try {
    const { type, durationMinutes, notes } = req.body;
    if (!['breathing', 'meditation', 'ambient-sound'].includes(type)) {
      return res.status(400).json({ message: 'Invalid session type' });
    }
    if (typeof durationMinutes !== 'number' || durationMinutes < 0 || durationMinutes > 600) {
      return res.status(400).json({ message: 'durationMinutes must be between 0 and 600' });
    }

    const session = await StressReliefSession.create({
      userId: req.userId,
      type,
      durationMinutes: Math.round(durationMinutes * 100) / 100,
      notes: notes || '',
    });
    res.status(201).json({ session });
  } catch (err) {
    next(err);
  }
};

module.exports = { listSessions, createSession };
