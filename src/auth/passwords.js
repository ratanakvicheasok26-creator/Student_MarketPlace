const crypto = require('node:crypto');

const KEY_LENGTH = 64;
const SALT_BYTES = 16;

/**
 * Hash a plaintext password using scrypt with a random per-user salt.
 * Returns a self-describing string: `scrypt$<salt>$<hash>`.
 */
function hashPassword(password) {
  const salt = crypto.randomBytes(SALT_BYTES).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, KEY_LENGTH);
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

/**
 * Verify a plaintext password against a stored hash using a timing-safe compare.
 */
function verifyPassword(password, stored) {
  if (typeof stored !== 'string') {
    return false;
  }

  const [scheme, salt, hash] = stored.split('$');
  if (scheme !== 'scrypt' || !salt || !hash) {
    return false;
  }

  const expected = Buffer.from(hash, 'hex');
  if (expected.length === 0) {
    return false;
  }

  const derived = crypto.scryptSync(String(password), salt, expected.length);
  return expected.length === derived.length && crypto.timingSafeEqual(expected, derived);
}

module.exports = { hashPassword, verifyPassword };
