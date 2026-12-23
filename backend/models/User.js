const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    preferredLanguage: { type: String, enum: ['en', 'hi', 'mr'], default: 'en' },
    state: { type: String, default: 'Maharashtra', trim: true },
    district: { type: String, default: '', trim: true },
    ageRange: { type: String, default: '', trim: true },
    occupation: { type: String, default: '', trim: true },
    educationLevel: { type: String, default: '', trim: true },
    notifications: {
      schemeAlerts: { type: Boolean, default: true },
      deadlineReminders: { type: Boolean, default: true },
      documentTips: { type: Boolean, default: true },
    },
    privacy: {
      saveRecentViews: { type: Boolean, default: true },
      anonymizeAiQueries: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
