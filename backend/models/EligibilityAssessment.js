const mongoose = require('mongoose');

const eligibilityAssessmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    schemeId: { type: String, required: true, index: true },
    schemeName: { type: String, required: true },
    status: {
      type: String,
      enum: ['Likely Eligible', 'More Information Required', 'Likely Not Eligible'],
      required: true,
    },
    answers: { type: mongoose.Schema.Types.Mixed, default: {} },
    satisfied: [String],
    notSatisfied: [String],
    missing: [String],
    explanation: { type: String, default: '' },
    officialReference: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EligibilityAssessment', eligibilityAssessmentSchema);
