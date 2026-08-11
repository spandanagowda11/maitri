const MoodLog = require('../models/MoodLog');
const HealthVital = require('../models/HealthVital');
const JournalEntry = require('../models/JournalEntry');
const ExerciseLog = require('../models/ExerciseLog');
const StressReliefSession = require('../models/StressReliefSession');

const startOfDay = (offset = 0) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - offset);
  return d;
};

const getSummary = async (req, res, next) => {
  try {
    const userId = req.userId;

    const latestMood = await MoodLog.findOne({ userId }).sort({ timestamp: -1 }).lean();
    const latestVital = await HealthVital.findOne({ userId }).sort({ timestamp: -1 }).lean();
    const journalCount = await JournalEntry.countDocuments({ userId });
    const totalSessions = await StressReliefSession.countDocuments({ userId });

    let streak = 0;
    const logs = await ExerciseLog.find({ userId })
      .select('timestamp')
      .sort({ timestamp: -1 })
      .lean();
    const days = new Set();
    logs.forEach((l) => {
      const d = new Date(l.timestamp);
      days.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    });
    const today = new Date();
    let cursor = new Date(today);
    for (let i = 0; i < 1000; i++) {
      const key = `${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`;
      if (days.has(key)) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        if (i === 0) cursor.setDate(cursor.getDate() - 1);
        break;
      }
    }

    const moodTrend = await MoodLog.find({ userId, timestamp: { $gte: startOfDay(13) } })
      .select('emotion timestamp source')
      .sort({ timestamp: 1 })
      .lean();
    const vitalsTrend = await HealthVital.find({ userId, timestamp: { $gte: startOfDay(13) } })
      .select('heartRate sleepHours stressLevel timestamp')
      .sort({ timestamp: 1 })
      .lean();

    res.json({
      summary: {
        latestMood,
        latestVital,
        journalCount,
        exerciseStreak: streak,
        totalStressReliefSessions: totalSessions,
        moodTrend,
        vitalsTrend,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getSummary };
