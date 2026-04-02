const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT depId, depName FROM department ORDER BY depName');
    return res.json({ departments: rows });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { depName } = req.body;
    if (!depName || !depName.trim()) {
      return res.status(400).json({ message: 'Department name is required' });
    }

    const [result] = await pool.query('INSERT INTO department (depName) VALUES (?)', [depName.trim()]);
    return res.status(201).json({ message: 'Department added', depId: result.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Department already exists' });
    }
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
