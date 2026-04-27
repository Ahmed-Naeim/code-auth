const jwt = require('jsonwebtoken');

// ============================================
// AUTH MIDDLEWARE — "The Gatekeeper"
// ============================================
// Middleware is a function that sits in the request pipeline
// between the incoming request and the route handler.
// It can inspect, modify, or reject the request.
//
// Analogy: Think of middleware like an interrupt handler in embedded
// systems. When a request arrives (the "interrupt"), the middleware
// runs first, performs its check, and either:
//   - Passes control forward with next()   → like clearing the interrupt
//   - Aborts with an error response        → like halting on a fault
//
// Airport security analogy:
//   - No boarding pass?             → 401 Unauthorized ("Who are you?")
//   - Fake or expired boarding pass? → 403 Forbidden ("Nice try.")
//   - Valid boarding pass?           → Proceed to your gate (next())
//
// HTTP Status Codes used here:
//   401 Unauthorized — no credentials were provided at all
//   403 Forbidden    — credentials were provided but are invalid/expired
// ============================================

function authMiddleware(req, res, next) {

  // ── Step 1: Extract the Authorization Header ──
  // The standard way to send a Bearer token (RFC 6750):
  //   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
  //
  // We check for both existence AND correct format.
  // A request without 'Bearer ' at the start is malformed — reject it.
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'No token provided',
      hint: 'Send the token in the Authorization header: Bearer <your-token>'
    });
  }

  // ── Step 2: Extract the Token String ──
  // The header value is: "Bearer eyJhbGci..."
  // Split on the space character → ['Bearer', 'eyJhbGci...']
  // Take index [1] to get just the token.
  const token = authHeader.split(' ')[1];

  // ── Step 3: Verify the Token ──
  // jwt.verify() performs three checks atomically:
  //
  //   1. DECODE: Base64-decode the header and payload
  //   2. VERIFY SIGNATURE: Re-compute HMACSHA256(header.payload, JWT_SECRET)
  //                        and compare against the token's signature.
  //                        If they don't match → JsonWebTokenError (tampered).
  //   3. CHECK EXPIRY:     Read the `exp` claim and compare to current time.
  //                        If expired → TokenExpiredError.
  //
  // WHY this matters:
  //   Without verifying the signature, a malicious user could:
  //   1. Decode their token (it's just base64)
  //   2. Change their id to 1 (admin) in the payload
  //   3. Re-encode and send it
  //   With verification, this is impossible — the signature won't match.
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the decoded claims to the request object.
    // All downstream route handlers can now access req.user to know
    // who is making the request — without hitting the database again.
    // This is the "stateless" advantage of JWTs.
    req.user = decoded;

    // Hand control to the next middleware or route handler.
    next();

  } catch (error) {
    // Handle specific JWT error types for clear, debuggable responses.
    // In production you might suppress the 'hint' fields to reduce
    // information disclosure, but for a workshop, clarity wins.

    if (error.name === 'TokenExpiredError') {
      return res.status(403).json({
        error: 'Token has expired',
        expiredAt: error.expiredAt,
        hint: 'Please log in again to get a new token'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(403).json({
        error: 'Invalid token',
        hint: 'The token signature is invalid. It may have been tampered with.'
      });
    }

    if (error.name === 'NotBeforeError') {
      return res.status(403).json({
        error: 'Token not yet active',
        hint: 'This token has an nbf claim that is in the future.'
      });
    }

    // Generic fallback for any other jwt.verify() failure.
    return res.status(403).json({ error: 'Token verification failed' });
  }
}

module.exports = authMiddleware;
