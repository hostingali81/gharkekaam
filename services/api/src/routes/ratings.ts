import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { query } from '../db.js';

export const router = Router();

// POST /api/ratings/:bookingId - Create a rating for a booking
router.post('/:bookingId', requireAuth, async (req, res) => {
  try {
    const { score, text, photo } = req.body;
    const { bookingId } = req.params;
    
    if (!score || score < 1 || score > 5) {
      return res.status(400).json({ error: 'score must be between 1 and 5' });
    }
    
    // Check if booking exists and is completed
    const bookingResult = await query(
      'SELECT id, provider_id FROM bookings WHERE id = $1 AND status = \'completed\'',
      [bookingId]
    );
    
    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found or not completed' });
    }
    
    const providerId = bookingResult.rows[0].provider_id;
    
    // Create rating
    const result = await query(
      'INSERT INTO ratings (booking_id, score, text, photo) VALUES ($1, $2, $3, $4) RETURNING *',
      [bookingId, score, text, photo]
    );
    
    // Update provider's rating average
    await query(
      `UPDATE providers 
       SET rating_avg = (SELECT AVG(r.score) FROM ratings r 
                         JOIN bookings b ON r.booking_id = b.id 
                         WHERE b.provider_id = $1),
           rating_count = (SELECT COUNT(*) FROM ratings r 
                          JOIN bookings b ON r.booking_id = b.id 
                          WHERE b.provider_id = $1)
       WHERE id = $1`,
      [providerId]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating rating:', error);
    res.status(500).json({ error: 'Failed to create rating' });
  }
});

// GET /api/ratings?provider_id=123 - Get ratings for a provider
router.get('/', requireAuth, async (req, res) => {
  try {
    const { provider_id, booking_id } = req.query;
    
    let sql = `
      SELECT r.*, b.user_id, u.name as user_name
      FROM ratings r
      JOIN bookings b ON r.booking_id = b.id
      LEFT JOIN users u ON b.user_id = u.id
      WHERE 1=1
    `;
    const params: any[] = [];
    
    if (provider_id) {
      params.push(provider_id);
      sql += ` AND b.provider_id = $${params.length}`;
    }
    
    if (booking_id) {
      params.push(booking_id);
      sql += ` AND r.booking_id = $${params.length}`;
    }
    
    sql += ' ORDER BY r.created_at DESC LIMIT 50';
    
    const result = await query(sql, params);
    res.json({ items: result.rows });
  } catch (error) {
    console.error('Error fetching ratings:', error);
    res.status(500).json({ error: 'Failed to fetch ratings' });
  }
});
