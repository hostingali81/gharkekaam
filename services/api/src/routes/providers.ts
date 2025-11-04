import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { query } from '../db.js';

export const router = Router();

// GET /api/providers - List providers (with filters)
router.get('/', async (req, res) => {
  try {
    const { city_id, skill, kyc_status } = req.query;
    let sql = 'SELECT * FROM providers WHERE 1=1';
    const params: any[] = [];
    
    if (city_id) {
      params.push(city_id);
      sql += ` AND city_id = $${params.length}`;
    }
    
    if (kyc_status) {
      params.push(kyc_status);
      sql += ` AND kyc_status = $${params.length}`;
    }
    
    if (skill) {
      params.push(`%"${skill}"%`);
      sql += ` AND skills::text LIKE $${params.length}`;
    }
    
    sql += ' ORDER BY rating_avg DESC, created_at DESC';
    
    const result = await query(sql, params);
    res.json({ items: result.rows });
  } catch (error) {
    console.error('Error fetching providers:', error);
    res.status(500).json({ error: 'Failed to fetch providers' });
  }
});

// GET /api/providers/:id - Get provider by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await query(
      'SELECT * FROM providers WHERE id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Provider not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching provider:', error);
    res.status(500).json({ error: 'Failed to fetch provider' });
  }
});

// POST /api/providers/:id/location - Update provider live location
router.post('/:id/location', requireAuth, async (req, res) => {
  try {
    const { lat, long } = req.body;
    if (!lat || !long) {
      return res.status(400).json({ error: 'lat and long required' });
    }
    
    const result = await query(
      'UPDATE providers SET live_location = $1 WHERE id = $2 RETURNING id',
      [JSON.stringify({ lat, long, updated_at: new Date().toISOString() }), req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Provider not found' });
    }
    
    res.json({ ok: true });
  } catch (error) {
    console.error('Error updating provider location:', error);
    res.status(500).json({ error: 'Failed to update location' });
  }
});

// POST /api/providers - Register a new provider
router.post('/', async (req, res) => {
  try {
    const { name, phone, email, skills, city_id, radius_km } = req.body;
    
    if (!name || !phone) {
      return res.status(400).json({ error: 'name and phone required' });
    }
    
    const result = await query(
      `INSERT INTO providers (name, phone, email, skills, city_id, radius_km) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, phone, email, JSON.stringify(skills || []), city_id, radius_km || 5]
    );
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Phone already registered' });
    }
    console.error('Error creating provider:', error);
    res.status(500).json({ error: 'Failed to create provider' });
  }
});
