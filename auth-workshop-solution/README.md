# Authentication From Scratch — Complete Solution

> **INSTRUCTOR REFERENCE — Do not share with students before the workshop.**
> This is the fully implemented solution. Students work from `auth-workshop-starter/`.

---

## Setup

```bash
npm install
npm run dev
```

The server starts on **http://localhost:3000**. The `.env` file is already included (workshop demo only — in production, never commit `.env`).

---

## Complete Testing Walkthrough

Work through these in order. Each step builds on the previous.

---

### 1. Health Check

```bash
curl http://localhost:3000/
```

Expected:
```json
{
  "status": "ok",
  "message": "Auth Workshop API is running",
  "endpoints": { ... }
}
```

---

### 2. Register a User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "alice@example.com", "password": "supersecret123"}'
```

Expected `201`:
```json
{
  "id": 1,
  "email": "alice@example.com",
  "createdAt": "2024-01-15T10:00:00.000Z"
}
```

---

### 3. Try to Register the Same Email Again (Duplicate Check)

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "alice@example.com", "password": "differentpassword"}'
```

Expected `409`:
```json
{ "error": "User already exists" }
```

---

### 4. Try to Register with a Weak Password (Validation Check)

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "bob@example.com", "password": "short"}'
```

Expected `400`:
```json
{ "error": "Password must be at least 8 characters" }
```

---

### 5. Login with Correct Credentials

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "alice@example.com", "password": "supersecret123"}'
```

Expected `200`:
```json
{ "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }
```

Save this token — you will need it for steps 8 and 9.

---

### 6. Login with Wrong Password (Same Error as Wrong Email)

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "alice@example.com", "password": "wrongpassword"}'
```

Expected `401`:
```json
{ "error": "Invalid credentials" }
```

Notice: the error is identical whether the email or the password is wrong. This prevents user enumeration.

---

### 7. Access Profile Without a Token

```bash
curl http://localhost:3000/api/protected/profile
```

Expected `401`:
```json
{
  "error": "No token provided",
  "hint": "Send the token in the Authorization header: Bearer <your-token>"
}
```

---

### 8. Access Profile With a Valid Token

Replace `<token>` with the token from step 5.

```bash
curl http://localhost:3000/api/protected/profile \
  -H "Authorization: Bearer <token>"
```

Expected `200`:
```json
{
  "message": "Welcome to your protected profile!",
  "user": {
    "id": 1,
    "email": "alice@example.com",
    "tokenIssuedAt": "2024-01-15T10:01:00.000Z",
    "tokenExpiresAt": "2024-01-15T11:01:00.000Z"
  }
}
```

---

### 9. Tamper With the Token

Take your token, change one character in the middle (the payload section), and send it.

```bash
curl http://localhost:3000/api/protected/profile \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.TAMPERED.signature"
```

Expected `403`:
```json
{
  "error": "Invalid token",
  "hint": "The token signature is invalid. It may have been tampered with."
}
```

This demonstrates why the signature matters — the server detects any modification.

---

### 10. Access the Dashboard

```bash
curl http://localhost:3000/api/protected/dashboard \
  -H "Authorization: Bearer <token>"
