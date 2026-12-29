const SavedScheme = require('../models/SavedScheme');
const { isDbConnected } = require('../config/db');
const { getSchemeById } = require('../services/schemeRepository');
const { cleanString } = require('../utils/sanitize');

async function getSaved(req, res, next) {
  try {
    if (!isDbConnected()) {
      return res.json({ saved: [], mode: 'demo' });
    }
    const items = await SavedScheme.find({ userId: req.user.id }).sort({ savedAt: -1 }).lean();
    return res.json({ saved: items });
  } catch (err) {
    return next(err);
  }
}

async function saveScheme(req, res, next) {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({ message: 'Unable to save right now. Please try again later.' });
    }
    const schemeId = cleanString(req.body.schemeId || '', 60);
    const scheme = await getSchemeById(schemeId);
    if (!scheme) return res.status(404).json({ message: 'Scheme not found.' });

    const doc = await SavedScheme.findOneAndUpdate(
      { userId: req.user.id, schemeId },
      { $setOnInsert: { userId: req.user.id, schemeId, savedAt: new Date() } },
      { new: true, upsert: true }
    );
    return res.status(201).json({ saved: doc });
  } catch (err) {
    return next(err);
  }
}

async function removeSaved(req, res, next) {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({ message: 'Service temporarily unavailable. Please try again later.' });
    }
    const schemeId = cleanString(req.params.id || '', 60);
    await SavedScheme.deleteOne({ userId: req.user.id, schemeId });
    return res.json({ removed: true, schemeId });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getSaved, saveScheme, removeSaved };
