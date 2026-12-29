const DocumentChecklist = require('../models/DocumentChecklist');
const { isDbConnected } = require('../config/db');
const { getSchemeById } = require('../services/schemeRepository');
const { cleanString } = require('../utils/sanitize');

async function getDocuments(req, res, next) {
  try {
    const schemeId = cleanString(req.params.schemeId || '', 60);
    const scheme = await getSchemeById(schemeId);
    if (!scheme) return res.status(404).json({ message: 'Scheme not found.' });

    let statusMap = {};
    if (isDbConnected() && req.user?.id) {
      const records = await DocumentChecklist.find({ userId: req.user.id, schemeId }).lean();
      for (const r of records) statusMap[r.docId] = r.status;
    }

    const documents = (scheme.requiredDocuments || []).map((doc) => ({
      ...doc,
      status: statusMap[doc.id] || 'pending',
    }));

    return res.json({ schemeId, documents });
  } catch (err) {
    return next(err);
  }
}

async function updateDocumentStatus(req, res, next) {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({ message: 'Unable to sync checklist right now. Your changes stay saved on this device.' });
    }
    const docId = cleanString(req.params.id || '', 80);
    const schemeId = cleanString(req.body.schemeId || '', 60);
    const status = req.body.status === 'available' ? 'available' : 'pending';

    if (!docId || !schemeId) {
      return res.status(400).json({ message: 'schemeId and document id are required.' });
    }

    const doc = await DocumentChecklist.findOneAndUpdate(
      { userId: req.user.id, schemeId, docId },
      { $set: { status } },
      { new: true, upsert: true }
    );

    return res.json({ document: doc });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getDocuments, updateDocumentStatus };
