const express = require('express');
const { getPool } = require('../database');
const { verifyAdmin } = require('../middleware');

const router = express.Router();

// ─── GET /api/users ── All users (Admin only) ─────────────────────────────────
router.get('/', verifyAdmin, async (req, res) => {
  try {
    const db = getPool();
    const [rows] = await db.execute(
      `SELECT id, name, email, phone, role, created_at FROM users WHERE role = 'user' ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── DELETE /api/users/:id ── Delete user (Admin only) ───────────────────────
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const db = getPool();
    await db.execute(`DELETE FROM users WHERE id = ? AND role = 'user'`, [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;