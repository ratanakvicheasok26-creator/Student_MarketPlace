const express = require('express');
const path = require('node:path');
const { initDatabase } = require('./src/db/database.js');
const { attachUser } = require('./src/middleware/auth.js');
const listingsRouter = require('./src/routes/listings.js');
const authRouter = require('./src/routes/auth.js');
const usersRouter = require('./src/routes/users.js');
const inquiriesRouter = require('./src/routes/inquiries.js');
const reportsRouter = require('./src/routes/reports.js');

/**
 * Create and configure the Express application and initialize SQLite.
 */
function createApp(dbPath) {
  initDatabase(dbPath);

  const app = express();
  app.use(express.json());
  app.use(attachUser);
  // Allow public file or UI file is accessable
  app.use(express.static(path.join(__dirname, 'public')));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      brick: 6,
      db: 'sqlite',
      service: 'student-market-api'
    });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/inquiries', inquiriesRouter);
  app.use('/api/reports', reportsRouter);
  app.use('/api/listings', listingsRouter);

  app.use((err, _req, res, _next) => {
    if (err && (err.type === 'entity.parse.failed' || err instanceof SyntaxError)) {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Student Market server running at http://localhost:${PORT}`);
  });
}

module.exports = { createApp };
