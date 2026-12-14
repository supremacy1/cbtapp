const router = require('express').Router();
const db = require('../db');
const auth = require('../middleware/auth');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const EXAM_TYPES = new Set(['JAMB', 'WAEC', 'Post-UTME']);

function createToken(id) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

router.post('/register', async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const password = body.password;

  if (!name || !email || !phone || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({
      error: 'Enter your name, email, phone, and a password of at least 8 characters.',
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ error: 'Authentication is not configured.' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await db.promise().execute(
      'INSERT INTO users(name,email,password,phone) VALUES(?,?,?,?)',
      [name, email, passwordHash, phone],
    );
    const user = { id: result.insertId, name, email, phone, examType: null, isPremium: false };
    return res.status(201).json({ token: createToken(user.id), user });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    console.error('Registration failed:', error.message);
    return res.status(500).json({ error: 'Could not create the account.' });
  }
});

router.post('/login', async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = body.password;

  if (!email || typeof password !== 'string') {
    return res.status(400).json({ error: 'Enter your email and password.' });
  }
  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ error: 'Authentication is not configured.' });
  }

  try {
    const [rows] = await db.promise().execute(
      'SELECT id,name,email,phone,exam_type,is_premium,password FROM users WHERE email=?',
      [email],
    );
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password))) {
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }

    const row = rows[0];
    const user = {
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      examType: row.exam_type,
      isPremium: Boolean(row.is_premium),
    };
    return res.json({ token: createToken(user.id), user });
  } catch (error) {
    console.error('Login failed:', error.message);
    return res.status(500).json({ error: 'Could not log in.' });
  }
});

router.get('/me', auth, async (req, res) => {
  try {
    const [rows] = await db.promise().execute(
      'SELECT id,name,email,phone,exam_type,is_premium FROM users WHERE id=?',
      [req.user.id],
    );
    if (!rows.length) {
      return res.sendStatus(401);
    }
    const row = rows[0];
    return res.json({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      examType: row.exam_type,
      isPremium: Boolean(row.is_premium),
    });
  } catch (error) {
    console.error('Profile lookup failed:', error.message);
    return res.status(500).json({ error: 'Could not load your profile.' });
  }
});

router.patch('/me', auth, async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  if (!EXAM_TYPES.has(body.examType)) {
    return res.status(400).json({ error: 'Choose JAMB, WAEC, or Post-UTME.' });
  }

  try {
    const [result] = await db.promise().execute(
      'UPDATE users SET exam_type=? WHERE id=?',
      [body.examType, req.user.id],
    );
    if (!result.affectedRows) {
      const [rows] = await db.promise().execute(
        'SELECT id FROM users WHERE id=?',
        [req.user.id],
      );
      if (!rows.length) return res.sendStatus(401);
    }

    return res.json({ examType: body.examType });
  } catch (error) {
    console.error('Exam type update failed:', error.message);
    return res.status(500).json({ error: 'Could not save your exam type.' });
  }
});

module.exports = router;
