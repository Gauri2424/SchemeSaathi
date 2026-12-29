const User = require('../models/User');
const SavedScheme = require('../models/SavedScheme');
const EligibilityAssessment = require('../models/EligibilityAssessment');
const DocumentChecklist = require('../models/DocumentChecklist');
const ChatHistory = require('../models/ChatHistory');
const { isDbConnected } = require('../config/db');
const { publicUser } = require('./authController');
const { cleanString, normalizeLanguage } = require('../utils/sanitize');

async function getProfile(req, res, next) {
  try {
    if (!isDbConnected()) return res.status(503).json({ message: 'Account service is temporarily unavailable.' });
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json({ user: publicUser(user) });
  } catch (err) {
    return next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    if (!isDbConnected()) return res.status(503).json({ message: 'Account service is temporarily unavailable.' });
    const allowed = {};
    if (req.body.name) allowed.name = cleanString(req.body.name, 100);
    if (req.body.state) allowed.state = cleanString(req.body.state, 80);
    if (req.body.district !== undefined) allowed.district = cleanString(req.body.district, 80);
    if (req.body.ageRange !== undefined) allowed.ageRange = cleanString(req.body.ageRange, 30);
    if (req.body.occupation !== undefined) allowed.occupation = cleanString(req.body.occupation, 60);
    if (req.body.educationLevel !== undefined) allowed.educationLevel = cleanString(req.body.educationLevel, 60);
    if (req.body.preferredLanguage) allowed.preferredLanguage = normalizeLanguage(req.body.preferredLanguage);
    if (req.body.notifications && typeof req.body.notifications === 'object') {
      allowed.notifications = {
        schemeAlerts: Boolean(req.body.notifications.schemeAlerts),
        deadlineReminders: Boolean(req.body.notifications.deadlineReminders),
        documentTips: Boolean(req.body.notifications.documentTips),
      };
    }
    if (req.body.privacy && typeof req.body.privacy === 'object') {
      allowed.privacy = {
        saveRecentViews: Boolean(req.body.privacy.saveRecentViews),
        anonymizeAiQueries: Boolean(req.body.privacy.anonymizeAiQueries),
      };
    }

    const user = await User.findByIdAndUpdate(req.user.id, { $set: allowed }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json({ user: publicUser(user) });
  } catch (err) {
    return next(err);
  }
}

async function deleteAccount(req, res, next) {
  try {
    if (!isDbConnected()) return res.status(503).json({ message: 'Account service is temporarily unavailable.' });
    const userId = req.user.id;
    await Promise.all([
      SavedScheme.deleteMany({ userId }),
      EligibilityAssessment.deleteMany({ userId }),
      DocumentChecklist.deleteMany({ userId }),
      ChatHistory.deleteMany({ userId }),
      User.findByIdAndDelete(userId),
    ]);
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getProfile, updateProfile, deleteAccount };