```

Expected `200`:
```json
{
  "message": "Dashboard for alice@example.com",
  "data": {
    "totalProjects": 5,
    "activeProjects": 3,
    "completedProjects": 2,
    "lastLogin": "2024-01-15T10:05:00.000Z"
  }
}
```

---

## Architecture Decisions

### Why async bcrypt (`bcrypt.hash`, `bcrypt.compare`)?

Node.js is single-threaded. The event loop handles all concurrent requests on one thread. bcrypt is CPU-intensive by design (that's what makes it secure — it's deliberately slow). The synchronous variants (`hashSync`, `compareSync`) block the event loop for their entire duration.

With `hashSync()` and 50 concurrent registrations, each request would wait for every previous hash to complete. At ~250ms per hash, that's a 12.5-second queue. With the async variants, bcrypt offloads work to libuv's background thread pool, keeping the event loop free to handle other requests throughout.

Rule: **never use `*Sync` methods in request handlers.**

### Why the same error message for wrong email and wrong password?

If the API returned "User not found" vs "Wrong password", an attacker could write a script to probe the API with email addresses from a leaked list and discover which ones are registered. This is called **user enumeration** and is listed in OWASP's Top 10.

By returning `"Invalid credentials"` in both cases, the attacker learns nothing about which part failed.

### Why cost factor 12?

bcrypt's cost factor is exponential: factor 12 = 2^12 = 4096 iterations. On 2024 hardware, this takes ~250ms per hash. That might seem slow, but it's the right tradeoff:

- For a legitimate user logging in once: 250ms is imperceptible.
- For an attacker trying to brute-force passwords: 4000 guesses/second instead of billions/second.

As hardware gets faster, increase the cost factor. OWASP recommends a minimum of 10; 12 is a reasonable default in 2024. Use `bcrypt.getRounds(hash)` to check what factor was used when hashing.

### Why never return the hashedPassword?

Even though it's a hash, not the original password:
- A leaked hash can be fed into offline cracking tools (hashcat, John the Ripper).
- If the attacker also has the source code, they know the cost factor and algorithm.
- There is no legitimate reason the client ever needs the hash.

The rule: **only return what the client needs.** The client needs to know registration succeeded — it only needs `id` and `email`.

---

## Extension Challenges

These are for students who finish the core TODOs early.

### Challenge A: Role-Based Access Control (RBAC)

1. Add a `role` field to the user object on registration (default: `'user'`).
2. Include `role` in the JWT payload at login.
3. Create a new middleware `requireRole(role)` that checks `req.user.role`.
4. Add an admin-only route `GET /api/protected/admin` that only users with `role: 'admin'` can access.

```javascript
// Hint: factory function pattern
function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

router.get('/admin', authMiddleware, requireRole('admin'), (req, res) => { ... });
```

---

### Challenge B: Refresh Token Endpoint

JWTs are short-lived (1 hour). Refresh tokens allow clients to get a new JWT without logging in again.

1. On login, generate two tokens: an `accessToken` (1h) and a `refreshToken` (7d).
2. Store the refresh token in the `users` array.
3. Add `POST /api/auth/refresh` that accepts a refresh token and returns a new access token.
4. Add `POST /api/auth/logout` that invalidates the refresh token.

Why two tokens? The access token is sent with every API request — it expires quickly to limit damage if stolen. The refresh token is sent only to `/auth/refresh` — it lives longer but is harder to steal.

---

### Challenge C: Replace In-Memory Store with SQLite

Install `better-sqlite3` and replace the `users` array with a real SQLite database.

```bash
npm install better-sqlite3
```

```javascript
const Database = require('better-sqlite3');
const db = new Database('workshop.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    hashed_password TEXT NOT NULL,
    created_at TEXT NOT NULL
  )
`);
```

This makes the user store persist across server restarts and teaches the real database interaction pattern.

---

### Challenge D: Rate Limiting the Login Endpoint

A login endpoint with no rate limiting is vulnerable to brute-force attacks.

```bash
npm install express-rate-limit
```

```javascript
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                   // 10 attempts per IP per window
  message: { error: 'Too many login attempts. Try again in 15 minutes.' }
});

router.post('/login', loginLimiter, async (req, res) => { ... });
```

---

## Security Concepts Covered

| Concept | Implementation |
|---------|---------------|
| **Hashing** | `bcrypt.hash()` — one-way transformation, no reversal |
| **Salting** | bcrypt embeds a random salt in the hash string automatically |
| **bcrypt** | Cost factor 12; ~250ms per hash; scales with hardware |
| **JWT** | Signed with HMACSHA256; stateless authentication |
| **Middleware** | `authMiddleware` as a reusable request pipeline step |
| **Event Loop Safety** | Always async: `bcrypt.hash`, `bcrypt.compare` |
| **User Enumeration Prevention** | Identical error message for wrong email or wrong password |
| **Least Privilege** | Never return the hash; include only needed claims in JWT |
