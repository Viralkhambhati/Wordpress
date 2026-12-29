const { hashPassword, verifyPassword, signToken } = require('../utils/auth');
const { create: createUser, findByEmail } = require('../models/User');

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
};

function register(req, res) {
  try {
    const { name, email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    if (findByEmail(email)) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const user = createUser({ name: name || '', email, password: hashPassword(password), role: 'customer' });
    const token = signToken({ userId: user.id, role: user.role });

    res.cookie('token', token, COOKIE_OPTIONS);

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

function login(req, res) {
  try {
    const { email, password } = req.body || {};

    const user = findByEmail(email);

    if (!user || !verifyPassword(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signToken({ userId: user.id, role: user.role });

    res.cookie('token', token, COOKIE_OPTIONS);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

function logout(_req, res) {
  res.clearCookie('token', COOKIE_OPTIONS);
  res.status(204).end();
}

function me(req, res) {
  res.json({ user: req.user });
}

module.exports = { register, login, logout, me };