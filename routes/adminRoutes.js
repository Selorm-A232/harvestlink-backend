const express = require('express');
const pool = require('../config/db');

const router = express.Router();

router.get('/stats', async (req, res) => {
  try {
    const usersCount = await pool.query('SELECT COUNT(*) FROM users');
    const listingsCount = await pool.query('SELECT COUNT(*) FROM listings');
    const inquiriesCount = await pool.query('SELECT COUNT(*) FROM inquiries');
    const guidesCount = await pool.query('SELECT COUNT(*) FROM guides');

    res.status(200).json({
      total_users: parseInt(usersCount.rows[0].count),
      total_listings: parseInt(listingsCount.rows[0].count),
      total_inquiries: parseInt(inquiriesCount.rows[0].count),
      total_guides: parseInt(guidesCount.rows[0].count)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/users', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT user_id, full_name, email, role, region_location, preferred_market, contact_info, created_at
       FROM users ORDER BY created_at DESC`
    );

    res.status(200).json({
      count: result.rows.length,
      users: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/users/:id/role', async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!role) {
    return res.status(400).json({ error: 'New role is required!' });
  }

  try {
    const result = await pool.query(
      `UPDATE users SET role = $1 WHERE user_id = $2
       RETURNING user_id, full_name, email, role`,
      [role, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({
      message: 'User role updated successfully',
      user: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/users/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `DELETE FROM users WHERE user_id = $1 RETURNING user_id, full_name, email`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({
      message: 'User deleted successfully',
      user: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;