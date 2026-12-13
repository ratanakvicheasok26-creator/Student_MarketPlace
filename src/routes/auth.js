const express = require('express');
const crypto = require('node:crypto');
const {
  createUser,
  countUsers,
  getUserByEmail,
  getUserById,
  createSession,
  deleteSession
} = require('../db/database.js');
const { hashPassword, verifyPassword } = require('../auth/passwords.js');
const { SESSION_COOKIE } = require('../middleware/auth.js');

const router = express.Router();

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ADMIN_EMAIL = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    campusArea: user.campusArea,
    role: user.role || 'student',
    createdAt: user.createdAt
  };
}

/**
 * The first account (or one matching ADMIN_EMAIL) becomes a moderator so the
 * moderation queue is usable out of the box on a fresh database.
 */
function resolveRegistrationRole(email) {
  if (ADMIN_EMAIL && email === ADMIN_EMAIL) {
    return 'admin';
  }
  return countUsers() === 0 ? 'admin' : 'student';
}

function startSession(res, userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  createSession({
    token,
    userId,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString()
  });

  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: SESSION_TTL_MS,
    path: '/'
  });
}

function validateRegistration(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: ['Request body must be a JSON object'] };
  }

  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const campusArea = typeof body.campusArea === 'string' ? body.campusArea.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (name.length < 2 || name.length > 80) {
    errors.push('name must be between 2 and 80 characters');
  }
  if (!EMAIL_PATTERN.test(email)) {
    errors.push('email must be a valid email address');
  }
  if (campusArea.length < 2 || campusArea.length > 120) {
    errors.push('campusArea must be between 2 and 120 characters');
  }
  if (password.length < 6 || password.length > 200) {
    errors.push('password must be between 6 and 200 characters');
  }

  if (errors.length > 0) {
    return { errors };
  }

  return { errors: [], data: { name, email, campusArea, password } };
}

/**
 * POST /api/auth/register
 * Create an account, start a session, and return the public user.
 */
router.post('/register', (req, res) => {
  const { errors, data } = validateRegistration(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], details: errors });
  }

  if (getUserByEmail(data.email)) {
    return res.status(409).json({ error: 'An account with that email already exists' });
  }

  const user = createUser({
    name: data.name,
    email: data.email,
    passwordHash: hashPassword(data.password),
    campusArea: data.campusArea,
    role: resolveRegistrationRole(data.email)
  });

  startSession(res, user.id);
  return res.status(201).json({ user: publicUser(user) });
});

/**
 * POST /api/auth/login
 * Verify credentials, start a session, and return the public user.
 */
router.post('/login', (req, res) => {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ error: 'Request body must be a JSON object' });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  const record = getUserByEmail(email);
  if (!record || !verifyPassword(password, record.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const user = getUserById(record.id);
  startSession(res, user.id);
  return res.json({ user: publicUser(user) });
});

/**
 * POST /api/auth/logout
 * Destroy the current session and clear the cookie.
 */
router.post('/logout', (req, res) => {
  deleteSession(req.sessionToken);
  res.clearCookie(SESSION_COOKIE, { path: '/' });
  return res.json({ ok: true });
});

/**
 * GET /api/auth/me
 * Return the current session user or null when logged out.
 */
router.get('/me', (req, res) => {
  if (!req.user) {
    return res.json({ user: null });
  }
  return res.json({ user: publicUser(req.user) });
});

module.exports = router;
