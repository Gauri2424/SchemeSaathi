const express = require('express');
const { listSchemes, getCategories, getScheme } = require('../controllers/schemeController');

const router = express.Router();

// IMPORTANT: /categories must come before /:id so Express doesn't treat "categories" as an ID
router.get('/categories', getCategories);
router.get('/', listSchemes);
router.get('/:id', getScheme);

module.exports = router;
