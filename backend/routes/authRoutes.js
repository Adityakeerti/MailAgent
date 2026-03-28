const express = require('express');
const router = express.Router();
const { getGoogleAuthUrl, handleCallback } = require('../controllers/authController');

// GET /auth/google  → redirects to Google consent screen
router.get('/google', getGoogleAuthUrl);

// GET /auth/callback  → Google redirects here with ?code=...
router.get('/callback', handleCallback);

module.exports = router;
