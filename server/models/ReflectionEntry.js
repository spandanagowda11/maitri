const mongoose = require('mongoose');

const reflectionEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    prompt: { type: String, required: true },
    response: { type: String, required: true, maxlength: 10000 },
    moodBefore: {
      type: String,
      enum: ['happy', 'sad', 'stressed', 'calm', 'neutral', 'anxious', ''],
      default: '',
    },
    moodAfter: {
      type: String,
      enum: ['happy', 'sad', 'stressed', 'calm', 'neutral', 'anxious', ''],
      default: '',
    },
    isPrivate: { type: Boolean, default: true },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ReflectionEntry', reflectionEntrySchema);
