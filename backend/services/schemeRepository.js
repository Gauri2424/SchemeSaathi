const Scheme = require('../models/Scheme');
const { isDbConnected } = require('../config/db');
const { VERIFIED_SCHEMES } = require('../data/verifiedSchemes');

/**
 * Unified scheme loader: reads from MongoDB when connected and seeded,
 * otherwise transparently serves verified in-memory records (Demo Mode).
 */
async function getAllSchemes() {
  if (isDbConnected()) {
    const docs = await Scheme.find({}).lean();
    if (docs.length > 0) return docs;
  }
  return VERIFIED_SCHEMES;
}

async function getSchemeById(schemeId) {
  if (isDbConnected()) {
    const doc = await Scheme.findOne({ schemeId }).lean();
    if (doc) return doc;
  }
  return VERIFIED_SCHEMES.find((s) => s.schemeId === schemeId) || null;
}

module.exports = { getAllSchemes, getSchemeById };
