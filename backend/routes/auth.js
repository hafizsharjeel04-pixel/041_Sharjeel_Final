const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const router = express.Router();

// A throwaway hash so a wrong email takes as long to reject as a wrong password.
const DUMMY_HASH = bcrypt.hashSync('not-the-password', 10);

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const { ADMIN_EMAIL, ADMIN_PASSWORD_HASH, JWT_SECRET } = process.env;
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD_HASH || !JWT_SECRET) {
      console.error('ADMIN_EMAIL, ADMIN_PASSWORD_HASH or JWT_SECRET is not set');
      return res.status(500).json({ message: 'Something went wrong on the server' });
    }
    const emailOk = email.trim().toLowerCase() === ADMIN_EMAIL.trim().toLowerCase();
    const passwordOk = await bcrypt.compare(password, emailOk ? ADMIN_PASSWORD_HASH : DUMMY_HASH);
    if (!emailOk || !passwordOk) {
      return res.status(401).json({ message: 'Email or password is incorrect' });
    }
    // No expiry by design; change JWT_SECRET to log everyone out.
    const token = jwt.sign({ role: 'admin' }, JWT_SECRET);
    res.status(200).json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong on the server' });
  }
});

module.exports = router;
