const mongoose = require('mongoose');

const documentChecklistSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    schemeId: { type: String, required: true, index: true },
    docId: { type: String, required: true },
    status: { type: String, enum: ['available', 'pending'], default: 'pending' },
  },
  { timestamps: true }
);

documentChecklistSchema.index({ userId: 1, schemeId: 1, docId: 1 }, { unique: true });

module.exports = mongoose.model('DocumentChecklist', documentChecklistSchema);
