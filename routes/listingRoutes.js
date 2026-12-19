const express = require('express');
const pool = require('../config/db');

const router = express.Router();

router.post('/', async (req, res) => {
  const { seller_id, produce_name, variety, quantity, unit, unit_price, market_location, freshness_status, notes } = req.body;

  if (!seller_id || !produce_name || !quantity || !unit || !unit_price || !market_location) {
    return res.status(400).json({ error: 'All required listing fields must be filled!' });
  }

  try {
    const userCheck = await pool.query('SELECT role FROM users WHERE user_id = $1', [seller_id]);
    if (userCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Seller account not found' });
    }
    if (userCheck.rows[0].role !== 'farmer' && userCheck.rows[0].role !== 'admin') {
      return res.status(403).json({ error: 'Only farmers can post produce listings' });
    }

    const result = await pool.query(
      `INSERT INTO listings (seller_id, produce_name, variety, quantity, unit, unit_price, market_location, freshness_status, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        seller_id,
        produce_name,
        variety || null,
        quantity,
        unit,
        unit_price,
        market_location,
        freshness_status || 'Fresh Harvest',
        notes || null
      ]
    );

    res.status(201).json({
      message: 'Produce listing created successfully',
      listing: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/', async (req, res) => {
  const { produce, location, status, max_price } = req.query;

  try {
    let query = `
      SELECT listings.*, users.full_name AS seller_name, users.contact_info AS seller_contact
      FROM listings
      JOIN users ON listings.seller_id = users.user_id
      WHERE 1=1
    `;
    const values = [];

    if (produce) {
      values.push(`%${produce}%`);
      query += ` AND listings.produce_name ILIKE $${values.length}`;
    }

    if (location) {
      values.push(`%${location}%`);
      query += ` AND listings.market_location ILIKE $${values.length}`;
    }

    if (status) {
      values.push(status);
      query += ` AND listings.freshness_status = $${values.length}`;
    }

    if (max_price) {
      values.push(max_price);
      query += ` AND listings.unit_price <= $${values.length}`;
    }

    query += ` ORDER BY listings.created_at DESC`;

    const result = await pool.query(query, values);

    res.status(200).json({
      message: 'Listings retrieved successfully',
      count: result.rows.length,
      listings: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/seller/:sellerId', async (req, res) => {
  const { sellerId } = req.params;

  try {
    const result = await pool.query(
      `SELECT * FROM listings WHERE seller_id = $1 ORDER BY created_at DESC`,
      [sellerId]
    );

    res.status(200).json({
      message: 'Seller listings retrieved successfully',
      count: result.rows.length,
      listings: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { produce_name, variety, quantity, unit, unit_price, market_location, freshness_status, notes } = req.body;

  if (!produce_name || !quantity || !unit || !unit_price || !market_location || !freshness_status) {
    return res.status(400).json({ error: 'All required fields must be filled to update a listing!' });
  }

  try {
    const result = await pool.query(
      `UPDATE listings
       SET produce_name = $1, variety = $2, quantity = $3, unit = $4, unit_price = $5,
           market_location = $6, freshness_status = $7, notes = $8, updated_at = CURRENT_TIMESTAMP
       WHERE listing_id = $9
       RETURNING *`,
      [produce_name, variety || null, quantity, unit, unit_price, market_location, freshness_status, notes || null, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    res.status(200).json({
      message: 'Listing updated successfully',
      listing: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `DELETE FROM listings WHERE listing_id = $1 RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    res.status(200).json({
      message: 'Listing deleted successfully',
      listing: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;