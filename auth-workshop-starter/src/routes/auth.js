const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// ============================================
// IN-MEMORY USER STORE
// In production, this would be a database (PostgreSQL, MongoDB, etc.)
// For this workshop, we use a simple array.
// ============================================
const users = [];

// ============================================
// POST /api/auth/register
// ============================================
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    // ──────────────────────────────────────
    // TODO 1: Validate Input
    // ──────────────────────────────────────
    // Check that email and password are provided.
    // Validate that email contains '@' and '.' (basic check).
    // Validate that password is at least 8 characters.
    // If validation fails, return:
    //   res.status(400).json({ error: 'Validation message here' });
    // ──────────────────────────────────────


    // ──────────────────────────────────────
    // TODO 2: Check for Existing User
    // ──────────────────────────────────────
    // Search the `users` array for a user with the same email.
    // If found, return:
    //   res.status(409).json({ error: 'User already exists' });
    // ──────────────────────────────────────


    // ──────────────────────────────────────
    // TODO 3: Hash the Password
    // ──────────────────────────────────────
    // Use bcrypt to hash the password with a cost factor of 12.
    // IMPORTANT: Use the ASYNC version (await bcrypt.hash(...))
    //            NOT bcrypt.hashSync() — this blocks the event loop!
    //
    // const hashedPassword = ???
    // ──────────────────────────────────────


    // ──────────────────────────────────────
    // TODO 4: Create and Store User
    // ──────────────────────────────────────
    // Create a user object with:
    //   - id: (users.length + 1) or use Date.now()
    //   - email: the provided email
    //   - hashedPassword: the hash from TODO 3
    //
    // Push the user to the `users` array.
    // ──────────────────────────────────────


    // ──────────────────────────────────────
    // TODO 5: Return Success Response
    // ──────────────────────────────────────
    // Return status 201 with the user's id and email.
    // !! NEVER return the hashedPassword in the response !!
    //
    // res.status(201).json({ id: ???, email: ??? });
    // ──────────────────────────────────────

    // Placeholder response (remove when implementing TODOs):
    res.status(501).json({ error: 'Registration not implemented yet. Complete the TODOs!' });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================
// POST /api/auth/login
// ============================================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // ──────────────────────────────────────
    // TODO 6: Find User by Email
    // ──────────────────────────────────────
    // Search the `users` array for a user with the matching email.
    // If NOT found, return:
    //   res.status(401).json({ error: 'Invalid credentials' });
    //
    // SECURITY NOTE: We say "Invalid credentials" — NOT "User not found".
    // This prevents user enumeration attacks.
    // ──────────────────────────────────────


    // ──────────────────────────────────────
    // TODO 7: Compare Password with Hash
    // ──────────────────────────────────────
    // Use bcrypt.compare() (async!) to check the provided password
    // against the stored hashedPassword.
    //
    // If they do NOT match, return:
    //   res.status(401).json({ error: 'Invalid credentials' });
    //
    // SAME error message! Never reveal WHICH part was wrong.
    // ──────────────────────────────────────


    // ──────────────────────────────────────
    // TODO 8: Sign a JWT
    // ──────────────────────────────────────
    // Use jwt.sign() to create a token with:
    //   - Payload: { id: user.id, email: user.email }
    //   - Secret: process.env.JWT_SECRET
    //   - Options: { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    //
    // const token = ???
    // ──────────────────────────────────────


    // ──────────────────────────────────────
    // TODO 9: Return the Token
    // ──────────────────────────────────────
    // res.json({ token });
    // ──────────────────────────────────────

    // Placeholder response (remove when implementing TODOs):
    res.status(501).json({ error: 'Login not implemented yet. Complete the TODOs!' });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
