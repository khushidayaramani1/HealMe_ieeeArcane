const express = require('express');
const router = express.Router();
const { createRecord, getRecords } = require('../controllers/recordController');
const { authenticate } = require('../middleware/auth');

router.post('/', authenticate, createRecord);
router.get('/', authenticate, getRecords);

module.exports = router;

