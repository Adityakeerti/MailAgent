/**
 * In-memory token store.
 *
 * Key   → sessionId (UUID v4, set as a cookie / returned to client)
 * Value → Google OAuth2 token object { access_token, refresh_token, expiry_date, ... }
 *
 * ⚠️  Tokens are lost on server restart — acceptable for a prototype.
 *     Replace this with Redis or a DB in production.
 */

const store = new Map();

/**
 * Save tokens for a session.
 * @param {string} sessionId
 * @param {object} tokens  — raw token object from googleapis
 */
function setTokens(sessionId, tokens) {
  store.set(sessionId, tokens);
}

/**
 * Retrieve tokens for a session.
 * @param {string} sessionId
 * @returns {object|undefined}
 */
function getTokens(sessionId) {
  return store.get(sessionId);
}

/**
 * Delete tokens (e.g. on logout).
 * @param {string} sessionId
 */
function deleteTokens(sessionId) {
  store.delete(sessionId);
}

/**
 * Check if a session exists.
 * @param {string} sessionId
 * @returns {boolean}
 */
function hasSession(sessionId) {
  return store.has(sessionId);
}

module.exports = { setTokens, getTokens, deleteTokens, hasSession };
