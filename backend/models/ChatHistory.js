const mongoose = require('mongoose');

const chatHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    sessionId: { type: String, default: 'guest', index: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    message: { type: String, required: true },
    language: { type: String, enum: ['en', 'hi', 'mr'], default: 'en' },
    mode: { type: String, enum: ['live', 'demo'], default: 'demo' },
    sources: [
      {
        name: String,
        url: String,
        schemeId: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('ChatHistory', chatHistorySchema);
