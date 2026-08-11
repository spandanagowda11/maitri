const ExerciseLog = require('../models/ExerciseLog');
const ExerciseProgram = require('../models/ExerciseProgram');

const listLogs = async (req, res, next) => {
  try {
    const logs = await ExerciseLog.find({ userId: req.userId }).sort({ timestamp: -1 });
    res.json({ logs });
  } catch (err) {
    next(err);
  }
};

const createLog = async (req, res, next) => {
  try {
    const { programId, durationMinutes, completed, notes } = req.body;
    const program = await ExerciseProgram.findById(programId);
    if (!program) {
      return res.status(404).json({ message: 'Exercise program not found' });
    }
    if (typeof durationMinutes !== 'number' || durationMinutes < 1 || durationMinutes > 300) {
      return res.status(400).json({ message: 'durationMinutes must be between 1 and 300' });
    }

    const log = await ExerciseLog.create({
      userId: req.userId,
      programId: program._id,
      programName: program.name,
      durationMinutes: Math.round(durationMinutes),
      completed: completed !== false,
      notes: notes || '',
    });
    res.status(201).json({ log });
  } catch (err) {
    next(err);
  }
};

module.exports = { listLogs, createLog };
