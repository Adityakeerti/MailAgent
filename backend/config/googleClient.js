const { google } = require('googleapis');

/**
 * Creates and returns a fresh OAuth2 client configured from environment variables.
 * Call this function each time you need a client — callers set credentials on it.
 *
 * Required env vars:
 *   GOOGLE_CLIENT_ID
 *   GOOGLE_CLIENT_SECRET
 *   REDIRECT_URI  (e.g. http://localhost:3000/auth/callback)
 */
function createOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.REDIRECT_URI,
  );
}

/**
 * The Gmail read-only scope.
 * Add more scopes here if the app grows, but never request more than needed.
 */
const SCOPES = ['https://www.googleapis.com/auth/gmail.readonly'];

module.exports = { createOAuth2Client, SCOPES };
