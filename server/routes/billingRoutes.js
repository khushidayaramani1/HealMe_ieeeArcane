const express = require('express');
const router = express.Router();
const { getBilling } = require('../controllers/billingController');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, getBilling);

module.exports = router;

