import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../db.js';

export const router = Router();

// POST /api/auth/login - User login/signup
router.post('/login', async (req, res) => {
  try {
    const { phone, name } = req.body || {};
    if (!phone) return res.status(400).json({ error: 'phone required' });
    
    // Check if user exists
    let result = await query('SELECT * FROM users WHERE phone = $1', [phone]);
    let user;
    
    if (result.rows.length === 0) {
      // Create new user if doesn't exist
      const userName = name || `User ${phone.slice(-4)}`;
      result = await query(
        'INSERT INTO users (name, phone) VALUES ($1, $2) RETURNING *',
        [userName, phone]
      );
      user = result.rows[0];
    } else {
      user = result.rows[0];
    }
    
    const token = jwt.sign(
      { sub: `user:${user.id}`, phone: user.phone, role: 'user' },
      process.env.JWT_SECRET || ''
    );
    
    res.json({ 
      token, 
      user: { 
        id: user.id, 
        name: user.name, 
        phone: user.phone, 
        email: user.email 
      } 
    });
  } catch (error) {
    console.error('Error in user login:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// POST /api/auth/provider/login - Provider login/signup
router.post('/provider/login', async (req, res) => {
  try {
    const { phone, name, skills, city_id } = req.body || {};
    if (!phone) return res.status(400).json({ error: 'phone required' });
    
    // Check if provider exists
    let result = await query('SELECT * FROM providers WHERE phone = $1', [phone]);
    let provider;
    
    if (result.rows.length === 0) {
      // Create new provider if doesn't exist
      const providerName = name || `Provider ${phone.slice(-4)}`;
      result = await query(
        'INSERT INTO providers (name, phone, skills, city_id) VALUES ($1, $2, $3, $4) RETURNING *',
        [providerName, phone, JSON.stringify(skills || []), city_id]
      );
      provider = result.rows[0];
    } else {
      provider = result.rows[0];
    }
    
    const token = jwt.sign(
      { sub: `provider:${provider.id}`, phone: provider.phone, role: 'provider' },
      process.env.JWT_SECRET || ''
    );
    
    res.json({ 
      token, 
      provider: { 
        id: provider.id, 
        name: provider.name, 
        phone: provider.phone, 
        email: provider.email,
        kyc_status: provider.kyc_status,
        rating_avg: provider.rating_avg
      } 
    });
  } catch (error) {
    console.error('Error in provider login:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});
