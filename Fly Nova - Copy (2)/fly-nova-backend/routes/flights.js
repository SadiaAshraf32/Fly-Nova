const express = require('express');
const { getPool } = require('../database');
const { verifyToken, verifyAdmin } = require('../middleware');

const router = express.Router();

// Helper: DB row ko frontend format mein convert karo
const formatFlight = (row) => ({
  id: row.id,
  flightNumber: row.flight_number,
  airline: row.airline,
  from: row.from,
  to: row.to,
  departure: row.departure,
  arrival: row.arrival,
  duration: row.duration,
  price: parseFloat(row.price),
  seats: row.seats,
  class: row.class,
  date: row.date instanceof Date ? row.date.toISOString().split('T')[0] : row.date,
  departureAirport: row.departure_airport,
  arrivalAirport: row.arrival_airport,
  departureTerminal: row.departure_terminal,
  arrivalTerminal: row.arrival_terminal,
  departureGate: row.departure_gate,
  arrivalGate: row.arrival_gate,
  checkInCounter: row.check_in_counter,
  baggageAllowance: row.baggage_allowance,
  checkInTime: row.check_in_time,
});

// ─── GET /api/flights ── All flights (with optional filters) ─────────────────
router.get('/', async (req, res) => {
  try {
    const db = getPool();
    const { from, to } = req.query;

    let query = `SELECT * FROM flights WHERE 1=1`;
    const params = [];

    if (from) { query += ` AND \`from\` = ?`; params.push(from); }
    if (to)   { query += ` AND \`to\` = ?`;   params.push(to);   }

    query += ` ORDER BY date ASC, departure ASC`;

    const [rows] = await db.execute(query, params);
    res.json(rows.map(formatFlight));

  } catch (error) {
    console.error('Get flights error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── GET /api/flights/:id ── Single flight ────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const db = getPool();
    const [rows] = await db.execute(`SELECT * FROM flights WHERE id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Flight not found' });
    res.json(formatFlight(rows[0]));
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── POST /api/flights ── Add new flight (Admin only) ────────────────────────
router.post('/', verifyAdmin, async (req, res) => {
  try {
    const db = getPool();
    const {
      flightNumber, airline, from, to, departure, arrival, duration,
      price, seats, class: flightClass, date,
      departureAirport, arrivalAirport, departureTerminal, arrivalTerminal,
      departureGate, arrivalGate, checkInCounter, baggageAllowance, checkInTime
    } = req.body;

    const [result] = await db.execute(`
      INSERT INTO flights 
        (flight_number, airline, \`from\`, \`to\`, departure, arrival, duration,
         price, seats, class, date, departure_airport, arrival_airport,
         departure_terminal, arrival_terminal, departure_gate, arrival_gate,
         check_in_counter, baggage_allowance, check_in_time)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `, [
      flightNumber, airline, from, to, departure, arrival, duration,
      price, seats, flightClass || 'Economy', date,
      departureAirport, arrivalAirport, departureTerminal, arrivalTerminal,
      departureGate, arrivalGate, checkInCounter,
      baggageAllowance || '20kg', checkInTime || '2 hours before departure'
    ]);

    const [newFlight] = await db.execute(`SELECT * FROM flights WHERE id = ?`, [result.insertId]);
    res.status(201).json(formatFlight(newFlight[0]));

  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Ye flight number already exist karta hai' });
    }
    console.error('Add flight error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── PUT /api/flights/:id ── Update flight (Admin only) ──────────────────────
router.put('/:id', verifyAdmin, async (req, res) => {
  try {
    const db = getPool();
    const {
      flightNumber, airline, from, to, departure, arrival, duration,
      price, seats, class: flightClass, date,
      departureAirport, arrivalAirport, departureTerminal, arrivalTerminal,
      departureGate, arrivalGate, checkInCounter, baggageAllowance, checkInTime
    } = req.body;

    await db.execute(`
      UPDATE flights SET
        flight_number=?, airline=?, \`from\`=?, \`to\`=?, departure=?, arrival=?,
        duration=?, price=?, seats=?, class=?, date=?,
        departure_airport=?, arrival_airport=?, departure_terminal=?, arrival_terminal=?,
        departure_gate=?, arrival_gate=?, check_in_counter=?, baggage_allowance=?, check_in_time=?
      WHERE id=?
    `, [
      flightNumber, airline, from, to, departure, arrival, duration,
      price, seats, flightClass, date,
      departureAirport, arrivalAirport, departureTerminal, arrivalTerminal,
      departureGate, arrivalGate, checkInCounter, baggageAllowance, checkInTime,
      req.params.id
    ]);

    const [updated] = await db.execute(`SELECT * FROM flights WHERE id = ?`, [req.params.id]);
    res.json(formatFlight(updated[0]));

  } catch (error) {
    console.error('Update flight error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── DELETE /api/flights/:id ── Delete flight (Admin only) ───────────────────
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const db = getPool();

    // Check karo koi active booking to nahi is flight ki
    const [bookings] = await db.execute(
      `SELECT id FROM bookings WHERE flight_id = ? AND status != 'Cancelled'`,
      [req.params.id]
    );
    if (bookings.length > 0) {
      return res.status(400).json({ error: 'Is flight ki active bookings hain. Pehle cancel karo.' });
    }

    await db.execute(`DELETE FROM flights WHERE id = ?`, [req.params.id]);
    res.json({ message: 'Flight deleted successfully' });

  } catch (error) {
    console.error('Delete flight error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;