const mongoose = require('mongoose');

const stressReliefSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['breathing', 'meditation', 'ambient-sound'], required: true },
    durationMinutes: { type: Number, required: true, min: 0 },
    notes: { type: String, maxlength: 500, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StressReliefSession', stressReliefSessionSchema);
