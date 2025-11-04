import { Router } from 'express';
import { query } from '../db.js';

export const router = Router();

// GET /api/services - List all active services
router.get('/', async (req, res) => {
  try {
    const { category, city_id } = req.query;
    let sql = 'SELECT * FROM services WHERE is_active = true';
    const params: any[] = [];
    
    if (category) {
      params.push(category);
      sql += ` AND category = $${params.length}`;
    }
    
    sql += ' ORDER BY category, sub_service';
    
    const result = await query(sql, params);
    res.json({ items: result.rows });
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});

// GET /api/services/:id - Get service by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await query(
      'SELECT * FROM services WHERE id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Service not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching service:', error);
    res.status(500).json({ error: 'Failed to fetch service' });
  }
});

// POST /api/services - Create a new service (admin only)
router.post('/', async (req, res) => {
  try {
    const { category, sub_service, base_price, travel_charge, min_radius_km, max_radius_km } = req.body;
    
    if (!category || !sub_service) {
      return res.status(400).json({ error: 'category and sub_service required' });
    }
    
    const result = await query(
      `INSERT INTO services (category, sub_service, base_price, travel_charge, min_radius_km, max_radius_km) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [category, sub_service, base_price || 0, travel_charge || 0, min_radius_km || 0, max_radius_km || 50]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating service:', error);
    res.status(500).json({ error: 'Failed to create service' });
  }
});
