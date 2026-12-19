const express = require('express');
const pool = require('../config/db');

const router = express.Router();

router.post('/', async (req, res) => {
  const { author_id, title, crop_category, topic, summary, content } = req.body;

  if (!author_id || !title || !content) {
    return res.status(400).json({ error: 'Author ID, title, and content are required!' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO guides (author_id, title, crop_category, topic, summary, content)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [author_id, title, crop_category || null, topic || null, summary || null, content]
    );

    res.status(201).json({
      message: 'Guide published successfully',
      guide: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/', async (req, res) => {
  const { crop_category, topic } = req.query;

  try {
    let query = `
      SELECT guides.*, users.full_name AS author_name
      FROM guides
      JOIN users ON guides.author_id = users.user_id
    `;
    const conditions = [];
    const values = [];

    if (crop_category) {
      values.push(`%${crop_category}%`);
      conditions.push(`guides.crop_category ILIKE $${values.length}`);
    }

    if (topic) {
      values.push(`%${topic}%`);
      conditions.push(`guides.topic ILIKE $${values.length}`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY guides.created_at DESC';

    const result = await pool.query(query, values);

    res.status(200).json({
      message: 'Guides retrieved successfully',
      count: result.rows.length,
      guides: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `SELECT guides.*, users.full_name AS author_name
       FROM guides
       JOIN users ON guides.author_id = users.user_id
       WHERE guides.guide_id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Guide not found' });
    }

    res.status(200).json({
      message: 'Guide retrieved successfully',
      guide: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { title, crop_category, topic, summary, content } = req.body;

  try {
    const result = await pool.query(
      `UPDATE guides
       SET title = COALESCE($1, title),
           crop_category = COALESCE($2, crop_category),
           topic = COALESCE($3, topic),
           summary = COALESCE($4, summary),
           content = COALESCE($5, content),
           updated_at = NOW()
       WHERE guide_id = $6
       RETURNING *`,
      [title, crop_category, topic, summary, content, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Guide not found' });
    }

    res.status(200).json({
      message: 'Guide updated successfully',
      guide: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM guides WHERE guide_id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Guide not found' });
    }

    res.status(200).json({
      message: 'Guide deleted successfully',
      guide: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;