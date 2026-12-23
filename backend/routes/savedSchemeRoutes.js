const express = require('express');
const { getSaved, saveScheme, removeSaved } = require('../controllers/savedSchemeController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, getSaved);
router.post('/', requireAuth, saveScheme);
router.delete('/:id', requireAuth, removeSaved);

module.exports = router;
