const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// list staff with filtering by department, role(post), and hire date interval
router.get('/', requireAuth, async (req, res) => {
  try {
    const { departmentId, postId, hiredFrom, hiredTo } = req.query;

    const where = [];
    const params = [];

    if (departmentId) {
      where.push('s.depId = ?');
      params.push(departmentId);
    }
    if (postId) {
      where.push('s.postId = ?');
      params.push(postId);
    }
    if (hiredFrom) {
      where.push('r.hireDate >= ?');
      params.push(hiredFrom);
    }
    if (hiredTo) {
      where.push('r.hireDate <= ?');
      params.push(hiredTo);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT
          s.employeeId,
          s.depId AS departmentId,
          s.postId,
          s.firstName,
          s.lastName,
          s.gender,
          s.dob,
          s.email,
          s.phone,
          s.address,
          d.depName,
          p.postTitle,
          r.recId,
          r.hireDate,
          r.salary,
          r.status
       FROM staff s
       JOIN department d ON d.depId = s.depId
       JOIN post p ON p.postId = s.postId
       LEFT JOIN recruitment r ON r.employeeId = s.employeeId
       ${whereSql}
       ORDER BY s.employeeId DESC`,
      params
    );

    return res.json({ staff: rows });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const {
      departmentId,
      postId,
      firstName,
      lastName,
      gender,
      dob,
      email,
      phone,
      address,
      hireDate,
      salary,
      status,
    } = req.body;

    if (!departmentId || !postId || !firstName || !lastName || !email || !hireDate || !salary) {
      return res.status(400).json({ message: 'Please fill all required fields' });
    }

    const [result] = await connection.query(
      `INSERT INTO staff
        (depId, postId, firstName, lastName, gender, dob, email, phone, address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [departmentId, postId, firstName, lastName, gender, dob, email, phone, address]
    );

    const employeeId = result.insertId;

    await connection.query(
      `INSERT INTO recruitment (employeeId, hireDate, salary, status)
       VALUES (?, ?, ?, ?)`,
      [employeeId, hireDate, salary, status || 'Active']
    );

    await connection.commit();
    return res.status(201).json({ message: 'Staff created', employeeId });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ message: 'FK reference error: department or post does not exist' });
    }
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Duplicate email/phone or unique field error' });
    }
    return res.status(500).json({ message: error.message });
  } finally {
    connection.release();
  }
});

router.put('/:employeeId', requireAuth, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { employeeId } = req.params;
    const {
      departmentId,
      postId,
      firstName,
      lastName,
      gender,
      dob,
      email,
      phone,
      address,
      hireDate,
      salary,
      status,
    } = req.body;

    await connection.query(
      `UPDATE staff
       SET depId = ?, postId = ?, firstName = ?, lastName = ?, gender = ?, dob = ?,
           email = ?, phone = ?, address = ?
       WHERE employeeId = ?`,
      [departmentId, postId, firstName, lastName, gender, dob, email, phone, address, employeeId]
    );

    await connection.query(
      `UPDATE recruitment
       SET hireDate = ?, salary = ?, status = ?
       WHERE employeeId = ?`,
      [hireDate, salary, status, employeeId]
    );

    await connection.commit();
    return res.json({ message: 'Staff updated' });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ message: 'FK reference error: department or post does not exist' });
    }
    return res.status(500).json({ message: error.message });
  } finally {
    connection.release();
  }
});

router.delete('/:employeeId', requireAuth, async (req, res) => {
  try {
    const { employeeId } = req.params;
    await pool.query('DELETE FROM staff WHERE employeeId = ?', [employeeId]);
    return res.json({ message: 'Staff deleted' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
