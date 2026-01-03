const express = require('express');
const router = express.Router();
const { createFollowup, getFollowups, updateFollowup } = require('../controllers/followupController');
const { authenticate } = require('../middleware/auth');

router.post('/', authenticate, createFollowup);
router.get('/', authenticate, getFollowups);
router.put('/:id', authenticate, updateFollowup);

module.exports = router;

