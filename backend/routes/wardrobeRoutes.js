import express from 'express';
import multer from 'multer';
import { pool } from '../config/db.js';
import { analyzeGarment, generateOutfitRecommendation } from '../services/aiService.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Upload & tag a clothing item
router.post('/upload', upload.single('image'), async (req, res) => {
  try {
    const { userId } = req.body;
    if (!req.file || !userId) {
      return res.status(400).json({ error: 'userId and clothing image are required.' });
    }

    const tags = await analyzeGarment(req.file.buffer, req.file.mimetype);
    const imageUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;

    const { rows } = await pool.query(
      `INSERT INTO wardrobe_items
         (user_id, image_url, category, sub_category, primary_color, color_hex, pattern, fit, formality, season)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING
         id AS "_id",
         user_id AS "userId",
         image_url AS "imageUrl",
         category,
         sub_category AS "subCategory",
         primary_color AS "primaryColor",
         color_hex AS "colorHex",
         pattern,
         fit,
         formality,
         season`,
      [
        userId,
        imageUrl,
        tags.category,
        tags.subCategory,
        tags.primaryColor,
        tags.colorHex,
        tags.pattern,
        tags.fit,
        tags.formality,
        tags.season || ['all-season'],
      ]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Wardrobe upload error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Fetch all garments for a user
router.get('/:userId', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT
         id AS "_id",
         user_id AS "userId",
         image_url AS "imageUrl",
         category,
         sub_category AS "subCategory",
         primary_color AS "primaryColor",
         color_hex AS "colorHex",
         pattern,
         fit,
         formality,
         season
       FROM wardrobe_items
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.params.userId]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Generate an outfit recommendation
router.post('/recommend', async (req, res) => {
  try {
    const { userId, occasion } = req.body;

    const userRes = await pool.query(
      `SELECT id AS "_id", name, gender, undertone, body_shape AS "bodyShape"
       FROM users WHERE id = $1`,
      [userId]
    );
    if (userRes.rows.length === 0) {
      return res.status(404).json({ error: 'User profile not found.' });
    }

    const itemsRes = await pool.query(
      `SELECT
         id AS "_id",
         category,
         sub_category AS "subCategory",
         primary_color AS "primaryColor",
         fit,
         formality
       FROM wardrobe_items
       WHERE user_id = $1`,
      [userId]
    );

    if (itemsRes.rows.length < 2) {
      return res.status(400).json({ error: 'Add at least 2 garments before generating an outfit.' });
    }

    const recommendation = await generateOutfitRecommendation(
      userRes.rows[0],
      itemsRes.rows,
      occasion || 'casual day out'
    );

    res.json(recommendation);
  } catch (err) {
    console.error('Outfit recommendation error:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;