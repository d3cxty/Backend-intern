const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.recId, r.employeeId, r.hireDate, r.salary, r.status,
              s.firstName, s.lastName
       FROM recruitment r
       JOIN staff s ON s.employeeId = r.employeeId
       ORDER BY r.recId DESC`
    );

    return res.json({ recruitment: rows });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { employeeId, hireDate, salary, status } = req.body;

    if (!employeeId || !hireDate || !salary) {
      return res.status(400).json({ message: 'employeeId, hireDate and salary are required' });
    }

    await pool.query(
      'INSERT INTO recruitment (employeeId, hireDate, salary, status) VALUES (?, ?, ?, ?)',
      [employeeId, hireDate, salary, status || 'Active']
    );

    return res.status(201).json({ message: 'Recruitment record added' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'This employee already has recruitment data' });
    }
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ message: 'Invalid employeeId, staff does not exist' });
    }
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
