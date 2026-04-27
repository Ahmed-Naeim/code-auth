const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

// ============================================
// Apply auth middleware to ALL routes in this router.
// router.use() here means: run authMiddleware before
// every route handler defined in this file.
//
// This is equivalent to adding authMiddleware as the
// second argument to every individual route:
//   router.get('/profile', authMiddleware, handler)
//
// Using router.use() is cleaner and ensures you
// never accidentally forget it on a new route.
// ============================================
router.use(authMiddleware);

// ============================================
// GET /api/protected/profile
// ============================================
// Returns the authenticated user's profile.
//
// Because authMiddleware ran first and called next(),
// we know req.user is populated with the decoded JWT payload.
// We can trust these values — they were cryptographically verified.
// ============================================
router.get('/profile', (req, res) => {
  // req.user contains: { id, email, iat, exp }
  // iat = "issued at" (Unix timestamp in seconds)
  // exp = "expires at" (Unix timestamp in seconds)
  // Multiply by 1000 to convert seconds → milliseconds for JS Date.
  res.json({
    message: 'Welcome to your protected profile!',
    user: {
      id: req.user.id,
      email: req.user.email,
      tokenIssuedAt: new Date(req.user.iat * 1000).toISOString(),
      tokenExpiresAt: new Date(req.user.exp * 1000).toISOString()
    }
  });
});

// ============================================
// GET /api/protected/dashboard
// ============================================
// Returns mock dashboard data personalised for the user.
// In production, this would query a database:
//   SELECT count(*) FROM projects WHERE owner_id = req.user.id
// ============================================
router.get('/dashboard', (req, res) => {
  res.json({
    message: `Dashboard for ${req.user.email}`,
    data: {
      totalProjects: 5,
      activeProjects: 3,
      completedProjects: 2,
      lastLogin: new Date().toISOString()
    }
  });
});

module.exports = router;
