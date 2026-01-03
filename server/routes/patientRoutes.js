const express = require('express');
const router = express.Router();
const { getPatients, getPatientById } = require('../controllers/patientController');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, getPatients);
router.get('/:id', authenticate, getPatientById);

module.exports = router;

