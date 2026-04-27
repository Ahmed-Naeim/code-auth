// ============================================
// server.js — Application Entry Point
// ============================================
// This file bootstraps the Express application.
// It is intentionally minimal — routing logic lives in /routes.
// Middleware configuration happens here.
//
// Think of this file like a PLC main program:
//   - It initialises subsystems (middleware)
//   - It wires up inputs to outputs (routes)
//   - It starts the control loop (app.listen)
// ============================================

require('dotenv').config();
const express = require('express');

const authRouter = require('./routes/auth');
const protectedRouter = require('./routes/protected');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Global Middleware ──
// express.json() parses incoming JSON request bodies.
// Without this, req.body would be undefined for POST/PUT requests.
// It reads the raw bytes from the request stream and attaches
// the parsed object to req.body before your route handler runs.
app.use(express.json());

// ── Route Mounting ──
// Public routes — no authentication required.
// Anyone can hit these endpoints without a token.
app.use('/api/auth', authRouter);

// Protected routes — auth middleware is applied INSIDE the router.
// This is a common pattern: keep the auth concern close to the routes
// that need it, rather than centralising it here.
app.use('/api/protected', protectedRouter);

// ── Health Check ──
// A simple endpoint to verify the server is alive.
// Also serves as a quick reference for the available routes.
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Auth Workshop API is running',
    endpoints: {
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      profile: 'GET /api/protected/profile (requires Bearer token)',
      dashboard: 'GET /api/protected/dashboard (requires Bearer token)'
    }
  });
});

// ── Start Server ──
app.listen(PORT, () => {
  console.log(`\n🔐 Auth Workshop API running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/`);
  console.log(`   Register:     POST http://localhost:${PORT}/api/auth/register`);
  console.log(`   Login:        POST http://localhost:${PORT}/api/auth/login`);
  console.log(`   Profile:      GET  http://localhost:${PORT}/api/protected/profile\n`);
});
