const { getUserBySessionToken } = require('../db/database.js');

const SESSION_COOKIE = 'sm_session';

/**
 * Parse a Cookie request header into a plain object.
 */
function parseCookies(header) {
  const cookies = {};
  if (!header) {
    return cookies;
  }

  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator === -1) {
      continue;
    }
    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    if (!key) {
      continue;
    }
    try {
      cookies[key] = decodeURIComponent(value);
    } catch {
      cookies[key] = value;
    }
  }

  return cookies;
}

/**
 * Resolve the logged-in user (if any) from the session cookie and attach to req.user.
 */
function attachUser(req, _res, next) {
  const token = parseCookies(req.headers.cookie)[SESSION_COOKIE];
  req.sessionToken = token || null;
  req.user = null;

  if (token) {
    const user = getUserBySessionToken(token);
    if (user) {
      const expiresAt = new Date(user.expiresAt).getTime();
      if (!Number.isFinite(expiresAt) || expiresAt > Date.now()) {
        delete user.expiresAt;
        req.user = user;
      }
    }
  }

  next();
}

/**
 * Reject the request with 401 unless a valid session user is attached.
 */
function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  return next();
}

/**
 * Reject the request unless the attached user has the admin role.
 */
function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Administrator access required' });
  }
  return next();
}

module.exports = { SESSION_COOKIE, parseCookies, attachUser, requireAuth, requireAdmin };
