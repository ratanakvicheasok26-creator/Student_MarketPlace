const express = require('express');
const { getReports, getReportById, resolveReport } = require('../db/database.js');
const { requireAdmin } = require('../middleware/auth.js');

const router = express.Router();

const RESOLUTION_STATUSES = ['Open', 'Reviewed', 'Dismissed'];

/**
 * GET /api/reports
 * Moderation queue: list reports, optionally filtered by status (?status=Open).
 */
router.get('/', requireAdmin, (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  if (status && !RESOLUTION_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${RESOLUTION_STATUSES.join(', ')}` });
  }

  const reports = getReports({ status });
  return res.json({ count: reports.length, reports });
});

/**
 * PATCH /api/reports/:id
 * Update a report's moderation status (Reviewed or Dismissed).
 */
router.patch('/:id', requireAdmin, (req, res) => {
  const existing = getReportById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Report not found' });
  }

  const status = req.body && typeof req.body.status === 'string' ? req.body.status.trim() : '';
  if (!RESOLUTION_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${RESOLUTION_STATUSES.join(', ')}` });
  }

  const report = resolveReport(existing.id, {
    status,
    resolvedBy: req.user.id,
    resolvedAt: status === 'Open' ? null : new Date().toISOString()
  });
  return res.json({ report });
});

module.exports = router;
