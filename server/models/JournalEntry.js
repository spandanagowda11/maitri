const mongoose = require('mongoose');

const journalEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
    content: { type: String, required: [true, 'Content is required'], maxlength: 10000 },
    moodTag: {
      type: String,
      enum: ['happy', 'sad', 'stressed', 'calm', 'neutral', 'anxious', ''],
      default: '',
    },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('JournalEntry', journalEntrySchema);
