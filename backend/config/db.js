import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Uncomment the line below if connecting to a hosted cloud Postgres (Neon, Supabase, Render):
  // ssl: { rejectUnauthorized: false },
});

export const connectDB = async () => {
  try {
    await pool.query('SELECT NOW()');
    console.log('PostgreSQL Connected');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(120) NOT NULL,
        gender VARCHAR(32) NOT NULL,
        skin_tone_hex VARCHAR(16),
        undertone VARCHAR(32),
        body_shape VARCHAR(64),
        face_shape VARCHAR(64),
        style_notes TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS wardrobe_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        image_url TEXT NOT NULL,
        category VARCHAR(64),
        sub_category VARCHAR(120),
        primary_color VARCHAR(64),
        color_hex VARCHAR(16),
        pattern VARCHAR(64),
        fit VARCHAR(64),
        formality VARCHAR(64),
        season TEXT[] DEFAULT ARRAY['all-season'],
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    console.log('PostgreSQL Tables Verified');
  } catch (error) {
    console.error('PostgreSQL Connection Error:', error.message);
    process.exit(1);
  }
};