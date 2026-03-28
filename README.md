# Student Gmail Classifier

A backend-first Node.js + Express application that authenticates users via **Google OAuth 2.0**, reads their Gmail (read-only), and classifies emails into:

- 📚 **Assignments** — homework, deadlines, submissions, quizzes
- 💼 **Internships** — job offers, placement, recruitment
- 🏫 **College** — university emails, `.edu` senders, faculty
- 📬 **Others** — promotions, newsletters, everything else

---

## Project Structure

```
root/
├── backend/
│   ├── app.js                    # Entry point
│   ├── package.json
│   ├── .env.example              # Copy → .env and fill in values
│   ├── config/
│   │   └── googleClient.js       # OAuth2 client factory
│   ├── routes/
│   │   ├── authRoutes.js         # /auth/*
│   │   └── emailRoutes.js        # /api/emails/*
│   ├── controllers/
│   │   ├── authController.js
│   │   └── emailController.js
│   ├── services/
│   │   ├── gmailService.js       # Gmail API integration
│   │   └── classifier.js         # Rule-based classification engine
│   └── utils/
│       └── tokenStore.js         # In-memory session → token map
└── frontend/                     # Generated later with Stitch MCP
```

---

## Prerequisites

1. **Node.js 18+**
2. A **Google Cloud project** with:
   - Gmail API enabled
   - OAuth 2.0 credentials (Web application type)
   - `http://localhost:3000/auth/callback` added as an Authorized Redirect URI
   - Your own email added as a Test User (Testing Mode)

---

## Setup

### 1. Clone and install

```bash
cd backend
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
REDIRECT_URI=http://localhost:3000/auth/callback
PORT=3000
SESSION_SECRET=any_random_string
```

### 3. Start the server

```bash
npm run dev     # development (nodemon, auto-restart)
npm start       # production
```

Server starts at: `http://localhost:3000`

---

## API Endpoints

### `GET /`
Health check — returns API info.

---

### `GET /auth/google`
Redirects the browser to Google's OAuth consent screen.

**Open in browser** (not Postman) since it needs a redirect:
```
http://localhost:3000/auth/google
```

---

### `GET /auth/callback`
Google redirects here after the user grants permission.

**Response:**
```json
{
  "message": "Authentication successful",
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  "hint": "Include this as the 'session-id' header in future requests.",
  "tokenExpiresAt": "2026-04-04T10:00:00.000Z"
}
```

> ⚠️ **Copy the `sessionId`** — you'll need it for the classify endpoint.

---

### `GET /api/emails/classify`

Fetches and classifies your Gmail inbox.

**Header required:**
```
session-id: <sessionId from callback>
```

**Optional query param:**
```
?limit=50   (default: 50, fetches up to this many emails)
```

**Response:**
```json
{
  "total": 42,
  "summary": {
    "assignments": 5,
    "internships": 3,
    "college": 10,
    "others": 24
  },
  "assignments": [
    {
      "id": "msg_id",
      "subject": "Assignment 3 Due Tomorrow",
      "from": "prof@university.edu",
      "snippet": "Please submit your assignment by midnight..."
    }
  ],
  "internships": [],
  "college": [],
  "others": []
}
```

---

## Testing with Postman

### Step 1 — Authenticate
1. Open your **browser** and visit: `http://localhost:3000/auth/google`
2. Sign in with Google and grant access
3. You'll be redirected to `/auth/callback` — copy the `sessionId` from the JSON response

### Step 2 — Classify emails
In Postman:
- Method: `GET`
- URL: `http://localhost:3000/api/emails/classify`
- Headers:
  | Key | Value |
  |-----|-------|
  | `session-id` | `<your sessionId>` |
- Click **Send**

---

## Google Cloud Constraints (Testing Mode)

| Constraint | Value |
|---|---|
| Max test users | 100 |
| Token expiry | 7 days |
| User warning | "Unverified App" screen |
| Add test users | Cloud Console → OAuth consent screen → Test users |

---

## Extending the Classifier

The classifier in `backend/services/classifier.js` is a pure function — to swap in AI:

```js
// Replace classifyEmail() body with:
const response = await gemini.generateContent(`Classify this email: ${subject}`);
return response.text(); // 'assignments' | 'internships' | 'college' | 'others'
```

No changes needed in the controller or routes.

---

## Environment Variables Reference

| Variable | Description |
|---|---|
| `GOOGLE_CLIENT_ID` | From Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | From Google Cloud Console |
| `REDIRECT_URI` | Must match Console exactly: `http://localhost:3000/auth/callback` |
| `PORT` | Server port (default: 3000) |
| `SESSION_SECRET` | Any random string |
