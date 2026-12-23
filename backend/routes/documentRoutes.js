const express = require('express');
const { getDocuments, updateDocumentStatus } = require('../controllers/documentController');
const { requireAuth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/:schemeId', optionalAuth, getDocuments);
router.patch('/:id/status', requireAuth, updateDocumentStatus);

module.exports = router;
