const express = require('express');
const {
  VALID_STATUSES,
  queryListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
  getFilterOptions,
  getInquiryById,
  findInquiryByListingAndBuyer,
  createInquiry,
  addMessage,
  findOpenReportByListingAndReporter,
  createReport
} = require('../db/database.js');
const { requireAuth } = require('../middleware/auth.js');

const router = express.Router();

const REQUIRED_TEXT_FIELDS = ['title', 'category', 'condition', 'campusArea', 'description'];

const TEXT_FIELD_MAX_LENGTHS = {
  title: 120,
  category: 60,
  condition: 40,
  campusArea: 120,
  description: 2000
};

const REPORT_REASONS = [
  'Prohibited item',
  'Scam or fraud',
  'Inappropriate content',
  'Wrong category',
  'Other'
];

const STATUS_TRANSITIONS = {
  Available: ['Reserved', 'Sold'],
  Reserved: ['Available', 'Sold'],
  Sold: ['Available']
};

/**
 * A listing is manageable by its owner, an admin, or any signed-in user when it has no owner (legacy seed data).
 */
function canManageListing(user, listing) {
  if (user.role === 'admin') {
    return true;
  }
  return listing.sellerId === null || listing.sellerId === user.id;
}

/**
 * Whether a status change follows the Available -> Reserved -> Sold lifecycle.
 */
function isStatusTransitionAllowed(from, to) {
  if (from === to) {
    return true;
  }
  return (STATUS_TRANSITIONS[from] || []).includes(to);
}

/**
 * Validate and normalize listing payload for create (partial=false) or update (partial=true).
 */
