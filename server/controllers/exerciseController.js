const ExerciseProgram = require('../models/ExerciseProgram');

const listPrograms = async (req, res, next) => {
  try {
    const { category, difficulty } = req.query;
    const query = {};
    if (category && ['cardio', 'strength', 'flexibility', 'zero-gravity-mobility'].includes(category)) {
      query.category = category;
    }
    if (difficulty && ['beginner', 'intermediate', 'advanced'].includes(difficulty)) {
      query.difficulty = difficulty;
    }
    const programs = await ExerciseProgram.find(query).sort({ category: 1, name: 1 });
    res.json({ programs });
  } catch (err) {
    next(err);
  }
};

const getProgram = async (req, res, next) => {
  try {
    const program = await ExerciseProgram.findById(req.params.id);
    if (!program) {
      return res.status(404).json({ message: 'Exercise program not found' });
    }
    res.json({ program });
  } catch (err) {
    next(err);
  }
};

module.exports = { listPrograms, getProgram };
