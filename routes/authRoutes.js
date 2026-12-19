const express = require('express');
const bcrypt = require('bcrypt');
const pool = require('../config/db');

const router = express.Router();


router.post('/register', async (req, res) => {
  const { full_name, email, password, role, region_location, preferred_market, contact_info } = req.body;

  if (!full_name || !email || !password || !role || !region_location || !contact_info) {
    return res.status(400).json({ error: 'All required fields must be filled!' });
  }

  try {
    const password_hash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, region_location, preferred_market, contact_info)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING user_id, full_name, email, role, region_location, preferred_market, contact_info, created_at`,
      [full_name, email, password_hash, role, region_location, preferred_market || null, contact_info]
    );

    res.status(201).json({
      message: 'Account created successfully',
      user: result.rows[0]
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required!' });
  }

  try {
    const result = await pool.query(
      `SELECT * FROM users WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Invalid email or password' });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    delete user.password_hash;

    res.status(200).json({
      message: 'Login successful',
      user: user
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/profile/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `SELECT user_id, full_name, email, role, region_location, preferred_market, contact_info, created_at
       FROM users WHERE user_id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({
      message: 'Profile retrieved successfully',
      user: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/profile/:id', async (req, res) => {
  const { id } = req.params;
  const { full_name, region_location, preferred_market, contact_info } = req.body;

  if (!full_name || !region_location || !contact_info) {
    return res.status(400).json({ error: 'Name, region, and contact info are required!' });
  }

  try {
    const result = await pool.query(
      `UPDATE users
       SET full_name = $1, region_location = $2, preferred_market = $3, contact_info = $4
       WHERE user_id = $5
       RETURNING user_id, full_name, email, role, region_location, preferred_market, contact_info`,
      [full_name, region_location, preferred_market || null, contact_info, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({
      message: 'Profile updated successfully',
      user: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;