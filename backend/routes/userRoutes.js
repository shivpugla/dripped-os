import express from 'express';
import multer from 'multer';
import { pool } from '../config/db.js';
import { analyzeUserBiometrics } from '../services/aiService.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/analyze', upload.single('photo'), async (req, res) => {
  try {
    const { name, gender } = req.body;
    if (!req.file || !name) {
      return res.status(400).json({ error: 'Name and photo are required.' });
    }

    const biometrics = await analyzeUserBiometrics(req.file.buffer, req.file.mimetype, gender);

    const { rows } = await pool.query(
      `INSERT INTO users (name, gender, skin_tone_hex, undertone, body_shape, face_shape, style_notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING
         id AS "_id",
         name,
         gender,
         skin_tone_hex AS "skinToneHex",
         undertone,
         body_shape AS "bodyShape",
         face_shape AS "faceShape",
         style_notes AS "styleNotes"`,
      [
        name,
        gender,
        biometrics.skinToneHex,
        biometrics.undertone,
        biometrics.bodyShape,
        biometrics.faceShape,
        biometrics.styleNotes,
      ]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Biometric analyze error:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;