const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// ============================================
// IN-MEMORY USER STORE
// ============================================
// In production, this would be PostgreSQL, MongoDB, etc.
// For this workshop, we use a simple array to focus on
// auth logic without database complexity.
//
// IMPORTANT: This data resets every time the server restarts.
// That's fine for learning. In production, use a real database.
//
// In a multi-tenant ERP system (like Nizam), you would also
// scope each user to a tenantId so that Company A's users
// cannot see or access Company B's data.
// ============================================
const users = [];

// ============================================
// POST /api/auth/register
// ============================================
// Creates a new user account.
//
// Flow:
//   1. Validate input (email format, password length)
//   2. Check for duplicate users
//   3. Hash the password with bcrypt (async!)
//   4. Store the user
//   5. Return success (never return the hash)
// ============================================
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    // ── Step 1: Validate Input ──
    // Never trust raw input — from the physical world or from HTTP.
    // Fail fast with a clear error before doing any expensive work.
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Regex-based email format check.
    // This catches obvious typos ("alice@" or "aliceexample.com").
    // In production, use express-validator or Joi for a richer ruleset.
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Password length check.
    // NIST SP 800-63B recommends a minimum of 8 characters.
    // bcrypt internally truncates passwords at 72 bytes, so we don't
    // need an upper limit — bcrypt handles it gracefully.
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    // ── Step 2: Check for Existing User ──
    // If a user with this email already exists, reject the registration.
    // HTTP 409 = Conflict: the request conflicts with current server state.
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    // ── Step 3: Hash the Password ──
    // CRITICAL: We ALWAYS use bcrypt.hash() (ASYNC), NEVER hashSync().
    //
    // Why does this matter?
    //   Node.js runs on a single thread — the event loop.
    //   The event loop handles ALL concurrent requests.
    //   bcrypt is deliberately CPU-intensive (2^saltRounds iterations).
    //   hashSync() BLOCKS the event loop for the entire duration.
    //
    //   Scenario: 50 users register simultaneously.
    //   With hashSync():  all 50 requests queue up, each waits for the
    //                     previous hash to complete → ~50 * 250ms = 12.5s wait.
    //   With hash():      bcrypt offloads to libuv's thread pool, the event
    //                     loop stays free → requests handled concurrently.
    //
    // Cost factor 12 = 2^12 = 4096 bcrypt iterations.
    // On modern hardware (~2024), this takes ~250ms per hash.
    // That's intentional: it makes brute-force attacks extremely slow.
    // Attackers trying 1 billion passwords/second become limited to ~4000/second.
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // ── Step 4: Create and Store User ──
    // The hashedPassword is stored — the plaintext password is NEVER persisted.
    // Even if the database is compromised, attackers can't reverse bcrypt hashes.
    const newUser = {
      id: users.length + 1,
      email,
      hashedPassword,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);

    // ── Step 5: Return Success ──
    // HTTP 201 = Created: a new resource was successfully created.
    // NEVER return the hashedPassword.
    // The client doesn't need it, and even hashed passwords should be
    // treated as sensitive — never expose them over the wire.
    console.log(`✅ User registered: ${email} (id: ${newUser.id})`);
    res.status(201).json({
      id: newUser.id,
      email: newUser.email,
      createdAt: newUser.createdAt
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================
// POST /api/auth/login
// ============================================
// Authenticates a user and returns a signed JWT.
//
// Flow:
//   1. Find user by email
//   2. Compare password with stored hash
//   3. Sign a JWT with user claims
//   4. Return the token
//
// KEY SECURITY PRINCIPLE — Constant-time error messages:
//   Whether the email is wrong or the password is wrong,
//   ALWAYS return the same generic error: "Invalid credentials."
//
//   If we returned "User not found" vs "Wrong password", an attacker
//   could enumerate valid email addresses by probing the API.
//   That's called a user enumeration vulnerability.
//   By returning the same message either way, we give the attacker
//   no information about which part failed.
// ============================================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // ── Step 1: Find User by Email ──
    const user = users.find(u => u.email === email);
    if (!user) {
      // Same error message whether email exists or not.
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // ── Step 2: Compare Password with Hash ──
    // bcrypt.compare() does the following internally:
    //   1. Extracts the embedded salt from the stored hash string
    //   2. Applies bcrypt(inputPassword, extractedSalt, costFactor)
    //   3. Compares the resulting hash with the stored hash
    //
    // The beautiful part: the salt is stored IN the hash string itself.
    // You don't need a separate "salt" column in your database.
    // Format: $2b$12$<22-char salt><31-char hash>
    //
    // Again, async version to avoid blocking the event loop.
    const isMatch = await bcrypt.compare(password, user.hashedPassword);
    if (!isMatch) {
      // Same error message — never reveal which part failed.
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // ── Step 3: Sign a JWT ──
    // JSON Web Token = Header.Payload.Signature
    //
    // The PAYLOAD contains "claims" — assertions about the user.
    // Claims are BASE64-ENCODED, NOT ENCRYPTED.
    // Anyone can decode and READ them with jwt.io.
    //
    // Rule: Include what you need to identify the user across requests.
    //       Exclude anything sensitive.
    //   ✅ Include: id, email, role
    //   ❌ Never include: password, credit card, SSN, secrets
    //
    // The SIGNATURE is created by:
    //   HMACSHA256(base64(header) + '.' + base64(payload), JWT_SECRET)
    //
    // If anyone tampers with the payload (changes their user id,
    // grants themselves admin), the signature won't match our secret,
    // and jwt.verify() will throw a JsonWebTokenError.
    const payload = {
      id: user.id,
      email: user.email
      // In a production multi-tenant ERP, you might also include:
      // role: user.role,          // for RBAC
      // tenantId: user.tenantId   // for data isolation
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    // ── Step 4: Return the Token ──
    // The client stores this token (localStorage, sessionStorage, or a
    // secure httpOnly cookie) and sends it with every subsequent request
    // in the Authorization header: "Bearer <token>"
    console.log(`✅ User logged in: ${email}`);
    res.json({ token });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
