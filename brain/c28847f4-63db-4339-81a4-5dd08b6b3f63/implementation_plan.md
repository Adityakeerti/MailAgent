# MailSort Multi-Account & UI Redesign Plan

We will perform a complete backend modification to support fetching full email bodies and linking multiple Gmail accounts to a single session. On the frontend, we will remove the "AI slop" feeling by building a bespoke, professional, 3D-animated landing page using `motion` (framer-motion) and elevating the dashboard.

## User Review Required

> [!WARNING]
> This will wipe the in-memory logged-in sessions inside `tokenStore.js` since we are fundamentally changing the data structure from a single token object to an array of account objects.

> [!IMPORTANT]
> The Multi-account setup will stitch multiple queries together on the backend. When you hit `/auth/google/add?sessionId=YOUR_SESSION` it will authorize a new Google account and append those tokens to the session, allowing `fetchEmails` to run over all accounts simultaneously.

## Proposed Changes

---

### Backend: Full Email Content & Multi-Account Tokens

#### [MODIFY] [gmailService.js](file:///e:/CODING/MailAgemt/backend/services/gmailService.js)
- Change `format: 'metadata'` to `format: 'full'` to fetch the complete payload.
- Traverse the payload parts to extract the `text/plain` or `text/html` body using `base64url` decoding.

#### [MODIFY] [tokenStore.js](file:///e:/CODING/MailAgemt/backend/utils/tokenStore.js)
- Modify the store to hold an array of accounts for each `sessionId`.
- Shape: `[ { email: 'abc@gmail.com', tokens: {...} }, ... ]`

#### [MODIFY] [authController.js](file:///e:/CODING/MailAgemt/backend/controllers/authController.js)
- Update `getGoogleAuthUrl` to accept an optional `sessionId` via query param (e.g. `/auth/google?sessionId=xxx`). If provided, pass it in the `state` parameter of the OAuth URL.
- Update `handleCallback` to check `req.query.state`. If a `sessionId` is present there, it appends the new tokens to the *existing* session instead of creating a new one.

#### [MODIFY] [emailController.js](file:///e:/CODING/MailAgemt/backend/controllers/emailController.js)
- Loop over all accounts linked to `sessionId` in `tokenStore`.
- For each account, create an `OAuth2Client` and invoke `fetchEmails`.
- Combine all emails, sort by date, and pass them to the classifier.

---

### Frontend: 3D Animated Landing Page & Redesign

#### [NEW] `npm install framer-motion three @react-three/fiber @react-three/drei`
We will install necessary 3D and animation dependencies for the landing page.

#### [MODIFY] [Login.jsx](file:///e:/CODING/MailAgemt/frontend/src/pages/Login.jsx) (Landing Page)
- Completely redesign the current static login.
- Integrate a 3D animated background (e.g., floating stylized envelopes / glass spheres) using React Three Fiber.
- Add smooth scroll and entrance animations using `framer-motion`.

#### [MODIFY] [Dashboard.jsx](file:///e:/CODING/MailAgemt/frontend/src/pages/Dashboard.jsx) & [Sidebar.jsx](file:///e:/CODING/MailAgemt/frontend/src/components/Sidebar.jsx)
- Redesign the Dashboard layout to remove the generic "AI generated" feel by fine-tuning typography, spacing, and the glassmorphism parameters.
- Add an "Add another account" button in the Sidebar that triggers `window.location.href = '/auth/google?sessionId=' + currentSessionId`.
- Add an account badge on each email row indicating which account received the email.

#### [MODIFY] [EmailPreview.jsx](file:///e:/CODING/MailAgemt/frontend/src/components/EmailPreview.jsx)
- Render the full extracted email body (HTML or plain text) instead of just the snippet.

## Open Questions

1. Do you have a specific 3D element in mind for the landing page (e.g., floating glowing orbs, a 3D glass card, or abstract mail icons), or should I create a high-end abstract design?
2. Are you comfortable with using framer-motion and react-three-fiber for the 3D graphics in the React app?

## Verification Plan

### Automated Tests
- Restart the backend and frontend servers.
- Verify that logging in with the first account redirects properly to the dashboard.
- Verify that clicking "Add Account" correctly links the second account and re-fetches emails.
- Check the console for successful base64 decoding of the email bodies.
