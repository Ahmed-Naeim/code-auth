# Authentication From Scratch: First Principles

Workshop starter code for the 2.5-hour live session. You will implement 14 TODOs to build a working JWT authentication system from the ground up.

---

## Prerequisites

- Node.js v18 or higher (`node --version` to check)
- A code editor (VS Code recommended)
- [Thunder Client](https://www.thunderclient.com/) (VS Code extension) or cURL for testing

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy the environment file and open it
cp .env.example .env
# Edit .env — replace the JWT_SECRET value with any long random string

# 3. Start the dev server (auto-restarts on file changes)
npm run dev
```

The server starts on **http://localhost:3000**.

Verify it's running:

```bash
curl http://localhost:3000/
# → { "status": "ok", "message": "Auth Workshop API is running" }
```

---

## The 14 TODOs

Work through these in order. Each one builds on the previous.

### Registration — `src/routes/auth.js`

| # | Location | What to implement |
|---|----------|-------------------|
| 1 | `POST /api/auth/register` | Validate that email and password are present and well-formed |
| 2 | `POST /api/auth/register` | Reject duplicate emails (check the `users` array) |
| 3 | `POST /api/auth/register` | Hash the password with `bcrypt.hash()` (async, cost factor 12) |
| 4 | `POST /api/auth/register` | Build a user object and push it into the `users` array |
| 5 | `POST /api/auth/register` | Return `201` with the new user's `id` and `email` (never the hash) |

### Login — `src/routes/auth.js`

| # | Location | What to implement |
|---|----------|-------------------|
| 6 | `POST /api/auth/login` | Find the user by email; return `401` if not found |
| 7 | `POST /api/auth/login` | Compare the password with `bcrypt.compare()` (async); return `401` if wrong |
| 8 | `POST /api/auth/login` | Sign a JWT with `jwt.sign()`, using the secret from `.env` |
| 9 | `POST /api/auth/login` | Return the token in the response body |

### Auth Middleware — `src/middleware/auth.js`

| # | Location | What to implement |
|---|----------|-------------------|
| 10 | `authMiddleware` | Read the `Authorization` header; return `401` if missing or malformed |
| 11 | `authMiddleware` | Extract the raw token string (strip the `Bearer ` prefix) |
| 12 | `authMiddleware` | Verify the token with `jwt.verify()`; attach payload to `req.user`; call `next()` |

### Protected Routes — `src/routes/protected.js`

| # | Location | What to implement |
|---|----------|-------------------|
| 13 | `GET /api/protected/profile` | Return a welcome message and the decoded `req.user` payload |
| 14 | `GET /api/protected/dashboard` | Return a mock dashboard object personalised with `req.user.email` |

---

## Testing with cURL

### Register a new user

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "alice@example.com", "password": "supersecret123"}'
```

Expected (after TODO 5): `201 { "id": 1, "email": "alice@example.com" }`

### Log in

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "alice@example.com", "password": "supersecret123"}'
```

Expected (after TODO 9): `200 { "token": "<jwt>" }`

### Access a protected route

```bash
curl http://localhost:3000/api/protected/profile \
  -H "Authorization: Bearer <paste-token-here>"
```

Expected (after TODO 13):
```json
{
  "message": "Welcome to your protected profile!",
  "user": { "id": 1, "email": "alice@example.com", "iat": ..., "exp": ... }
}
```

### Try without a token

```bash
curl http://localhost:3000/api/protected/profile
```

Expected (after TODO 10): `401 { "error": "No token provided" }`

---

## Security Concepts Covered

| Concept | Where it appears |
|---------|-----------------|
| **Hashing** | Passwords are transformed into a fixed-length digest — you can't reverse it back to the original |
| **Salting** | bcrypt automatically prepends a unique random salt before hashing, so identical passwords produce different hashes |
| **bcrypt** | A deliberately slow hashing algorithm; cost factor 12 means ~250ms per hash, making brute-force expensive |
| **JWT (JSON Web Token)** | A signed, self-contained token that proves identity without hitting a database on every request |
| **Middleware** | Express functions that run before route handlers — the gatekeeper pattern for authentication |
| **Event Loop Safety** | Always use async bcrypt methods (`bcrypt.hash`, `bcrypt.compare`) to avoid blocking Node's single-threaded event loop |
