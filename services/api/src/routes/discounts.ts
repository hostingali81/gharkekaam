import { Router } from 'express';
import { query } from '../db.js';

export const router = Router();

// POST /api/discounts/apply - Apply a discount code
router.post('/apply', async (req, res) => {
  try {
    const { code, amount } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: 'code required' });
    }
    
    const result = await query(
      `SELECT * FROM discounts 
       WHERE code = $1 
       AND is_active = true 
       AND (expiry IS NULL OR expiry >= CURRENT_DATE)
       AND (max_uses IS NULL OR used_count < max_uses)`,
      [code]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Invalid or expired discount code' });
    }
    
    const discount = result.rows[0];
    let discountAmount = 0;
    
    if (discount.type === 'percent') {
      discountAmount = (amount * discount.value) / 100;
    } else if (discount.type === 'fixed') {
      discountAmount = discount.value;
    }
    
    res.json({ 
      discount: discountAmount,
      code: discount.code,
      type: discount.type,
      value: discount.value
    });
  } catch (error) {
    console.error('Error applying discount:', error);
    res.status(500).json({ error: 'Failed to apply discount' });
  }
});

// POST /api/discounts - Create a discount code (admin)
router.post('/', async (req, res) => {
  try {
    const { code, type, value, max_uses, expiry } = req.body;
    
    if (!code || !type || !value) {
      return res.status(400).json({ error: 'code, type, and value required' });
    }
    
    const validTypes = ['percent', 'fixed'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: 'type must be percent or fixed' });
    }
    
    const result = await query(
      'INSERT INTO discounts (code, type, value, max_uses, expiry) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [code.toUpperCase(), type, value, max_uses, expiry]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Discount code already exists' });
    }
    console.error('Error creating discount:', error);
    res.status(500).json({ error: 'Failed to create discount' });
  }
});

// GET /api/discounts - List all discounts (admin)
router.get('/', async (_req, res) => {
  try {
    const result = await query(
      'SELECT * FROM discounts ORDER BY created_at DESC'
    );
    res.json({ items: result.rows });
  } catch (error) {
    console.error('Error fetching discounts:', error);
    res.status(500).json({ error: 'Failed to fetch discounts' });
  }
});