function validateListingPayload(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: ['Request body must be a JSON object'] };
  }

  const errors = [];
  const data = {};

  for (const field of REQUIRED_TEXT_FIELDS) {
    const hasField = Object.hasOwn(body, field);
    if (!hasField) {
      if (!partial) {
        errors.push(`${field} is required`);
      }
      continue;
    }

    if (typeof body[field] !== 'string' || body[field].trim().length === 0) {
      errors.push(`${field} must be a non-empty string`);
    } else if (body[field].trim().length > TEXT_FIELD_MAX_LENGTHS[field]) {
      errors.push(`${field} must be ${TEXT_FIELD_MAX_LENGTHS[field]} characters or fewer`);
    } else {
      data[field] = body[field].trim();
    }
  }

  if (Object.hasOwn(body, 'price')) {
    const rawPrice = body.price;
    const isBlankString = typeof rawPrice === 'string' && rawPrice.trim() === '';
    const isWrongType =
      rawPrice === null ||
      typeof rawPrice === 'boolean' ||
      (typeof rawPrice === 'object' && rawPrice !== null);
    const numericPrice = typeof rawPrice === 'number' ? rawPrice : Number(rawPrice);
    if (isBlankString || isWrongType || !Number.isFinite(numericPrice) || numericPrice < 0) {
      errors.push('price must be a non-negative number');
    } else {
      data.price = numericPrice;
    }
  } else if (!partial) {
    errors.push('price is required');
  }

  if (Object.hasOwn(body, 'status')) {
    if (typeof body.status !== 'string' || !VALID_STATUSES.includes(body.status.trim())) {
      errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}`);
    } else {
      data.status = body.status.trim();
    }
  } else if (!partial) {
    data.status = 'Available';
  }

  if (Object.hasOwn(body, 'imageUrl')) {
    const rawImage = body.imageUrl;
    if (rawImage === null || rawImage === '') {
      data.imageUrl = null;
    } else if (typeof rawImage !== 'string') {
      errors.push('imageUrl must be a string URL');
    } else {
      const trimmedImage = rawImage.trim();
      if (trimmedImage === '') {
        data.imageUrl = null;
      } else if (trimmedImage.length > 500 || !/^https?:\/\/\S+$/i.test(trimmedImage)) {
        errors.push('imageUrl must be a valid http(s) URL (max 500 characters)');
      } else {
        data.imageUrl = trimmedImage;
      }
    }
  }

  if (partial && errors.length === 0 && Object.keys(data).length === 0) {
    errors.push('At least one valid field must be provided to update');
  }

  return { errors, data };
}

/**
 * GET /api/listings
 * Supports optional query params: q, category, condition, status.
 */
router.get('/', (req, res) => {
  const { q, category, condition, status, minPrice, maxPrice, sort } = req.query;
  const listings = queryListings({ q, category, condition, status, minPrice, maxPrice, sort });
  res.json({
    count: listings.length,
    listings
  });
});

/**
 * GET /api/listings/filters
 * Returns distinct category, condition, and status values for UI dropdowns.
 */
router.get('/filters', (_req, res) => {
  const options = getFilterOptions();
  res.json(options);
});

/**
 * GET /api/listings/:id
 * Returns a single listing or 404 when not found.
 */
router.get('/:id', (req, res) => {
  const listing = getListingById(req.params.id);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found' });
  }
  return res.json({ listing });
});

/**
 * POST /api/listings
 * Create a new listing owned by the signed-in user and persist it in SQLite.
 */
router.post('/', requireAuth, (req, res) => {
  const { errors, data } = validateListingPayload(req.body, { partial: false });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], details: errors });
  }

  const listing = createListing({
    ...data,
    sellerName: req.user.name,
    sellerId: req.user.id
  });
  return res.status(201).json({ listing });
});

/**
 * PATCH /api/listings/:id
 * Partially update a listing the user owns (or a legacy unowned listing).
 */
router.patch('/:id', requireAuth, (req, res) => {
  const existing = getListingById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Listing not found' });
  }
  if (!canManageListing(req.user, existing)) {
    return res.status(403).json({ error: 'You can only manage your own listings' });
  }

  const { errors, data } = validateListingPayload(req.body, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], details: errors });
  }

  if (data.status && !isStatusTransitionAllowed(existing.status, data.status)) {
    return res.status(400).json({
      error: `Status cannot change from ${existing.status} to ${data.status}`
    });
  }

  const listing = updateListing(existing.id, data);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found' });
  }

  return res.json({ listing });
});

/**
 * DELETE /api/listings/:id
 * Delete a listing the user owns (or a legacy unowned listing) from SQLite.
 */
router.delete('/:id', requireAuth, (req, res) => {
  const existing = getListingById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Listing not found' });
  }
  if (!canManageListing(req.user, existing)) {
    return res.status(403).json({ error: 'You can only manage your own listings' });
  }

  deleteListing(existing.id);
  return res.json({ deleted: true, id: String(existing.id) });
});

/**
 * POST /api/listings/:id/inquiries
 * Express interest in a listing by sending the seller an inquiry message.
 */
router.post('/:id/inquiries', requireAuth, (req, res) => {
  const listing = getListingById(req.params.id);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found' });
  }
  if (listing.sellerId === null) {
    return res.status(400).json({ error: 'This listing cannot receive inquiries' });
  }
  if (listing.sellerId === req.user.id) {
    return res.status(400).json({ error: 'You cannot inquire about your own listing' });
  }
  if (listing.status === 'Sold') {
    return res.status(400).json({ error: 'This listing has already been sold' });
  }

  const rawMessage = req.body && typeof req.body.message === 'string' ? req.body.message.trim() : '';
  if (rawMessage.length < 2 || rawMessage.length > 1000) {
    return res.status(400).json({ error: 'message must be between 2 and 1000 characters' });
  }

  let inquiry = findInquiryByListingAndBuyer(listing.id, req.user.id);
  if (!inquiry) {
    inquiry = createInquiry({
      listingId: listing.id,
      buyerId: req.user.id,
      sellerId: listing.sellerId
    });
  }

  const message = addMessage({ inquiryId: inquiry.id, senderId: req.user.id, body: rawMessage });
  return res.status(201).json({ inquiry: getInquiryById(inquiry.id), message });
});

/**
 * POST /api/listings/:id/reports
 * File a moderation report against a listing.
 */
router.post('/:id/reports', requireAuth, (req, res) => {
  const listing = getListingById(req.params.id);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found' });
  }
  if (listing.sellerId === req.user.id) {
    return res.status(400).json({ error: 'You cannot report your own listing' });
  }

  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
  const details = typeof body.details === 'string' ? body.details.trim() : '';

  if (!REPORT_REASONS.includes(reason)) {
    return res.status(400).json({ error: `reason must be one of: ${REPORT_REASONS.join(', ')}` });
  }
  if (details.length > 500) {
    return res.status(400).json({ error: 'details must be 500 characters or fewer' });
  }

  if (findOpenReportByListingAndReporter(listing.id, req.user.id)) {
    return res.status(409).json({ error: 'You have already reported this listing' });
  }

  const report = createReport({
    listingId: listing.id,
    reporterId: req.user.id,
    reason,
    details
  });
  return res.status(201).json({ report });
});

module.exports = router;
