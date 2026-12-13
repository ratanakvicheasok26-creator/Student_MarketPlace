const express = require('express');
const {
  getInquiryById,
  getMessagesForInquiry,
  addMessage,
  markInquiryRead,
  getInquiriesForUser,
  countInquiriesForUser,
  countUnreadMessagesForUser
} = require('../db/database.js');
const { requireAuth } = require('../middleware/auth.js');

const router = express.Router();

function isParticipant(inquiry, userId) {
  return inquiry.buyerId === userId || inquiry.sellerId === userId;
}

function toSummary(inquiry, userId) {
  const role = inquiry.buyerId === userId ? 'buyer' : 'seller';
  return {
    id: inquiry.id,
    listingId: inquiry.listingId,
    listingTitle: inquiry.listingTitle,
    listingStatus: inquiry.listingStatus,
    status: inquiry.status,
    role,
    buyerId: inquiry.buyerId,
    buyerName: inquiry.buyerName,
    sellerId: inquiry.sellerId,
    sellerName: inquiry.sellerName,
    otherPartyName: role === 'buyer' ? inquiry.sellerName : inquiry.buyerName,
    lastMessage: inquiry.lastMessage ?? null,
    messageCount: inquiry.messageCount ?? 0,
    unreadCount: inquiry.unreadCount ?? 0,
    createdAt: inquiry.createdAt,
    updatedAt: inquiry.updatedAt
  };
}

/**
 * GET /api/inquiries
 * List the signed-in user's conversations (as buyer or seller).
 */
router.get('/', requireAuth, (req, res) => {
  const inquiries = getInquiriesForUser(req.user.id).map((inquiry) => toSummary(inquiry, req.user.id));
  return res.json({ count: inquiries.length, inquiries });
});

/**
 * GET /api/inquiries/count
 * Number of conversations the signed-in user participates in (header badge).
 */
router.get('/count', requireAuth, (req, res) => {
  return res.json({
    count: countInquiriesForUser(req.user.id),
    unread: countUnreadMessagesForUser(req.user.id)
  });
});

/**
 * GET /api/inquiries/:id
 * Return a conversation thread with its messages (participants only).
 */
router.get('/:id', requireAuth, (req, res) => {
  const inquiry = getInquiryById(req.params.id);
  if (!inquiry) {
    return res.status(404).json({ error: 'Conversation not found' });
  }
  if (!isParticipant(inquiry, req.user.id)) {
    return res.status(403).json({ error: 'You do not have access to this conversation' });
  }

  markInquiryRead(inquiry.id, req.user.id);

  return res.json({
    inquiry: toSummary(inquiry, req.user.id),
    messages: getMessagesForInquiry(inquiry.id)
  });
});

/**
 * POST /api/inquiries/:id/messages
 * Reply within a conversation (participants only).
 */
router.post('/:id/messages', requireAuth, (req, res) => {
  const inquiry = getInquiryById(req.params.id);
  if (!inquiry) {
    return res.status(404).json({ error: 'Conversation not found' });
  }
  if (!isParticipant(inquiry, req.user.id)) {
    return res.status(403).json({ error: 'You do not have access to this conversation' });
  }

  const rawMessage = req.body && typeof req.body.message === 'string' ? req.body.message.trim() : '';
  if (rawMessage.length < 1 || rawMessage.length > 1000) {
    return res.status(400).json({ error: 'message must be between 1 and 1000 characters' });
  }

  const message = addMessage({ inquiryId: inquiry.id, senderId: req.user.id, body: rawMessage });
  return res.status(201).json({ message });
});

module.exports = router;
