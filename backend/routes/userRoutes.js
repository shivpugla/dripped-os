import express from 'express';
import multer from 'multer';
import User from '../models/User.js';
import { analyzeUserBiometrics } from '../services/aiService.js';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.post('/analyze', upload.single('photo'), async (req, res) => {
  try {
    const { name, gender } = req.body;
    if (!req.file || !name || !gender) {
      return res.status(400).json({ error: 'Name, gender, and photo are required' });
    }

    const base64Image = req.file.buffer.toString('base64');
    const biometrics = await analyzeUserBiometrics(base64Image, req.file.mimetype);

    const user = await User.create({
      name,
      gender,
      ...biometrics,
    });

    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;