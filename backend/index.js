import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import {connectDB} from './config/db.js';
import userRoutes from './routes/userRoutes.js';
import wardrobeRoutes from './routes/wardrobeRoutes.js';

dotenv.config();

if (process.env.DATABASE_URL) {
  connectDB();
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api/users', userRoutes);
app.use('/api/wardrobe', wardrobeRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'dripped-api',
    aiProvider: process.env.AI_PROVIDER || 'ollama',
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});