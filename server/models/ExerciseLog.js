const mongoose = require('mongoose');

const exerciseLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    programId: { type: mongoose.Schema.Types.ObjectId, ref: 'ExerciseProgram', required: true },
    programName: { type: String, required: true },
    durationMinutes: { type: Number, required: true, min: 1 },
    completed: { type: Boolean, default: true },
    notes: { type: String, maxlength: 500, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ExerciseLog', exerciseLogSchema);
