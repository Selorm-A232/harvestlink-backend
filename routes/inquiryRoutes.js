const express = require('express');
const pool = require('../config/db');

const router = express.Router();

router.post('/', async (req, res) => {
  const { listing_id, buyer_id, requested_quantity, message } = req.body;

  if (!listing_id || !buyer_id || !requested_quantity) {
    return res.status(400).json({ error: 'Listing ID, buyer ID, and requested quantity are required!' });
  }

  try {
    const listingCheck = await pool.query('SELECT * FROM listings WHERE listing_id = $1', [listing_id]);
    if (listingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Produce listing not found' });
    }

    const result = await pool.query(
      `INSERT INTO inquiries (listing_id, buyer_id, requested_quantity, message, status)
       VALUES ($1, $2, $3, $4, 'Pending')
       RETURNING *`,
      [listing_id, buyer_id, requested_quantity, message || null]
    );

    res.status(201).json({
      message: 'Purchase inquiry sent successfully',
      inquiry: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/seller/:sellerId', async (req, res) => {
  const { sellerId } = req.params;

  try {
    const result = await pool.query(
      `SELECT inquiries.*, listings.produce_name, listings.unit, listings.unit_price,
              users.full_name AS buyer_name, users.contact_info AS buyer_contact
       FROM inquiries
       JOIN listings ON inquiries.listing_id = listings.listing_id
       JOIN users ON inquiries.buyer_id = users.user_id
       WHERE listings.seller_id = $1
       ORDER BY inquiries.created_at DESC`,
      [sellerId]
    );

    res.status(200).json({
      message: 'Seller inquiries retrieved successfully',
      count: result.rows.length,
      inquiries: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/buyer/:buyerId', async (req, res) => {
  const { buyerId } = req.params;

  try {
    const result = await pool.query(
      `SELECT inquiries.*, listings.produce_name, listings.unit, listings.unit_price, listings.market_location,
              users.full_name AS seller_name, users.contact_info AS seller_contact
       FROM inquiries
       JOIN listings ON inquiries.listing_id = listings.listing_id
       JOIN users ON listings.seller_id = users.user_id
       WHERE inquiries.buyer_id = $1
       ORDER BY inquiries.created_at DESC`,
      [buyerId]
    );

    res.status(200).json({
      message: 'Buyer inquiries retrieved successfully',
      count: result.rows.length,
      inquiries: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: 'Status is required!' });
  }

  try {
    const result = await pool.query(
      `UPDATE inquiries
       SET status = $1
       WHERE inquiry_id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Inquiry not found' });
    }

    res.status(200).json({
      message: 'Inquiry status updated successfully',
      inquiry: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;