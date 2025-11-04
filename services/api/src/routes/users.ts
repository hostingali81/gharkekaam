import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { query } from '../db.js';

export const router = Router();

// GET /api/users/me - Get current user profile
router.get('/me', requireAuth, (req, res) => {
  res.json({ me: (req as any).user });
});

// GET /api/users/:id - Get user by ID
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const result = await query(
      'SELECT id, name, phone, email, created_at FROM users WHERE id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// GET /api/users/:id/addresses - Get user addresses
router.get('/:id/addresses', requireAuth, async (req, res) => {
  try {
    const result = await query(
      `SELECT a.*, c.name as city_name 
       FROM user_addresses a
       LEFT JOIN cities c ON a.city_id = c.id
       WHERE a.user_id = $1
       ORDER BY a.created_at DESC`,
      [req.params.id]
    );
    res.json({ items: result.rows });
  } catch (error) {
    console.error('Error fetching addresses:', error);
    res.status(500).json({ error: 'Failed to fetch addresses' });
  }
});

// POST /api/users/:id/addresses - Add a new address
router.post('/:id/addresses', requireAuth, async (req, res) => {
  try {
    const { city_id, label, address_line, lat, long } = req.body;
    
    if (!city_id || !lat || !long) {
      return res.status(400).json({ error: 'city_id, lat, and long required' });
    }
    
    const result = await query(
      `INSERT INTO user_addresses (user_id, city_id, label, address_line, lat, long) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.params.id, city_id, label, address_line, lat, long]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating address:', error);
    res.status(500).json({ error: 'Failed to create address' });
  }
});

// PUT /api/users/:id - Update user profile
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { name, email } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'name required' });
    }
    
    const result = await query(
      'UPDATE users SET name = $1, email = $2 WHERE id = $3 RETURNING id, name, phone, email, created_at',
      [name, email, req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});
