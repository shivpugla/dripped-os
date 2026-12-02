import express from 'express';
import multer from 'multer';
import User from '../models/User.js';
import WardrobeItem from '../models/WardrobeItem.js';
import { analyzeGarment, generateOutfitRecommendation } from '../services/aiService.js';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.post('/upload', upload.single('image'), async (req, res) => {
  try {
    const { userId } = req.body;
    if (!req.file || !userId) {
      return res.status(400).json({ error: 'userId and image are required' });
    }

    const base64Image = req.file.buffer.toString('base64');
    const tags = await analyzeGarment(base64Image, req.file.mimetype);
    const imageUrl = `data:${req.file.mimetype};base64,${base64Image}`;

    const item = await WardrobeItem.create({ userId, ...tags, imageUrl });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:userId', async (req, res) => {
  try {
    const items = await WardrobeItem.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/recommend', async (req, res) => {
  try {
    const { userId, occasion } = req.body;
    const user = await User.findById(userId);
    const items = await WardrobeItem.find({ userId });

    if (!user || items.length === 0) {
      return res.status(400).json({ error: 'User profile and wardrobe items are required' });
    }

    const recommendation = await generateOutfitRecommendation(user, items, occasion || 'casual');
    res.status(200).json(recommendation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;