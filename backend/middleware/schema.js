const sequelize = require('../config/pg');

// server.js only runs sequelize.sync() when started directly, so a serverless
// deploy would miss new columns. This adds them once; existing rows get 'path'.
let ready = null;

function ensureSchema(req, res, next) {
  ready = ready || sequelize.query(
    `ALTER TABLE IF EXISTS "websites" ADD COLUMN IF NOT EXISTS "publishMode" VARCHAR(255) NOT NULL DEFAULT 'path'`
  );
  ready.then(() => next()).catch((err) => {
    ready = null;
    console.error('Schema update failed:', err);
    res.status(500).json({ error: 'Database update failed' });
  });
}

module.exports = ensureSchema;
