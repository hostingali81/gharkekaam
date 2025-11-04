import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { query } from '../db.js';

export const router = Router();

// GET /api/wallet/balance?user_id=123 - Get wallet balance
router.get('/balance', requireAuth, async (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) return res.status(400).json({ error: 'user_id required' });
    
    const result = await query(
      `SELECT COALESCE(SUM(CASE 
        WHEN type IN ('cashback', 'refund', 'adjustment') THEN amount 
        WHEN type = 'payment' THEN -amount 
        ELSE 0 END), 0) as balance
       FROM wallet_transactions WHERE user_id = $1`,
      [user_id]
    );
    
    res.json({ balance: parseFloat(result.rows[0].balance) || 0 });
  } catch (error) {
    console.error('Error fetching wallet balance:', error);
    res.status(500).json({ error: 'Failed to fetch balance' });
  }
});

// GET /api/wallet/transactions?user_id=123 - Get transaction history
router.get('/transactions', requireAuth, async (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) return res.status(400).json({ error: 'user_id required' });
    
    const result = await query(
      `SELECT * FROM wallet_transactions 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 50`,
      [user_id]
    );
    
    res.json({ items: result.rows });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// POST /api/wallet/transactions - Add a transaction (admin/system)
router.post('/transactions', requireAuth, async (req, res) => {
  try {
    const { user_id, amount, type, booking_id } = req.body;
    
    if (!user_id || !amount || !type) {
      return res.status(400).json({ error: 'user_id, amount, and type required' });
    }
    
    const validTypes = ['cashback', 'payment', 'refund', 'adjustment'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: 'Invalid type' });
    }
    
    const result = await query(
      `INSERT INTO wallet_transactions (user_id, amount, type, booking_id) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [user_id, amount, type, booking_id]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating transaction:', error);
    res.status(500).json({ error: 'Failed to create transaction' });
  }
});
