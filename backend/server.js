require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const sequelize = require('./config/pg');

const app = express();
const PORT = process.env.PORT || 5000;

const ensureSchema = require('./middleware/schema');

// local development needs no ROOT_DOMAIN
const devDomain = (process.env.FRONTEND_URL || '').includes('//localhost:3000') ? 'localhost:3000' : '';
const rootDomain = (process.env.ROOT_DOMAIN || process.env.NEXT_PUBLIC_ROOT_DOMAIN || devDomain)
  .trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/+$/, '');
const isSiteSubdomain = (origin) => {
  try {
    return !!rootDomain && new URL(origin).host.endsWith(`.${rootDomain}`);
  } catch {
    return false;
  }
};

const allowedOrigins = (process.env.FRONTEND_URL || '').split(',').map(s => s.trim()).filter(Boolean);
if (!allowedOrigins.length) allowedOrigins.push('*');
const corsOptions = {
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin) || isSiteSubdomain(origin)) cb(null, true);
    else cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
};
app.use(cors(corsOptions));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api', ensureSchema);

app.use('/api/auth', require('./routes/auth'));
app.use('/api/websites', require('./routes/websites'));
app.use('/api/websites', require('./routes/navigation'));
app.use('/api/websites', require('./routes/layouts'));
app.use('/api/pages', require('./routes/pages'));
app.use('/api/media', require('./routes/media'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/forms', require('./routes/forms'));
app.use('/api/public', require('./routes/public'));

if (require.main === module) {
  sequelize.sync({ alter: true }).then(() => {
    app.listen(PORT, () => console.log(`backend running on http://localhost:${PORT}`));
  }).catch((err) => {
    console.error('Database sync failed:', err);
    process.exit(1);
  });
}

module.exports = app;
