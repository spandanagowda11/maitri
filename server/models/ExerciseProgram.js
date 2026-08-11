const mongoose = require('mongoose');

const exerciseProgramSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['cardio', 'strength', 'flexibility', 'zero-gravity-mobility'],
      required: true,
    },
    description: { type: String, required: true },
    durationMinutes: { type: Number, required: true, min: 1 },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], required: true },
    instructions: { type: [String], required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ExerciseProgram', exerciseProgramSchema);
