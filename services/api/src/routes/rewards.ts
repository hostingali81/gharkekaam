import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { query } from '../db.js';

export const router = Router();

// GET /api/rewards?user_id=123 - Get reward points balance
router.get('/', requireAuth, async (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) return res.status(400).json({ error: 'user_id required' });
    
    const result = await query(
      `SELECT COALESCE(SUM(CASE 
        WHEN type = 'earn' THEN points 
        WHEN type = 'redeem' THEN -points 
        WHEN type = 'expire' THEN -points 
        ELSE 0 END), 0) as points
       FROM reward_transactions 
       WHERE user_id = $1 AND (expiry IS NULL OR expiry > CURRENT_DATE)`,
      [user_id]
    );
    
    res.json({ points: parseInt(result.rows[0].points) || 0 });
  } catch (error) {
    console.error('Error fetching reward points:', error);
    res.status(500).json({ error: 'Failed to fetch points' });
  }
});

// GET /api/rewards/transactions?user_id=123 - Get reward transaction history
router.get('/transactions', requireAuth, async (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) return res.status(400).json({ error: 'user_id required' });
    
    const result = await query(
      `SELECT * FROM reward_transactions 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 50`,
      [user_id]
    );
    
    res.json({ items: result.rows });
  } catch (error) {
    console.error('Error fetching reward transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// POST /api/rewards/earn - Earn reward points
router.post('/earn', requireAuth, async (req, res) => {
  try {
    const { user_id, points, booking_id, expiry } = req.body;
    
    if (!user_id || !points) {
      return res.status(400).json({ error: 'user_id and points required' });
    }
    
    const result = await query(
      `INSERT INTO reward_transactions (user_id, points, type, booking_id, expiry) 
       VALUES ($1, $2, 'earn', $3, $4) RETURNING *`,
      [user_id, points, booking_id, expiry]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error earning points:', error);
    res.status(500).json({ error: 'Failed to earn points' });
  }
});

// POST /api/rewards/redeem - Redeem reward points
router.post('/redeem', requireAuth, async (req, res) => {
  try {
    const { user_id, points, booking_id } = req.body;
    
    if (!user_id || !points) {
      return res.status(400).json({ error: 'user_id and points required' });
    }
    
    // Check if user has enough points
    const balanceResult = await query(
      `SELECT COALESCE(SUM(CASE 
        WHEN type = 'earn' THEN points 
        WHEN type = 'redeem' THEN -points 
        WHEN type = 'expire' THEN -points 
        ELSE 0 END), 0) as points
       FROM reward_transactions 
       WHERE user_id = $1 AND (expiry IS NULL OR expiry > CURRENT_DATE)`,
      [user_id]
    );
    
    const currentPoints = parseInt(balanceResult.rows[0].points) || 0;
    if (currentPoints < points) {
      return res.status(400).json({ error: 'Insufficient points' });
    }
    
    const result = await query(
      `INSERT INTO reward_transactions (user_id, points, type, booking_id) 
       VALUES ($1, $2, 'redeem', $3) RETURNING *`,
      [user_id, points, booking_id]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error redeeming points:', error);
    res.status(500).json({ error: 'Failed to redeem points' });
  }
});
