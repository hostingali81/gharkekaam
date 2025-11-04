import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { query } from '../db.js';

export const router = Router();

// GET /api/training/modules - Get available training modules
router.get('/modules', requireAuth, async (_req, res) => {
  try {
    // Return static list of training modules
    const modules = [
      { id: 'safety', name: 'Safety Guidelines', duration: 30 },
      { id: 'customer-service', name: 'Customer Service', duration: 45 },
      { id: 'tools', name: 'Tool Usage', duration: 60 },
      { id: 'quality', name: 'Quality Standards', duration: 40 },
      { id: 'communication', name: 'Communication Skills', duration: 35 }
    ];
    res.json({ items: modules });
  } catch (error) {
    console.error('Error fetching modules:', error);
    res.status(500).json({ error: 'Failed to fetch modules' });
  }
});

// GET /api/training/history?provider_id=123 - Get training history
router.get('/history', requireAuth, async (req, res) => {
  try {
    const { provider_id } = req.query;
    if (!provider_id) return res.status(400).json({ error: 'provider_id required' });
    
    const result = await query(
      'SELECT * FROM training WHERE provider_id = $1 ORDER BY attempted_at DESC',
      [provider_id]
    );
    
    res.json({ items: result.rows });
  } catch (error) {
    console.error('Error fetching training history:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// POST /api/training/submit - Submit training module completion
router.post('/submit', requireAuth, async (req, res) => {
  try {
    const { provider_id, module, score } = req.body;
    
    if (!provider_id || !module) {
      return res.status(400).json({ error: 'provider_id and module required' });
    }
    
    const result = await query(
      'INSERT INTO training (provider_id, module, score) VALUES ($1, $2, $3) RETURNING *',
      [provider_id, module, score]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error submitting training:', error);
    res.status(500).json({ error: 'Failed to submit training' });
  }
});
