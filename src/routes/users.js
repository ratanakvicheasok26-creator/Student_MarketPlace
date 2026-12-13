const express = require('express');
const { getUserById, getActiveListingsBySeller, updateUserProfile } = require('../db/database.js');
const { requireAuth } = require('../middleware/auth.js');

const router = express.Router();

/**
 * GET /api/users/:id
 * Public seller profile plus their active (non-sold) listings.
 */
router.get('/:id', (req, res) => {
  const user = getUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const listings = getActiveListingsBySeller(user.id);
  return res.json({
    user: {
      id: user.id,
      name: user.name,
      campusArea: user.campusArea,
      createdAt: user.createdAt
    },
    listings,
    activeListingCount: listings.length
  });
});

/**
 * PATCH /api/users/me
 * Update the signed-in user's editable profile fields.
 */
router.patch('/me', requireAuth, (req, res) => {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  const errors = [];
  const updates = {};

  if (Object.hasOwn(body, 'name')) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2 || name.length > 80) {
      errors.push('name must be between 2 and 80 characters');
    } else {
      updates.name = name;
    }
  }

  if (Object.hasOwn(body, 'campusArea')) {
    const campusArea = typeof body.campusArea === 'string' ? body.campusArea.trim() : '';
    if (campusArea.length < 2 || campusArea.length > 120) {
      errors.push('campusArea must be between 2 and 120 characters');
    } else {
      updates.campusArea = campusArea;
    }
  }

  if (!updates.name && !updates.campusArea) {
    if (errors.length === 0) {
      errors.push('Provide a name and/or campusArea to update');
    }
    return res.status(400).json({ error: errors[0], details: errors });
  }
  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], details: errors });
  }

  const user = updateUserProfile(req.user.id, {
    name: updates.name || req.user.name,
    campusArea: updates.campusArea || req.user.campusArea
  });

  return res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      campusArea: user.campusArea,
      role: user.role,
      createdAt: user.createdAt
    }
  });
});

module.exports = router;
