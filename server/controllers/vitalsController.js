const HealthVital = require('../models/HealthVital');

const listVitals = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 100, 500);
    const vitals = await HealthVital.find({ userId: req.userId })
      .sort({ timestamp: -1 })
      .limit(limit);
    res.json({ vitals: vitals.reverse() });
  } catch (err) {
    next(err);
  }
};

const createVital = async (req, res, next) => {
  try {
    const { heartRate, sleepHours, stressLevel } = req.body;
    if (typeof heartRate !== 'number' || heartRate < 20 || heartRate > 250) {
      return res.status(400).json({ message: 'heartRate must be between 20 and 250 bpm' });
    }
    if (typeof sleepHours !== 'number' || sleepHours < 0 || sleepHours > 24) {
      return res.status(400).json({ message: 'sleepHours must be between 0 and 24' });
    }
    if (typeof stressLevel !== 'number' || stressLevel < 1 || stressLevel > 10) {
      return res.status(400).json({ message: 'stressLevel must be between 1 and 10' });
    }

    const vital = await HealthVital.create({ userId: req.userId, heartRate, sleepHours, stressLevel });
    res.status(201).json({ vital });
  } catch (err) {
    next(err);
  }
};

module.exports = { listVitals, createVital };
