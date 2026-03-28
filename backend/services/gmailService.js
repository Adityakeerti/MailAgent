const { google } = require('googleapis');

/**
 * Fetches emails from Gmail using an authenticated OAuth2 client.
 *
 * @param {import('googleapis').Auth.OAuth2Client} auth  — configured OAuth2 client with tokens set
 * @param {number} maxResults  — max number of emails to retrieve (default 50)
 * @returns {Promise<Array<{id, subject, from, snippet}>>}
 */
async function fetchEmails(auth, maxResults = 50) {
  const gmail = google.gmail({ version: 'v1', auth });

  // Step 1: List message IDs
  const listResponse = await gmail.users.messages.list({
    userId: 'me',
    maxResults,
    // Only fetch from INBOX (exclude sent, spam, etc.)
    labelIds: ['INBOX'],
  });

  const messages = listResponse.data.messages || [];

  if (messages.length === 0) {
    return [];
  }

  // Step 2: Fetch headers for each message in parallel
  const emailPromises = messages.map((msg) =>
    gmail.users.messages.get({
      userId: 'me',
      id: msg.id,
      // Only pull headers + snippet — much faster than fetching full body
      format: 'metadata',
      metadataHeaders: ['Subject', 'From'],
    })
  );

  const emailResponses = await Promise.allSettled(emailPromises);

  const emails = [];
  for (const result of emailResponses) {
    if (result.status === 'rejected') {
      console.warn('[GMAIL] Failed to fetch a message:', result.reason?.message);
      continue;
    }

    const data = result.value.data;
    const headers = data.payload?.headers || [];

    const getHeader = (name) =>
      headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

    emails.push({
      id: data.id,
      subject: getHeader('Subject'),
      from: getHeader('From'),
      snippet: data.snippet || '',
    });
  }

  return emails;
}

module.exports = { fetchEmails };
