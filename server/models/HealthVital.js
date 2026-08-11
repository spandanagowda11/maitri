const mongoose = require('mongoose');

const healthVitalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    heartRate: { type: Number, min: 20, max: 250, required: true },
    sleepHours: { type: Number, min: 0, max: 24, required: true },
    stressLevel: { type: Number, min: 1, max: 10, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('HealthVital', healthVitalSchema);
