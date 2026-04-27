const jwt = require('jsonwebtoken');

// ============================================
// AUTH MIDDLEWARE — "The Gatekeeper"
// ============================================
// This middleware protects routes by verifying the JWT.
// It runs BEFORE the route handler.
//
// How it works:
//   1. Client sends: Authorization: Bearer <token>
//   2. Middleware extracts the token
//   3. Middleware verifies the token's signature
//   4. If valid, attaches decoded claims to req.user
//   5. Calls next() to proceed to the route handler
//   6. If invalid/expired, returns 401 or 403
// ============================================

function authMiddleware(req, res, next) {

  // ──────────────────────────────────────
  // TODO 10: Extract the Authorization Header
  // ──────────────────────────────────────
  // Get the Authorization header from req.headers.authorization
  // Check that it exists and starts with 'Bearer '.
  // If missing or malformed, return:
  //   res.status(401).json({ error: 'No token provided' });
  // ──────────────────────────────────────


  // ──────────────────────────────────────
  // TODO 11: Extract the Token String
  // ──────────────────────────────────────
  // Split the header on ' ' and take the second part.
  // const token = ???
  // ──────────────────────────────────────


  // ──────────────────────────────────────
  // TODO 12: Verify the Token
  // ──────────────────────────────────────
  // Use jwt.verify(token, process.env.JWT_SECRET) inside a try/catch.
  //
  // If valid:
  //   - Attach the decoded payload to req.user
  //   - Call next()
  //
  // If invalid (catch block):
  //   - Return res.status(403).json({ error: 'Invalid or expired token' });
  // ──────────────────────────────────────

  // Placeholder (remove when implementing TODOs):
  res.status(501).json({ error: 'Auth middleware not implemented yet. Complete the TODOs!' });
}

module.exports = authMiddleware;
