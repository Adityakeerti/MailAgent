const { v4: uuidv4 } = require('uuid');
const { createOAuth2Client, SCOPES } = require('../config/googleClient');
const { setTokens } = require('../utils/tokenStore');

/**
 * GET /auth/google
 * Redirects the user to Google's OAuth consent screen.
 */
async function getGoogleAuthUrl(req, res, next) {
  try {
    const oauth2Client = createOAuth2Client();

    const url = oauth2Client.generateAuthUrl({
      access_type: 'offline',   // request refresh_token
      prompt: 'consent',        // always show consent screen (needed to get refresh_token every time)
      scope: SCOPES,
    });

    console.log('[AUTH] Redirecting to Google OAuth...');
    res.redirect(url);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /auth/callback
 * Google redirects here after the user grants permission.
 * Exchanges the one-time code for access + refresh tokens.
 * Returns a sessionId the client must include as a header on future requests.
 */
async function handleCallback(req, res, next) {
  const { code, error } = req.query;

  if (error) {
    return res.status(400).json({
      error: 'OAuth error',
      detail: error,
    });
  }

  if (!code) {
    return res.status(400).json({ error: 'Missing authorization code' });
  }

  try {
    const oauth2Client = createOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);

    const sessionId = uuidv4();
    setTokens(sessionId, tokens);

    console.log(`[AUTH] Token stored for session: ${sessionId}`);

    // Redirect to the React frontend with sessionId as a query param.
    // The frontend reads it from the URL and stores it in localStorage.
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/dashboard?sessionId=${sessionId}`);
  } catch (err) {
    console.error('[AUTH] Token exchange failed:', err.message);
    next(err);
  }
}

module.exports = { getGoogleAuthUrl, handleCallback };
