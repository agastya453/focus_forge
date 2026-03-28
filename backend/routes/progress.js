const express = require('express');
const router = express.Router();
const { getProgress, getWeeklySummary } = require('../controllers/progressController');

router.get('/', getProgress);
router.get('/weekly-summary', getWeeklySummary);

module.exports = router;
