import { Router } from 'express';
import { query } from '../db.js';

export const router = Router();

// GET /api/cities - List all active cities
router.get('/', async (_req, res) => {
  try {
    const result = await query(
      'SELECT id, name, is_active, created_at FROM cities WHERE is_active = true ORDER BY name'
    );
    res.json({ items: result.rows });
  } catch (error) {
    console.error('Error fetching cities:', error);
    res.status(500).json({ error: 'Failed to fetch cities' });
  }
});

// POST /api/cities - Create a new city (admin only)
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'name required' });
    
    const result = await query(
      'INSERT INTO cities (name) VALUES ($1) RETURNING *',
      [name]
    );
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'City already exists' });
    }
    console.error('Error creating city:', error);
    res.status(500).json({ error: 'Failed to create city' });
  }
});
