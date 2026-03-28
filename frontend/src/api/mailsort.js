// Backend URL — uses Vite proxy in dev (/auth, /api auto-forwarded to :5000)
// In production, set VITE_API_URL to your deployed backend URL
const API_BASE = import.meta.env.VITE_API_URL || '';

export async function classifyEmails(sessionId, limit = 50) {
  const res = await fetch(`${API_BASE}/api/emails/classify?limit=${limit}`, {
    headers: { 'session-id': sessionId },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export function redirectToGoogleLogin() {
  // Uses Vite proxy → hits http://localhost:5000/auth/google
  window.location.href = '/auth/google';
}

export { API_BASE };
