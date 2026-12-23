const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    whereToObtain: { type: String, default: '' },
    mandatory: { type: Boolean, default: true },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, enum: ['boolean', 'number'], default: 'boolean' },
    required: { type: Boolean, default: false },
    expectFalse: { type: Boolean, default: false },
    min: { type: Number },
    max: { type: Number },
  },
  { _id: false }
);

const schemeSchema = new mongoose.Schema(
  {
    schemeId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    localTitle: {
      en: String,
      hi: String,
      mr: String,
    },
    governmentLevel: { type: String, enum: ['Central', 'Maharashtra'], required: true, index: true },
    department: { type: String, required: true },
    category: { type: String, required: true, index: true },
    shortBenefit: { type: String, default: '' },
    description: { type: String, required: true },
    descriptionHi: { type: String, default: '' },
    descriptionMr: { type: String, default: '' },
    targetBeneficiaries: [String],
    tags: [String],
    eligibilityRules: {
      states: [String],
      genders: [String],
      occupations: [String],
      residence: [String],
      educationLevels: [String],
      minAge: { type: Number, default: null },
      maxAge: { type: Number, default: null },
      maxIncome: { type: Number, default: null },
      criteriaList: [String],
    },
    eligibilityQuestions: [questionSchema],
    requiredDocuments: [documentSchema],
    applicationSteps: [String],
    importantInstructions: [String],
    limitations: [String],
    deadlines: { type: String, default: '' },
    helpline: { type: String, default: '' },
    officialApplicationUrl: { type: String, required: true },
    officialSourceUrl: { type: String, required: true },
    lastVerifiedDate: { type: String, required: true },
  },
  { timestamps: true }
);

schemeSchema.index({ name: 'text', description: 'text', category: 'text', tags: 'text' });

module.exports = mongoose.model('Scheme', schemeSchema);
