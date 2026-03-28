const { createOAuth2Client } = require('../config/googleClient');
const { getTokens } = require('../utils/tokenStore');
const { fetchEmails } = require('../services/gmailService');
const { classifyEmails } = require('../services/classifier');

/**
 * GET /api/emails/classify
 *
 * Required header: session-id  (returned from /auth/callback)
 *
 * Response:
 * {
 *   "total": 42,
 *   "summary": { "on_campus": 2, "off_campus": 5, "held_for_review": 3, "spam": 32 },
 *   "on_campus":       [ { id, subject, from, snippet }, ... ],
 *   "off_campus":      [ ... ],
 *   "held_for_review": [ ... ],
 *   "spam":            [ ... ]
 * }
 */
async function classifyUserEmails(req, res, next) {
  const sessionId = req.headers['session-id'];

  // ── Validate session ────────────────────────────────────────────────────────
  if (!sessionId) {
    return res.status(401).json({
      error: 'Missing session-id header',
      hint: 'Authenticate first via GET /auth/google, then include the returned sessionId as a header.',
    });
  }

  const tokens = getTokens(sessionId);
  if (!tokens) {
    return res.status(401).json({
      error: 'Invalid or expired session',
      hint: 'Re-authenticate via GET /auth/google',
    });
  }

  // ── Build auth client ───────────────────────────────────────────────────────
  const oauth2Client = createOAuth2Client();
  oauth2Client.setCredentials(tokens);

  // Automatically refresh the access token if expired
  oauth2Client.on('tokens', (newTokens) => {
    const { setTokens } = require('../utils/tokenStore');
    setTokens(sessionId, { ...tokens, ...newTokens });
    console.log(`[EMAIL] Token refreshed for session: ${sessionId}`);
  });

  // ── Fetch & classify ────────────────────────────────────────────────────────
  try {
    const maxResults = parseInt(req.query.limit, 10) || 50;

    console.log(`[EMAIL] Fetching up to ${maxResults} emails for session: ${sessionId}`);
    const emails = await fetchEmails(oauth2Client, maxResults);

    const classified = classifyEmails(emails);

    const total = emails.length;
    const summary = {
      on_campus:       classified.on_campus.length,
      off_campus:      classified.off_campus.length,
      held_for_review: classified.held_for_review.length,
      spam:            classified.spam.length,
    };

    console.log(`[EMAIL] Classified ${total} emails:`, summary);

    res.json({
      total,
      summary,
      ...classified,
    });
  } catch (err) {
    if (err.code === 401 || err.response?.status === 401) {
      return res.status(401).json({
        error: 'Google token expired or revoked',
        hint: 'Re-authenticate via GET /auth/google',
      });
    }
    next(err);
  }
}

module.exports = { classifyUserEmails };
