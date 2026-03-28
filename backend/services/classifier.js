/**
 * ============================================================
 * Gmail Classifier — Student Placement Edition
 * ============================================================
 *
 * Categories:
 *   on_campus       — From GEU official senders + placement/internship content
 *   off_campus      — From known placement platforms, genuinely relevant
 *   held_for_review — From known platforms but content feels spammy / off-topic
 *   spam            — Everything else
 * ============================================================
 */

// ── On-Campus: GEU official sender emails (exact match) ──────────────────────
const ON_CAMPUS_SENDERS = [
  'geudatabase2022@gmail.com',
  'tpo.geu@gmail.com',
  'placement@geu.ac.in',
  'geudatabase2025@gmail.com',
  'placement.geu@geu.ac.in',
];

// ── Off-Campus: Known placement/internship platforms ──────────────────────────
// Matched against the sender's email domain
const PLATFORM_DOMAINS = [
  'unstop.com',
  'unstop.news',
  'unstop.email',
  'dare2compete.com',
  'dare2compete.news',
  'internshala.com',
  'naukri.com',
  'naukricampus.com',
  'linkedin.com',
  'foundit.in',        // formerly Monster India
  'monster.com',
  'glassdoor.com',
  'hirist.com',
  'apna.co',
  'hirect.in',
  'wellfound.com',     // AngelList Talent
  'cutshort.io',
  'shine.com',
  'freshersworld.com',
  'placementindia.com',
];

// ── Genuine placement/internship signal keywords ──────────────────────────────
// Strong evidence the email is a real opportunity
const GENUINE_OPPORTUNITY_KEYWORDS = [
  'is hiring',
  'we are hiring',
  'hiring for',
  'internship opportunity',
  'internship opening',
  'job opportunity',
  'job opening',
  'apply now',
  'apply before',
  'last date to apply',
  'stipend',
  'lpa',
  'salary',
  'ctc',
  'your application',
  'application received',
  'interview scheduled',
  'interview invite',
  'shortlisted',
  'offer letter',
  'placement drive',
  'campus drive',
  'on-campus recruitment',
  'off-campus recruitment',
  'job role',
  'full-time',
  'full time',
  'ppo',                // pre-placement offer
  'pre-placement',
];

// ── Spam/noise signals from platforms ────────────────────────────────────────
// These indicate the email is promotional noise, not a real opportunity
const NOISE_KEYWORDS = [
  'quiz',
  'hackathon',
  'competition',
  'contest',
  'challenge',
  'newsletter',
  'mock test',
  'coding challenge',
  'practice',
  'leaderboard',
  'win prizes',
  'cash prize',
  'register now',
  'webinar',
  'workshop',
  'bootcamp',
  'free course',
  'skill test',
  'sponsored',
  'limited seats',
  'early bird',
];

// ── On-campus content confirmation keywords (backup check) ───────────────────
const PLACEMENT_CONTENT_KEYWORDS = [
  'placement',
  'internship',
  'intern',
  'hiring',
  'recruit',
  'opportunity',
  'drive',
  'campus',
  'offer',
  'company',
  'role',
  'position',
  'apply',
  'interview',
  'shortlist',
  'selected',
  'joining',
];

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Extracts the raw email address from a "From" header value.
 * e.g. "John Doe <john@example.com>" → "john@example.com"
 */
function extractEmail(from) {
  const match = from.match(/<([^>]+)>/);
  return (match ? match[1] : from).toLowerCase().trim();
}

/**
 * Check if any keyword from the list appears in text (case-insensitive).
 */
function matchesAny(text, keywords) {
  const lower = text.toLowerCase();
  return keywords.some((kw) => lower.includes(kw.toLowerCase()));
}

/**
 * Count how many keywords from the list match in the text.
 */
function countMatches(text, keywords) {
  const lower = text.toLowerCase();
  return keywords.filter((kw) => lower.includes(kw.toLowerCase())).length;
}

/**
 * Check if sender is from a known placement platform.
 */
function isFromPlatform(senderEmail) {
  return PLATFORM_DOMAINS.some((domain) => senderEmail.endsWith(domain) || senderEmail.includes(`@${domain}`));
}

/**
 * Check if sender is a GEU official sender.
 */
function isOnCampusSender(senderEmail) {
  return ON_CAMPUS_SENDERS.includes(senderEmail);
}

// ── Main classifier ───────────────────────────────────────────────────────────

/**
 * Classify a single email.
 *
 * @param {{ subject: string, from: string, snippet: string }} email
 * @returns {'on_campus' | 'off_campus' | 'held_for_review' | 'spam'}
 */
function classifyEmail({ subject = '', from = '', snippet = '' }) {
  const senderEmail = extractEmail(from);
  const combined = `${subject} ${snippet}`;

  // ── Rule 1: On-Campus ─────────────────────────────────────────────────────
  // Must be from a verified GEU sender AND content must relate to placement/internship
  if (isOnCampusSender(senderEmail)) {
    if (matchesAny(combined, PLACEMENT_CONTENT_KEYWORDS)) {
      return 'on_campus';
    }
    // From GEU but no placement content — still likely worth reviewing
    return 'on_campus';
  }

  // ── Rule 2: Platform emails — Off-Campus or Held For Review ──────────────
  if (isFromPlatform(senderEmail)) {
    const genuineScore = countMatches(combined, GENUINE_OPPORTUNITY_KEYWORDS);
    const noiseScore = countMatches(combined, NOISE_KEYWORDS);

    // Genuine signal clearly outweighs noise → Off-Campus
    if (genuineScore >= 1 && noiseScore === 0) {
      return 'off_campus';
    }

    // Mixed signals or genuine with some noise — still classify as off-campus
    // if there's a strong genuine signal (e.g. company name + hiring + stipend)
    if (genuineScore >= 2 && genuineScore > noiseScore) {
      return 'off_campus';
    }

    // Noise clearly dominates or no genuine signal → Held For Review
    return 'held_for_review';
  }

  // ── Rule 3: Everything else → Spam ───────────────────────────────────────
  return 'spam';
}

/**
 * Classify a list of emails and group by category.
 *
 * @param {Array<{id, subject, from, snippet}>} emails
 * @returns {{ on_campus: [], off_campus: [], held_for_review: [], spam: [] }}
 */
function classifyEmails(emails) {
  const result = {
    on_campus: [],
    off_campus: [],
    held_for_review: [],
    spam: [],
  };

  for (const email of emails) {
    const category = classifyEmail(email);
    result[category].push(email);
  }

  return result;
}

module.exports = { classifyEmail, classifyEmails };
