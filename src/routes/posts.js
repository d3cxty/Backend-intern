const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT postId, postTitle FROM post ORDER BY postTitle');
    return res.json({ posts: rows });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { postTitle } = req.body;
    if (!postTitle || !postTitle.trim()) {
      return res.status(400).json({ message: 'Post title is required' });
    }

    const [result] = await pool.query('INSERT INTO post (postTitle) VALUES (?)', [postTitle.trim()]);
    return res.status(201).json({ message: 'Post added', postId: result.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Post already exists' });
    }
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
