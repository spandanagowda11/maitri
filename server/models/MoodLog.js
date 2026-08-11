const mongoose = require('mongoose');

const moodLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    emotion: {
      type: String,
      enum: ['happy', 'sad', 'stressed', 'calm', 'neutral', 'anxious'],
      required: true,
    },
    confidenceScore: { type: Number, min: 0, max: 1, default: null },
    source: { type: String, enum: ['webcam', 'self-report'], default: 'self-report' },
    note: { type: String, maxlength: 500, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MoodLog', moodLogSchema);
