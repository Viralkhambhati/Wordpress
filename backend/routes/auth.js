const express = require('express');
const router = express.Router();
const { hashPassword, verifyPassword, signToken } = require('../utils/auth');
const { authenticate } = require('../middleware/auth');
const { create: createUser, findByEmail, findById } = require('../models/User');

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    if (findByEmail(email)) return res.status(409).json({ error: 'Email already registered' });
    const user = createUser({ name: name || '', email, password: hashPassword(password), role: 'customer' });
    const token = signToken({ userId: user.id, role: user.role });
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax', path: '/' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const user = findByEmail(email);
    if (!user || !verifyPassword(password, user.password)) return res.status(401).json({ error: 'Invalid credentials' });
    const token = signToken({ userId: user.id, role: user.role });
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax', path: '/' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/logout', (_req, res) => {
  res.clearCookie('token', { path: '/' });
  res.json({ ok: true });
});

router.get('/me', authenticate, (_req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
