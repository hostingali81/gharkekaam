import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { query } from '../db.js';

export const router = Router();

// POST /api/bookings - Create a new booking
router.post('/', requireAuth, async (req, res) => {
  try {
    const { user_id, service_id, address_id, city_id, user_quote, scheduled_at } = req.body;
    
    if (!user_id || !service_id) {
      return res.status(400).json({ error: 'user_id and service_id required' });
    }
    
    const result = await query(
      `INSERT INTO bookings (user_id, service_id, address_id, city_id, user_quote, scheduled_at, status) 
       VALUES ($1, $2, $3, $4, $5, $6, 'pending') RETURNING *`,
      [user_id, service_id, address_id, city_id, user_quote, scheduled_at]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// GET /api/bookings - List bookings (filtered by user or provider)
router.get('/', requireAuth, async (req, res) => {
  try {
    const { user_id, provider_id, status } = req.query;
    let sql = `
      SELECT b.*, 
        u.name as user_name, u.phone as user_phone,
        p.name as provider_name, p.phone as provider_phone,
        s.category, s.sub_service
      FROM bookings b
      LEFT JOIN users u ON b.user_id = u.id
      LEFT JOIN providers p ON b.provider_id = p.id
      LEFT JOIN services s ON b.service_id = s.id
      WHERE 1=1
    `;
    const params: any[] = [];
    
    if (user_id) {
      params.push(user_id);
      sql += ` AND b.user_id = $${params.length}`;
    }
    
    if (provider_id) {
      params.push(provider_id);
      sql += ` AND b.provider_id = $${params.length}`;
    }
    
    if (status) {
      params.push(status);
      sql += ` AND b.status = $${params.length}`;
    }
    
    sql += ' ORDER BY b.created_at DESC';
    
    const result = await query(sql, params);
    res.json({ items: result.rows });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// GET /api/bookings/:id - Get booking by ID
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const result = await query(
      `SELECT b.*, 
        u.name as user_name, u.phone as user_phone,
        p.name as provider_name, p.phone as provider_phone,
        s.category, s.sub_service, s.base_price, s.travel_charge
      FROM bookings b
      LEFT JOIN users u ON b.user_id = u.id
      LEFT JOIN providers p ON b.provider_id = p.id
      LEFT JOIN services s ON b.service_id = s.id
      WHERE b.id = $1`,
      [req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

// POST /api/bookings/:id/quote - Provider submits a quote
router.post('/:id/quote', requireAuth, async (req, res) => {
  try {
    const { provider_id, provider_quote, base_amount, travel_charge, rental_charge } = req.body;
    
    if (!provider_id || !provider_quote) {
      return res.status(400).json({ error: 'provider_id and provider_quote required' });
    }
    
    const result = await query(
      `UPDATE bookings 
       SET provider_id = $1, provider_quote = $2, base_amount = $3, 
           travel_charge = $4, rental_charge = $5, status = 'quoted'
       WHERE id = $6 AND status = 'pending'
       RETURNING *`,
      [provider_id, provider_quote, base_amount, travel_charge, rental_charge, req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found or already quoted' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error submitting quote:', error);
    res.status(500).json({ error: 'Failed to submit quote' });
  }
});

// POST /api/bookings/:id/status - Update booking status
router.post('/:id/status', requireAuth, async (req, res) => {
  try {
    const { status, agreed_amount, total_amount } = req.body;
    
    if (!status) {
      return res.status(400).json({ error: 'status required' });
    }
    
    const validStatuses = ['pending', 'quoted', 'confirmed', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    
    let updateFields = 'status = $1';
    const params: any[] = [status];
    
    if (status === 'confirmed' && agreed_amount) {
      params.push(agreed_amount);
      updateFields += `, agreed_amount = $${params.length}`;
    }
    
    if (status === 'in_progress') {
      updateFields += ', started_at = NOW()';
    }
    
    if (status === 'completed') {
      updateFields += ', completed_at = NOW()';
      if (total_amount) {
        params.push(total_amount);
        updateFields += `, total_amount = $${params.length}`;
      }
    }
    
    params.push(req.params.id);
    const result = await query(
      `UPDATE bookings SET ${updateFields} WHERE id = $${params.length} RETURNING *`,
      params
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({ error: 'Failed to update booking status' });
  }
});
