const express = require('express');
const router = express.Router();
const { classifyUserEmails } = require('../controllers/emailController');

/**
 * GET /api/emails/classify
 *
 * Headers:
 *   session-id: <uuid returned from /auth/callback>
 *
 * Query params:
 *   limit=50  (optional, default 50, max 500)
 */
router.get('/classify', classifyUserEmails);

module.exports = router;
