const express = require('express');
const { getPool } = require('../database');
const { verifyToken, verifyAdmin } = require('../middleware');

const router = express.Router();

// ─── POST /api/payments ── Payment process karo ───────────────────────────────
router.post('/', verifyToken, async (req, res) => {
  const db = getPool();
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    const { bookingId, paymentMethod } = req.body;

    // Booking verify karo
    const [bookings] = await conn.execute(
      `SELECT * FROM bookings WHERE id = ? AND user_id = ?`,
      [bookingId, req.user.id]
    );
    if (bookings.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Booking not found' });
    }
    const booking = bookings[0];

    if (booking.status === 'Confirmed') {
      await conn.rollback();
      return res.status(400).json({ error: 'Is booking ka payment pehle se ho chuka hai' });
    }

    // Booking confirm karo
    await conn.execute(
      `UPDATE bookings SET status = 'Confirmed', payment_method = ?, payment_date = NOW() WHERE id = ?`,
      [paymentMethod, bookingId]
    );

    // Payment record karo
    const transactionId = 'TXN-' + Date.now();
    const [payResult] = await conn.execute(`
      INSERT INTO payments (booking_id, user_id, amount, method, status, type, transaction_id)
      VALUES (?, ?, ?, ?, 'Completed', 'PAYMENT', ?)
    `, [bookingId, req.user.id, booking.price, paymentMethod, transactionId]);

    await conn.commit();

    res.json({
      success: true,
      transactionId,
      message: 'Payment successful! Booking confirmed.',
      paymentId: payResult.insertId
    });

  } catch (error) {
    await conn.rollback();
    console.error('Payment error:', error);
    res.status(500).json({ error: 'Server error' });
  } finally {
    conn.release();
  }
});

// ─── GET /api/payments ── All payments (Admin only) ──────────────────────────
router.get('/', verifyAdmin, async (req, res) => {
  try {
    const db = getPool();
    const [rows] = await db.execute(`
      SELECT p.*, b.ticket_number, u.name as user_name, u.email as user_email
      FROM payments p
      LEFT JOIN bookings b ON p.booking_id = b.id
      LEFT JOIN users u ON p.user_id = u.id
      ORDER BY p.paid_at DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── GET /api/payments/stats ── Revenue stats (Admin only) ───────────────────
router.get('/stats', verifyAdmin, async (req, res) => {
  try {
    const db = getPool();
    const [stats] = await db.execute(`
      SELECT 
        COUNT(DISTINCT b.id) as total_bookings,
        COUNT(DISTINCT CASE WHEN b.status = 'Confirmed' THEN b.id END) as confirmed_bookings,
        COUNT(DISTINCT CASE WHEN b.status = 'Cancelled' THEN b.id END) as cancelled_bookings,
        COUNT(DISTINCT u.id) as total_users,
        COALESCE(SUM(CASE WHEN p.type = 'PAYMENT' THEN p.amount ELSE 0 END), 0) as total_revenue,
        COALESCE(SUM(CASE WHEN p.type = 'REFUND' THEN ABS(p.amount) ELSE 0 END), 0) as total_refunds
      FROM bookings b
      LEFT JOIN payments p ON b.id = p.booking_id
      LEFT JOIN users u ON b.user_id = u.id
      WHERE u.role = 'user' OR u.id IS NULL
    `);
    res.json(stats[0]);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;