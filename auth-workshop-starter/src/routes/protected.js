const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

// ============================================
// ALL routes in this file require authentication.
// The authMiddleware runs before every handler.
// ============================================
router.use(authMiddleware);

// ============================================
// GET /api/protected/profile
// ============================================
router.get('/profile', (req, res) => {
  // ──────────────────────────────────────
  // TODO 13: Return User Profile
  // ──────────────────────────────────────
  // If the middleware works correctly, req.user will contain
  // the decoded JWT payload (id, email, iat, exp).
  //
  // Return it:
  //   res.json({
  //     message: 'Welcome to your protected profile!',
  //     user: req.user
  //   });
  // ──────────────────────────────────────

  // Placeholder (remove when implementing TODOs):
  res.status(501).json({ error: 'Profile route not implemented yet.' });
});

// ============================================
// GET /api/protected/dashboard
// ============================================
router.get('/dashboard', (req, res) => {
  // ──────────────────────────────────────
  // TODO 14: Return Dashboard Data
  // ──────────────────────────────────────
  // This is a bonus route. Return some mock data:
  //   res.json({
  //     message: `Dashboard for ${req.user.email}`,
  //     data: {
  //       totalProjects: 5,
  //       activeProjects: 3,
  //       lastLogin: new Date().toISOString()
  //     }
  //   });
  // ──────────────────────────────────────

  // Placeholder (remove when implementing TODOs):
  res.status(501).json({ error: 'Dashboard route not implemented yet.' });
});

module.exports = router;
