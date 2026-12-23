const { getAllSchemes } = require('../services/schemeRepository');
const SavedScheme = require('../models/SavedScheme');
const EligibilityAssessment = require('../models/EligibilityAssessment');
const { isDbConnected } = require('../config/db');
const { isGeminiConfigured } = require('../config/env');

async function getDashboardStats(req, res, next) {
  try {
    const schemes = await getAllSchemes();
    const byCategory = {};
    for (const s of schemes) {
      byCategory[s.category] = (byCategory[s.category] || 0) + 1;
    }

    let savedSchemes = 0;
    let completedChecks = 0;

    if (isDbConnected() && req.user?.id) {
      savedSchemes = await SavedScheme.countDocuments({ userId: req.user.id });
      completedChecks = await EligibilityAssessment.countDocuments({ userId: req.user.id });
    } else if (isDbConnected()) {
      completedChecks = await EligibilityAssessment.countDocuments({});
    }

    return res.json({
      availableSchemes: schemes.length,
      centralSchemes: schemes.filter((s) => s.governmentLevel === 'Central').length,
      maharashtraSchemes: schemes.filter((s) => s.governmentLevel === 'Maharashtra').length,
      savedSchemes,
      completedChecks,
      byCategory,
      aiMode: isGeminiConfigured() ? 'live' : 'demo',
      dbConnected: isDbConnected(),
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getDashboardStats };
