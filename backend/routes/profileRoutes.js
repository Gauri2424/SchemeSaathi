const express = require('express');
const { getProfile, updateProfile, deleteAccount } = require('../controllers/profileController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, getProfile);
router.put('/', requireAuth, updateProfile);
router.delete('/', requireAuth, deleteAccount);

module.exports = router;
