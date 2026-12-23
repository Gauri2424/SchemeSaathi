const express = require('express');
const { findSchemes, checkEligibility, explainScheme, chat } = require('../controllers/aiController');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/find-schemes', optionalAuth, findSchemes);
router.post('/check-eligibility', optionalAuth, checkEligibility);
router.post('/explain-scheme', optionalAuth, explainScheme);
router.post('/chat', optionalAuth, chat);

module.exports = router;
