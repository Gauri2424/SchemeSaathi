const express = require('express');
const { getDashboardStats } = require('../controllers/dashboardController');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', optionalAuth, getDashboardStats);

module.exports = router;
