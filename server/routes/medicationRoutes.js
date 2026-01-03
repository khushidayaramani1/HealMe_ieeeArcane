const express = require('express');
const router = express.Router();
const { createMedication, getMedications } = require('../controllers/medicationController');
const { authenticate } = require('../middleware/auth');

router.post('/', authenticate, createMedication);
router.get('/', authenticate, getMedications);

module.exports = router;

