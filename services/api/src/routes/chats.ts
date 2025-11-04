import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { query } from '../db.js';

export const router = Router();

// GET /api/chats/:bookingId - Get chat messages for a booking
router.get('/:bookingId', requireAuth, async (req, res) => {
  try {
    const { bookingId } = req.params;
    
    const result = await query(
      `SELECT c.*, 
        CASE 
          WHEN c.sender_role = 'user' THEN u.name
          WHEN c.sender_role = 'provider' THEN p.name
          ELSE 'Admin'
        END as sender_name
      FROM chats c
      LEFT JOIN users u ON c.sender_id = u.id AND c.sender_role = 'user'
      LEFT JOIN providers p ON c.sender_id = p.id AND c.sender_role = 'provider'
      WHERE c.booking_id = $1
      ORDER BY c.created_at ASC`,
      [bookingId]
    );
    
    res.json({ items: result.rows });
  } catch (error) {
    console.error('Error fetching chat messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// POST /api/chats/:bookingId - Send a chat message
router.post('/:bookingId', requireAuth, async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { sender_id, sender_role, message } = req.body;
    
    if (!sender_id || !sender_role || !message) {
      return res.status(400).json({ error: 'sender_id, sender_role, and message required' });
    }
    
    const validRoles = ['user', 'provider', 'admin'];
    if (!validRoles.includes(sender_role)) {
      return res.status(400).json({ error: 'Invalid sender_role' });
    }
    
    // Verify booking exists
    const bookingResult = await query(
      'SELECT id FROM bookings WHERE id = $1',
      [bookingId]
    );
    
    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    const result = await query(
      'INSERT INTO chats (booking_id, sender_id, sender_role, message) VALUES ($1, $2, $3, $4) RETURNING *',
      [bookingId, sender_id, sender_role, message]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});
