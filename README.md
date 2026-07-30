# User Authentication & JWT

Secure registration and login flow with **bcrypt** password hashing and **JWT** (JSON Web Tokens) stored in **httpOnly cookies**, plus middleware to protect any backend route.

🔗 **Live Demo:** [https://user-auth-jwt-ten.vercel.app/](https://user-auth-jwt-ten.vercel.app/)

## Features
- ✅ `/api/auth/register` and `/api/auth/login` endpoints
- 🔒 Passwords hashed with **bcryptjs** (10 salt rounds) before ever touching storage — plaintext passwords are never saved
- 🎟️ JWT issued on register/login, signed with `JWT_SECRET`, expires in 7 days (configurable)
- 🍪 Token stored in an **httpOnly cookie** (can't be read by JS — protects against XSS token theft), with the raw token also returned in the response body for non-browser clients (Postman, mobile apps) that prefer `Authorization: Bearer <token>`
- 🛡️ `requireAuth` middleware verifies the JWT on protected routes — drop it into any route to lock it down
- 🚪 `/api/auth/logout` clears the cookie
- 👤 `/api/auth/me` returns the current logged-in user (protected)
- 🖥️ Demo frontend: register/login forms + a protected dashboard route

## Why httpOnly cookies instead of localStorage?
localStorage is readable by any JavaScript running on the page — if your site ever has an XSS vulnerability, an attacker's script can read the token straight out of localStorage. An httpOnly cookie is invisible to JavaScript entirely; only the browser attaches it automatically on requests. That's why this project defaults to cookies. The token is still returned in the login/register response body too, in case you need localStorage or header-based auth for a mobile app or API client — just know that trade-off if you go that route.

## Tech Stack
- Backend: Node.js + Express
- Password hashing: `bcryptjs` (pure JS, no native build step — deploys cleanly to Vercel)
- Tokens: `jsonwebtoken`
- Storage: JSON file (`data/users.json` locally, `/tmp/users.json` on Vercel serverless)

## Database Schema (`users.json`)
```json
{
  "id": "string (timestamp-based)",
  "name": "string",
  "email": "string (lowercased, unique)",
  "passwordHash": "bcrypt hash — never the raw password",
  "createdAt": "ISO date string"
}
```

## API Endpoints
| Method | Route | Auth required? | Description |
|---|---|---|---|
| POST | /api/auth/register | No | `{ name, email, password }` → creates user, sets cookie, returns user + token |
| POST | /api/auth/login | No | `{ email, password }` → verifies bcrypt hash, sets cookie, returns user + token |
| POST | /api/auth/logout | No | Clears the auth cookie |
| GET | /api/auth/me | **Yes** | Returns the current logged-in user |
| GET | /api/protected/dashboard-data | **Yes** | Example of a protected route using the same middleware |

## Protecting a new route
```js
const { requireAuth } = require('./middleware/requireAuth');

app.get('/api/some-route', requireAuth, (req, res) => {
  // req.user = { id, name, email } — decoded from the verified JWT
  res.json({ data: 'only visible to logged-in users' });
});
```

## Setup & Run Locally
```bash
npm install
cp .env.example .env
```
Open `.env` and set a strong `JWT_SECRET` (or generate one):
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Then:
```bash
npm start
```
Open http://localhost:3000 — register an account, and you'll land on the protected dashboard automatically.

## Deploy to Vercel
1. Push to GitHub, import into Vercel.
2. In Vercel → Project Settings → Environment Variables, add:
   - `JWT_SECRET` — your generated secret (**required**, don't skip this)
   - `JWT_EXPIRES_IN` — e.g. `7d` (optional, defaults to 7d)
   - `NODE_ENV` — `production` (so cookies are marked `Secure`, HTTPS-only)
3. Deploy.

⚠️ **Storage note**: like your other JSON-file-backed projects, Vercel serverless writes to `/tmp`, which is ephemeral — registered users won't persist across cold starts/redeploys. For a real production auth system, swap `lib/userStore.js` for MongoDB Atlas (same cluster pattern as your other projects) — the function signatures (`findUserByEmail`, `createUser`, etc.) are designed to be a drop-in swap.

## Folder Structure
```
auth-jwt-app/
├── api/
│   └── index.js           # Vercel serverless entry point
├── data/
│   └── users.json         # local user store
├── lib/
│   └── userStore.js       # storage functions (swap for MongoDB later)
├── middleware/
│   └── requireAuth.js     # JWT verification middleware
├── routes/
│   └── auth.js            # register/login/logout/me routes
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── app.js                 # Express app wiring (shared)
├── server.js              # local dev entry point
├── vercel.json
├── .env.example
└── package.json
```
