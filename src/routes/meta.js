const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const [departments] = await pool.query('SELECT depId, depName FROM department ORDER BY depName');
    const [posts] = await pool.query('SELECT postId, postTitle FROM post ORDER BY postTitle');
    return res.json({ departments, posts });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
