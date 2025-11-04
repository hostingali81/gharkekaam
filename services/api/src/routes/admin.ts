import { Router } from 'express';
import { query } from '../db.js';

export const router = Router();

// GET /api/admin/stats - Get dashboard statistics
router.get('/stats', async (_req, res) => {
  try {
    const [users, providers, bookings, revenue] = await Promise.all([
      query('SELECT COUNT(*) as count FROM users'),
      query('SELECT COUNT(*) as count FROM providers'),
      query('SELECT COUNT(*) as count, status FROM bookings GROUP BY status'),
      query('SELECT COALESCE(SUM(total_amount), 0) as total FROM bookings WHERE status = \'completed\'')
    ]);
    
    const bookingsByStatus = bookings.rows.reduce((acc: any, row: any) => {
      acc[row.status] = parseInt(row.count);
      return acc;
    }, {});
    
    res.json({
      users: parseInt(users.rows[0].count),
      providers: parseInt(providers.rows[0].count),
      bookings: bookingsByStatus,
      revenue: parseFloat(revenue.rows[0].total)
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// POST /api/admin/cities/:id/toggle - Toggle city active status
router.post('/cities/:id/toggle', async (req, res) => {
  try {
    const result = await query(
      'UPDATE cities SET is_active = NOT is_active WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'City not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error toggling city:', error);
    res.status(500).json({ error: 'Failed to toggle city' });
  }
});

// POST /api/admin/services/:id/toggle - Toggle service active status
router.post('/services/:id/toggle', async (req, res) => {
  try {
    const result = await query(
      'UPDATE services SET is_active = NOT is_active WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Service not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error toggling service:', error);
    res.status(500).json({ error: 'Failed to toggle service' });
  }
});

// POST /api/admin/providers/:id/kyc - Update provider KYC status
router.post('/providers/:id/kyc', async (req, res) => {
  try {
    const { status } = req.body;
    
    const validStatuses = ['pending', 'verified', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid KYC status' });
    }
    
    const result = await query(
      'UPDATE providers SET kyc_status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Provider not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating KYC status:', error);
    res.status(500).json({ error: 'Failed to update KYC status' });
  }
});

// GET /api/admin/bookings - Get all bookings with filters (admin view)
router.get('/bookings', async (req, res) => {
  try {
    const { status, from_date, to_date } = req.query;
    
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
    
    if (status) {
      params.push(status);
      sql += ` AND b.status = $${params.length}`;
    }
    
    if (from_date) {
      params.push(from_date);
      sql += ` AND b.created_at >= $${params.length}`;
    }
    
    if (to_date) {
      params.push(to_date);
      sql += ` AND b.created_at <= $${params.length}`;
    }
    
    sql += ' ORDER BY b.created_at DESC LIMIT 100';
    
    const result = await query(sql, params);
    res.json({ items: result.rows });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});
