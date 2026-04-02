const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const [rows] = await pool.query(
      `SELECT u.userId, u.employeeId, u.username, u.password,
              s.firstName, s.lastName
       FROM \`user\` u
       JOIN staff s ON s.employeeId = u.employeeId
       WHERE u.username = ?`,
      [username]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const account = rows[0];
    const isMatch = await bcrypt.compare(password, account.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    req.session.user = {
      userId: account.userId,
      employeeId: account.employeeId,
      username: account.username,
      fullName: `${account.firstName} ${account.lastName}`,
    };

    return res.json({ message: 'Login successful', user: req.session.user });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post('/register', async (req, res) => {
  // simple registration for school project demo
  try {
    const { employeeId, username, password } = req.body;
    if (!employeeId || !username || !password) {
      return res.status(400).json({ message: 'employeeId, username, password are required' });
    }

    const [staffRows] = await pool.query('SELECT employeeId FROM staff WHERE employeeId = ?', [employeeId]);
    if (staffRows.length === 0) {
      return res.status(404).json({ message: 'Employee not found in staff table' });
    }

    const hashed = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO \`user\` (employeeId, username, password) VALUES (?, ?, ?)', [
      employeeId,
      username,
      hashed,
    ]);

    return res.status(201).json({ message: 'User registered' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Username or employee is already linked' });
    }
    return res.status(500).json({ message: error.message });
  }
});

router.get('/me', (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ message: 'Not logged in' });
  }
  return res.json({ user: req.session.user });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    return res.json({ message: 'Logged out' });
  });
});

module.exports = router;
