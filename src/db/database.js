const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const mockListings = require('../data/mockListings.js');

const DEFAULT_DB_PATH = path.resolve(__dirname, '../../data/student_market.db');

let dbInstance = null;

/**
 * Initialize the SQLite database, create schema, and seed mock listings if empty.
 */
function initDatabase(dbPath = process.env.DB_PATH || DEFAULT_DB_PATH) {
  if (dbInstance) {
    return dbInstance;
  }

  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS listings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      price REAL NOT NULL,
      category TEXT NOT NULL,
      condition TEXT NOT NULL,
      seller_name TEXT NOT NULL,
      campus_area TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Available',
      posted_at TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      campus_area TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      created_at TEXT NOT NULL
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      listing_id INTEGER NOT NULL,
      buyer_id INTEGER NOT NULL,
      seller_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE (listing_id, buyer_id),
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
      FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      inquiry_id INTEGER NOT NULL,
      sender_id INTEGER NOT NULL,
      body TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (inquiry_id) REFERENCES inquiries(id) ON DELETE CASCADE,
      FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      listing_id INTEGER NOT NULL,
      reporter_id INTEGER NOT NULL,
      reason TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Open',
      created_at TEXT NOT NULL,
      resolved_at TEXT,
      resolved_by INTEGER,
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
      FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (resolved_by) REFERENCES users(id)
    );
  `);

  migrateListingsSchema(db);
  migrateUsersSchema(db);
  migrateMessagesSchema(db);
  seedListingsIfEmpty(db);
  dbInstance = db;
  return dbInstance;
}

/**
 * Add newer listing columns (e.g. seller_id) to databases created by earlier bricks.
 */
function migrateListingsSchema(db) {
  const columns = db.prepare('PRAGMA table_info(listings)').all();
  if (!columns.some((column) => column.name === 'seller_id')) {
    db.exec('ALTER TABLE listings ADD COLUMN seller_id INTEGER REFERENCES users(id)');
  }
  if (!columns.some((column) => column.name === 'image_url')) {
    db.exec('ALTER TABLE listings ADD COLUMN image_url TEXT');
  }
}

/**
 * Add the user role column (default 'student') to databases created by earlier bricks.
 */
function migrateUsersSchema(db) {
  const columns = db.prepare('PRAGMA table_info(users)').all();
  const hasRole = columns.some((column) => column.name === 'role');
  if (!hasRole) {
    db.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'student'");
  }
}

/**
 * Add the per-message read flag to databases created by earlier bricks.
 */
function migrateMessagesSchema(db) {
  const columns = db.prepare('PRAGMA table_info(messages)').all();
  const hasIsRead = columns.some((column) => column.name === 'is_read');
  if (!hasIsRead) {
    db.exec('ALTER TABLE messages ADD COLUMN is_read INTEGER NOT NULL DEFAULT 0');
  }
}

/**
 * Close the cached SQLite database connection if open (useful for tests).
 */
function closeDatabase() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

function seedListingsIfEmpty(db) {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM listings').get();
  if (count > 0) {
    return;
  }

  const insert = db.prepare(`
    INSERT INTO listings (
      id, title, price, category, condition,
      seller_name, campus_area, status, posted_at, description
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  try {
    for (const item of mockListings) {
      insert.run(
        Number(item.id),
        item.title,
        item.price,
        item.category,
        item.condition,
        item.sellerName,
        item.campusArea,
        item.status,
        item.postedAt,
        item.description
      );
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

const LISTING_COLUMNS = `
  id,
  title,
  price,
  category,
  condition,
  seller_name AS sellerName,
  campus_area AS campusArea,
  status,
  posted_at AS postedAt,
  description,
  seller_id AS sellerId,
  image_url AS imageUrl
`;

function formatListingRow(row) {
  return {
    ...row,
    id: String(row.id),
    sellerId: row.sellerId == null ? null : String(row.sellerId)
  };
}

const LISTING_SORTS = {
  newest: 'posted_at DESC, id DESC',
  oldest: 'posted_at ASC, id ASC',
  price_asc: 'price ASC, id DESC',
  price_desc: 'price DESC, id DESC',
  title: 'LOWER(title) ASC, id ASC'
};

/**
 * Fetch listings matching optional search, filter, price, and sort criteria.
 */
function queryListings({
  q = '',
  category = '',
  condition = '',
  status = '',
  minPrice = '',
  maxPrice = '',
  sort = ''
} = {}) {
  const db = initDatabase();
  const clauses = [];
  const params = [];

  const trimmedQuery = String(q).trim();
  if (trimmedQuery) {
    const pattern = `%${trimmedQuery.toLowerCase()}%`;
    clauses.push(
      '(LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(campus_area) LIKE ? OR LOWER(category) LIKE ? OR LOWER(seller_name) LIKE ?)'
    );
    params.push(pattern, pattern, pattern, pattern, pattern);
  }

  const trimmedCategory = String(category).trim();
  if (trimmedCategory && trimmedCategory.toLowerCase() !== 'all') {
    clauses.push('category = ?');
    params.push(trimmedCategory);
  }

  const trimmedCondition = String(condition).trim();
  if (trimmedCondition && trimmedCondition.toLowerCase() !== 'all') {
    clauses.push('condition = ?');
    params.push(trimmedCondition);
  }

  const trimmedStatus = String(status).trim();
  if (trimmedStatus && trimmedStatus.toLowerCase() !== 'all') {
    clauses.push('status = ?');
    params.push(trimmedStatus);
  }

  const parsedMin = Number(minPrice);
  if (String(minPrice).trim() !== '' && Number.isFinite(parsedMin) && parsedMin >= 0) {
    clauses.push('price >= ?');
    params.push(parsedMin);
  }

  const parsedMax = Number(maxPrice);
  if (String(maxPrice).trim() !== '' && Number.isFinite(parsedMax) && parsedMax >= 0) {
    clauses.push('price <= ?');
    params.push(parsedMax);
  }

  const orderBy = LISTING_SORTS[String(sort).trim()] || LISTING_SORTS.newest;
  const whereClause = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const sql = `
    SELECT ${LISTING_COLUMNS}
    FROM listings
    ${whereClause}
    ORDER BY ${orderBy}
  `;

  return db.prepare(sql).all(...params).map(formatListingRow);
}

/**
 * Fetch all listings ordered from newest to oldest.
 */
function getAllListings() {
  return queryListings();
}

const VALID_STATUSES = ['Available', 'Reserved', 'Sold'];

const UPDATABLE_COLUMN_MAP = {
  title: 'title',
  price: 'price',
  category: 'category',
  condition: 'condition',
  sellerName: 'seller_name',
  campusArea: 'campus_area',
  status: 'status',
  description: 'description',
  imageUrl: 'image_url'
};

function parsePositiveId(id) {
  const numericId = Number(id);
  return Number.isInteger(numericId) && numericId > 0 ? numericId : null;
}

/**
 * Fetch a single listing by ID, or null if it does not exist.
 */
function getListingById(id) {
  const numericId = parsePositiveId(id);
  if (!numericId) {
    return null;
  }

  const db = initDatabase();
  const row = db
    .prepare(`SELECT ${LISTING_COLUMNS} FROM listings WHERE id = ?`)
    .get(numericId);

  return row ? formatListingRow(row) : null;
}

/**
 * Insert a new listing into SQLite and return the created record.
 */
function createListing({
  title,
  price,
  category,
  condition,
  sellerName,
  campusArea,
  status = 'Available',
  description,
  sellerId = null,
  imageUrl = null,
  postedAt = new Date().toISOString()
}) {
  const db = initDatabase();
  const result = db
    .prepare(`
      INSERT INTO listings (
        title, price, category, condition,
        seller_name, campus_area, status, posted_at, description, seller_id, image_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      title,
      price,
      category,
      condition,
      sellerName,
      campusArea,
      status,
      postedAt,
      description,
      sellerId,
      imageUrl
    );

  return getListingById(Number(result.lastInsertRowid));
}

/**
 * Update specific fields on an existing listing and return the updated record, or null if not found.
 */
function updateListing(id, updates) {
  const numericId = parsePositiveId(id);
  if (!numericId) {
    return null;
  }

  const assignments = [];
  const params = [];

  for (const [field, column] of Object.entries(UPDATABLE_COLUMN_MAP)) {
    if (Object.hasOwn(updates, field)) {
      assignments.push(`${column} = ?`);
      params.push(updates[field]);
    }
  }

  if (assignments.length === 0) {
    return getListingById(numericId);
  }

  const db = initDatabase();
  const result = db
    .prepare(`UPDATE listings SET ${assignments.join(', ')} WHERE id = ?`)
    .run(...params, numericId);

  if (result.changes === 0) {
    return null;
  }

  return getListingById(numericId);
}

/**
 * Delete a listing by ID; returns true when deleted or false when not found.
 */
function deleteListing(id) {
  const numericId = parsePositiveId(id);
  if (!numericId) {
    return false;
  }

  const db = initDatabase();
  const result = db.prepare('DELETE FROM listings WHERE id = ?').run(numericId);
  return result.changes > 0;
}

/**
 * Create a new user account and return the public record.
 */
function createUser({
  name,
  email,
  passwordHash,
  campusArea,
  role = 'student',
  createdAt = new Date().toISOString()
}) {
  const db = initDatabase();
  const result = db
    .prepare(`
      INSERT INTO users (name, email, password_hash, campus_area, role, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .run(name, email, passwordHash, campusArea, role, createdAt);

  return getUserById(Number(result.lastInsertRowid));
}

/**
 * Count registered accounts (used to bootstrap the first moderator).
 */
function countUsers() {
  const db = initDatabase();
  const row = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  return row ? Number(row.count) : 0;
}

/**
 * Fetch the public profile for a user by ID, or null when not found.
 */
function getUserById(id) {
  const numericId = parsePositiveId(id);
  if (!numericId) {
    return null;
  }

  const db = initDatabase();
  const row = db
    .prepare(`
      SELECT id, name, email, campus_area AS campusArea, role, created_at AS createdAt
      FROM users
      WHERE id = ?
    `)
    .get(numericId);

  return row ? { ...row, id: String(row.id) } : null;
}

/**
 * Fetch a user by email (case-insensitive), including the password hash for login.
 */
function getUserByEmail(email) {
  const db = initDatabase();
  const row = db
    .prepare(`
      SELECT id, name, email, password_hash AS passwordHash,
             campus_area AS campusArea, role, created_at AS createdAt
      FROM users
      WHERE LOWER(email) = LOWER(?)
    `)
    .get(String(email).trim());

  return row ? { ...row, id: String(row.id) } : null;
}

/**
 * Update a user's editable profile fields and keep their listings' seller name in sync.
 */
function updateUserProfile(id, { name, campusArea }) {
  const numericId = parsePositiveId(id);
  if (!numericId) {
    return null;
  }

  const db = initDatabase();
  db.exec('BEGIN');
  try {
    db.prepare('UPDATE users SET name = ?, campus_area = ? WHERE id = ?').run(name, campusArea, numericId);
    db.prepare('UPDATE listings SET seller_name = ? WHERE seller_id = ?').run(name, numericId);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }

  return getUserById(numericId);
}

/**
 * Persist a new login session token.
 */
function createSession({ token, userId, createdAt, expiresAt }) {
  const db = initDatabase();
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(createdAt);
  db.prepare(`
    INSERT INTO sessions (token, user_id, created_at, expires_at)
    VALUES (?, ?, ?, ?)
  `).run(token, Number(userId), createdAt, expiresAt);
}

/**
 * Resolve the user tied to a session token, or null if the token is unknown.
 */
function getUserBySessionToken(token) {
  if (!token) {
    return null;
  }

  const db = initDatabase();
  const row = db
    .prepare(`
      SELECT u.id, u.name, u.email, u.campus_area AS campusArea, u.role,
             u.created_at AS createdAt, s.expires_at AS expiresAt
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token = ?
    `)
    .get(token);

  return row ? { ...row, id: String(row.id) } : null;
}

/**
 * Remove a single session token (logout).
 */
function deleteSession(token) {
  if (!token) {
    return;
  }
  const db = initDatabase();
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

/**
 * Return a seller's listings that are still active (not sold).
 */
function getActiveListingsBySeller(sellerId) {
  const numericId = parsePositiveId(sellerId);
  if (!numericId) {
    return [];
  }

  const db = initDatabase();
  return db
    .prepare(`
      SELECT ${LISTING_COLUMNS}
      FROM listings
      WHERE seller_id = ? AND status != 'Sold'
      ORDER BY posted_at DESC, id DESC
    `)
    .all(numericId)
    .map(formatListingRow);
}

const INQUIRY_SELECT = `
  SELECT i.id, i.listing_id AS listingId, i.buyer_id AS buyerId, i.seller_id AS sellerId,
         i.status, i.created_at AS createdAt, i.updated_at AS updatedAt,
         l.title AS listingTitle, l.status AS listingStatus,
         b.name AS buyerName, s.name AS sellerName,
         (SELECT body FROM messages m WHERE m.inquiry_id = i.id ORDER BY m.id DESC LIMIT 1) AS lastMessage,
         (SELECT COUNT(*) FROM messages m WHERE m.inquiry_id = i.id) AS messageCount
  FROM inquiries i
  JOIN listings l ON l.id = i.listing_id
  JOIN users b ON b.id = i.buyer_id
  JOIN users s ON s.id = i.seller_id
`;

function formatInquiryRow(row) {
  return {
    ...row,
    id: String(row.id),
    listingId: String(row.listingId),
    buyerId: String(row.buyerId),
    sellerId: String(row.sellerId),
    messageCount: row.messageCount == null ? 0 : Number(row.messageCount),
    unreadCount: row.unreadCount == null ? 0 : Number(row.unreadCount)
  };
}

function formatMessageRow(row) {
  return {
    ...row,
    id: String(row.id),
    inquiryId: String(row.inquiryId),
    senderId: String(row.senderId)
  };
}

/**
 * Fetch a single inquiry with participant names and listing title.
 */
function getInquiryById(id) {
  const numericId = parsePositiveId(id);
  if (!numericId) {
    return null;
  }

  const db = initDatabase();
  const row = db.prepare(`${INQUIRY_SELECT} WHERE i.id = ?`).get(numericId);
  return row ? formatInquiryRow(row) : null;
}

/**
 * Find an existing inquiry between a buyer and a specific listing, if any.
 */
function findInquiryByListingAndBuyer(listingId, buyerId) {
  const numericListing = parsePositiveId(listingId);
  const numericBuyer = parsePositiveId(buyerId);
  if (!numericListing || !numericBuyer) {
    return null;
  }

  const db = initDatabase();
  const row = db
    .prepare('SELECT id FROM inquiries WHERE listing_id = ? AND buyer_id = ?')
    .get(numericListing, numericBuyer);
  return row ? getInquiryById(row.id) : null;
}

/**
 * Create an inquiry (buyer contacting a seller about a listing).
 */
function createInquiry({ listingId, buyerId, sellerId, createdAt = new Date().toISOString() }) {
  const db = initDatabase();
  const result = db
    .prepare(`
      INSERT INTO inquiries (listing_id, buyer_id, seller_id, status, created_at, updated_at)
      VALUES (?, ?, ?, 'Open', ?, ?)
    `)
    .run(Number(listingId), Number(buyerId), Number(sellerId), createdAt, createdAt);
  return getInquiryById(Number(result.lastInsertRowid));
}

/**
 * Append a message to an inquiry and bump the thread's updated timestamp.
 */
function addMessage({ inquiryId, senderId, body, createdAt = new Date().toISOString() }) {
  const db = initDatabase();
  const result = db
    .prepare('INSERT INTO messages (inquiry_id, sender_id, body, created_at) VALUES (?, ?, ?, ?)')
    .run(Number(inquiryId), Number(senderId), body, createdAt);
  db.prepare('UPDATE inquiries SET updated_at = ? WHERE id = ?').run(createdAt, Number(inquiryId));

  const row = db
    .prepare(`
      SELECT m.id, m.inquiry_id AS inquiryId, m.sender_id AS senderId,
             m.body, m.created_at AS createdAt, u.name AS senderName
      FROM messages m
      JOIN users u ON u.id = m.sender_id
      WHERE m.id = ?
    `)
    .get(Number(result.lastInsertRowid));
  return row ? formatMessageRow(row) : null;
}

/**
 * Return all messages in an inquiry ordered oldest to newest.
 */
function getMessagesForInquiry(inquiryId) {
  const numericId = parsePositiveId(inquiryId);
  if (!numericId) {
    return [];
  }

  const db = initDatabase();
  return db
    .prepare(`
      SELECT m.id, m.inquiry_id AS inquiryId, m.sender_id AS senderId,
             m.body, m.is_read AS isRead, m.created_at AS createdAt, u.name AS senderName
      FROM messages m
      JOIN users u ON u.id = m.sender_id
      WHERE m.inquiry_id = ?
      ORDER BY m.id ASC
    `)
    .all(numericId)
    .map(formatMessageRow);
}

/**
 * Mark every message in a thread that was not sent by the given user as read.
 */
function markInquiryRead(inquiryId, userId) {
  const numericInquiry = parsePositiveId(inquiryId);
  const numericUser = parsePositiveId(userId);
  if (!numericInquiry || !numericUser) {
    return 0;
  }

  const db = initDatabase();
  const result = db
    .prepare('UPDATE messages SET is_read = 1 WHERE inquiry_id = ? AND sender_id != ? AND is_read = 0')
    .run(numericInquiry, numericUser);
  return Number(result.changes) || 0;
}

/**
 * Count unread messages addressed to a user across all of their conversations.
 */
function countUnreadMessagesForUser(userId) {
  const numericId = parsePositiveId(userId);
  if (!numericId) {
    return 0;
  }

  const db = initDatabase();
  const row = db
    .prepare(`
      SELECT COUNT(*) AS count
      FROM messages m
      JOIN inquiries i ON i.id = m.inquiry_id
      WHERE (i.buyer_id = ? OR i.seller_id = ?)
        AND m.sender_id != ?
        AND m.is_read = 0
    `)
    .get(numericId, numericId, numericId);
  return row ? Number(row.count) : 0;
}

/**
 * List inquiry threads a user participates in (as buyer or seller), newest activity first.
 */
function getInquiriesForUser(userId) {
  const numericId = parsePositiveId(userId);
  if (!numericId) {
    return [];
  }

  const db = initDatabase();
  return db
    .prepare(`
      SELECT i.id, i.listing_id AS listingId, i.buyer_id AS buyerId, i.seller_id AS sellerId,
             i.status, i.created_at AS createdAt, i.updated_at AS updatedAt,
             l.title AS listingTitle, l.status AS listingStatus,
             b.name AS buyerName, s.name AS sellerName,
             (SELECT body FROM messages m WHERE m.inquiry_id = i.id ORDER BY m.id DESC LIMIT 1) AS lastMessage,
             (SELECT COUNT(*) FROM messages m WHERE m.inquiry_id = i.id) AS messageCount,
             (SELECT COUNT(*) FROM messages m
                WHERE m.inquiry_id = i.id AND m.sender_id != ? AND m.is_read = 0) AS unreadCount
      FROM inquiries i
      JOIN listings l ON l.id = i.listing_id
      JOIN users b ON b.id = i.buyer_id
      JOIN users s ON s.id = i.seller_id
      WHERE i.buyer_id = ? OR i.seller_id = ?
      ORDER BY i.updated_at DESC, i.id DESC
    `)
    .all(numericId, numericId, numericId)
    .map(formatInquiryRow);
}

/**
 * Count inquiry threads a user participates in (for the header badge).
 */
function countInquiriesForUser(userId) {
  const numericId = parsePositiveId(userId);
  if (!numericId) {
    return 0;
  }

  const db = initDatabase();
  const row = db
    .prepare('SELECT COUNT(*) AS count FROM inquiries WHERE buyer_id = ? OR seller_id = ?')
    .get(numericId, numericId);
  return row ? Number(row.count) : 0;
}

const REPORT_SELECT = `
  SELECT r.id, r.listing_id AS listingId, r.reporter_id AS reporterId,
         r.reason, r.details, r.status,
         r.created_at AS createdAt, r.resolved_at AS resolvedAt, r.resolved_by AS resolvedBy,
         l.title AS listingTitle, l.status AS listingStatus, l.seller_id AS sellerId,
         u.name AS reporterName
  FROM reports r
  JOIN listings l ON l.id = r.listing_id
  JOIN users u ON u.id = r.reporter_id
`;

function formatReportRow(row) {
  return {
    ...row,
    id: String(row.id),
    listingId: String(row.listingId),
    reporterId: String(row.reporterId),
    sellerId: row.sellerId == null ? null : String(row.sellerId),
    resolvedBy: row.resolvedBy == null ? null : String(row.resolvedBy)
  };
}

/**
 * Fetch a single report with listing and reporter details, or null if not found.
 */
function getReportById(id) {
  const numericId = parsePositiveId(id);
  if (!numericId) {
    return null;
  }

  const db = initDatabase();
  const row = db.prepare(`${REPORT_SELECT} WHERE r.id = ?`).get(numericId);
  return row ? formatReportRow(row) : null;
}

/**
 * Find an unresolved report filed by a specific user against a listing.
 */
function findOpenReportByListingAndReporter(listingId, reporterId) {
  const numericListing = parsePositiveId(listingId);
  const numericReporter = parsePositiveId(reporterId);
  if (!numericListing || !numericReporter) {
    return null;
  }

  const db = initDatabase();
  const row = db
    .prepare(`
      SELECT id FROM reports
      WHERE listing_id = ? AND reporter_id = ? AND status = 'Open'
    `)
    .get(numericListing, numericReporter);
  return row ? getReportById(row.id) : null;
}

/**
 * File a report against a listing and return the created record.
 */
function createReport({
  listingId,
  reporterId,
  reason,
  details = '',
  createdAt = new Date().toISOString()
}) {
  const db = initDatabase();
  const result = db
    .prepare(`
      INSERT INTO reports (listing_id, reporter_id, reason, details, status, created_at)
      VALUES (?, ?, ?, ?, 'Open', ?)
    `)
    .run(Number(listingId), Number(reporterId), reason, details, createdAt);
  return getReportById(Number(result.lastInsertRowid));
}

/**
 * List reports, optionally filtered by status, newest first.
 */
function getReports({ status = '' } = {}) {
  const db = initDatabase();
  const trimmedStatus = String(status).trim();
  const params = [];
  let whereClause = '';

  if (trimmedStatus) {
    whereClause = 'WHERE r.status = ?';
    params.push(trimmedStatus);
  }

  return db
    .prepare(`${REPORT_SELECT} ${whereClause} ORDER BY r.created_at DESC, r.id DESC`)
    .all(...params)
    .map(formatReportRow);
}

/**
 * Resolve or dismiss a report and return the updated record, or null if not found.
 */
function resolveReport(id, { status, resolvedBy, resolvedAt = new Date().toISOString() }) {
  const numericId = parsePositiveId(id);
  if (!numericId) {
    return null;
  }

  const db = initDatabase();
  const result = db
    .prepare('UPDATE reports SET status = ?, resolved_at = ?, resolved_by = ? WHERE id = ?')
    .run(status, resolvedAt, Number(resolvedBy), numericId);

  if (result.changes === 0) {
    return null;
  }

  return getReportById(numericId);
}

/**
 * Return distinct categories, conditions, and statuses available in SQLite.
 */
function getFilterOptions() {
  const db = initDatabase();
  const categories = db
    .prepare('SELECT DISTINCT category FROM listings ORDER BY category ASC')
    .all()
    .map((r) => r.category);
  const conditions = db
    .prepare('SELECT DISTINCT condition FROM listings ORDER BY condition ASC')
    .all()
    .map((r) => r.condition);
  const statuses = db
    .prepare('SELECT DISTINCT status FROM listings ORDER BY status ASC')
    .all()
    .map((r) => r.status);

  return { categories, conditions, statuses };
}

module.exports = {
  VALID_STATUSES,
  initDatabase,
  closeDatabase,
  getAllListings,
  queryListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
  getFilterOptions,
  createUser,
  countUsers,
  getUserById,
  getUserByEmail,
  updateUserProfile,
  createSession,
  getUserBySessionToken,
  deleteSession,
  getActiveListingsBySeller,
  getInquiryById,
  findInquiryByListingAndBuyer,
  createInquiry,
  addMessage,
  getMessagesForInquiry,
  markInquiryRead,
  countUnreadMessagesForUser,
  getInquiriesForUser,
  countInquiriesForUser,
  getReportById,
  findOpenReportByListingAndReporter,
  createReport,
  getReports,
  resolveReport
};