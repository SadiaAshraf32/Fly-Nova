const express = require('express');
const { getPool } = require('../database');
const { verifyToken, verifyAdmin } = require('../middleware');

const router = express.Router();

// Helper: DB row format
const formatBooking = (row) => ({
  id: row.id,
  ticketNumber: row.ticket_number,
  userId: row.user_id,
  userName: row.user_name,
  userEmail: row.user_email,
  flightId: row.flight_id,
  flightNumber: row.flight_number,
  airline: row.airline,
  from: row.from,
  to: row.to,
  departure: row.departure,
  arrival: row.arrival,
  duration: row.duration,
  date: row.date instanceof Date ? row.date.toISOString().split('T')[0] : row.date,
  seat: row.seat,
  class: row.class,
  status: row.status,
  price: parseFloat(row.price || 0),
  originalPrice: parseFloat(row.original_price || 0),
  luggageCharges: parseFloat(row.luggage_charges || 0),
  passengerFullName: row.passenger_full_name,
  passengerAge: row.passenger_age,
  passengerGender: row.passenger_gender,
  passengerCNIC: row.passenger_cnic,
  passengerPassport: row.passenger_passport,
  passengerNationality: row.passenger_nationality,
  passengerContact: row.passenger_contact,
  mealPreference: row.meal_preference,
  specialMeal: row.special_meal,
  beveragePreference: row.beverage_preference,
  carryOn: row.carry_on,
  checkedBags: row.checked_bags,
  excessLuggage: !!row.excess_luggage,
  departureAirport: row.departure_airport,
  arrivalAirport: row.arrival_airport,
  departureTerminal: row.departure_terminal,
  arrivalTerminal: row.arrival_terminal,
  departureGate: row.departure_gate,
  arrivalGate: row.arrival_gate,
  checkInCounter: row.check_in_counter,
  checkInTime: row.check_in_time,
  baggageAllowance: row.baggage_allowance,
  paymentMethod: row.payment_method,
  paymentDate: row.payment_date,
  refundAmount: parseFloat(row.refund_amount || 0),
  cancelledAt: row.cancelled_at,
  cancellationReason: row.cancellation_reason,
  bookedAt: row.booked_at,
});

// ─── GET /api/bookings/my ── Logged-in user's bookings ──────────────────────
router.get('/my', verifyToken, async (req, res) => {
  try {
    const db = getPool();
    const [rows] = await db.execute(
      `SELECT * FROM bookings WHERE user_id = ? ORDER BY booked_at DESC`,
      [req.user.id]
    );
    res.json(rows.map(formatBooking));
  } catch (error) {
    console.error('Get my bookings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── GET /api/bookings ── All bookings (Admin only) ──────────────────────────
router.get('/', verifyAdmin, async (req, res) => {
  try {
    const db = getPool();
    const [rows] = await db.execute(`SELECT * FROM bookings ORDER BY booked_at DESC`);
    res.json(rows.map(formatBooking));
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── POST /api/bookings ── New booking ──────────────────────────────────
router.post('/', verifyToken, async (req, res) => {
  const db = getPool();
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();

    const {
      flightId, seat,
      passengerFullName, passengerAge, passengerGender, passengerCNIC,
      passengerPassport, passengerNationality, passengerContact, passengerEmail,
      mealPreference, specialMeal, beveragePreference,
      carryOn, checkedBags, excessLuggage,
      luggageCharges, totalPrice
    } = req.body;

    // 1. Flight check karo
    const [flights] = await conn.execute(
      `SELECT * FROM flights WHERE id = ? FOR UPDATE`,
      [flightId]
    );
    if (flights.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Flight not found' });
    }
    const flight = flights[0];

    // 2. Seat availability check karo
    const [seatCheck] = await conn.execute(
      `SELECT id FROM bookings WHERE flight_id = ? AND seat = ? AND status != 'Cancelled'`,
      [flightId, seat]
    );
    if (seatCheck.length > 0) {
      await conn.rollback();
      return res.status(400).json({ error: 'This seat is already booked. Please Try another!' });
    }

    // 3. Seats availability?
    if (flight.seats <= 0) {
      await conn.rollback();
      return res.status(400).json({ error: 'Seats are not available in this Flight.' });
    }

    // 4. Ticket number generation
    const ticketNumber = `FN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    
   // 5. Booking insert 
const flightDate = flight.date instanceof Date ? flight.date.toISOString().split('T')[0] : flight.date;
const values = [
  ticketNumber,                        // 1  ticket_number
  req.user.id,                         // 2  user_id
  req.user.name,                       // 3  user_name
  req.user.email,                      // 4  user_email
  flightId,                            // 5  flight_id
  flight.flight_number,                // 6  flight_number
  flight.airline,                      // 7  airline
  flight.from,                         // 8  from
  flight.to,                           // 9  to
  flight.departure,                    // 10 departure
  flight.arrival,                      // 11 arrival
  flight.duration,                     // 12 duration
  flightDate,                          // 13 date
  seat,                                // 14 seat
  flight.class,                        // 15 class
  'Pending',                           // 16 status
  totalPrice,                          // 17 price
  flight.price,                        // 18 original_price
  luggageCharges || 0,                 // 19 luggage_charges
  passengerFullName,                   // 20 passenger_full_name
  passengerAge,                        // 21 passenger_age
  passengerGender,                     // 22 passenger_gender
  passengerCNIC,                       // 23 passenger_cnic
  passengerPassport,                   // 24 passenger_passport
  passengerNationality || 'Pakistani', // 25 passenger_nationality
  passengerContact,                    // 26 passenger_contact
  mealPreference || 'Regular',         // 27 meal_preference
  specialMeal || '',                   // 28 special_meal
  beveragePreference || 'Water',       // 29 beverage_preference
  carryOn || 1,                        // 30 carry_on
  checkedBags || 0,                    // 31 checked_bags
  excessLuggage ? 1 : 0,              // 32 excess_luggage
  flight.departure_airport,            // 33 departure_airport
  flight.arrival_airport,              // 34 arrival_airport
  flight.departure_terminal,           // 35 departure_terminal
  flight.arrival_terminal,             // 36 arrival_terminal
  flight.departure_gate,               // 37 departure_gate
  flight.arrival_gate,                 // 38 arrival_gate
  flight.check_in_counter,             // 39 check_in_counter
  flight.check_in_time,                // 40 check_in_time
  flight.baggage_allowance,            // 41 baggage_allowance
];

const [result] = await conn.execute(`
  INSERT INTO bookings (
    ticket_number, user_id, user_name, user_email,
    flight_id, flight_number, airline, \`from\`, \`to\`,
    departure, arrival, duration, date, seat, class,
    status, price, original_price, luggage_charges,
    passenger_full_name, passenger_age, passenger_gender,
    passenger_cnic, passenger_passport, passenger_nationality, passenger_contact,
    meal_preference, special_meal, beverage_preference,
    carry_on, checked_bags, excess_luggage,
    departure_airport, arrival_airport, departure_terminal, arrival_terminal,
    departure_gate, arrival_gate, check_in_counter, check_in_time, baggage_allowance
  ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
`, values);

    // 6. Flight seats update
    await conn.execute(`UPDATE flights SET seats = seats - 1 WHERE id = ?`, [flightId]);

    await conn.commit();

    // 7. New booking return 
    const [newBooking] = await db.execute(`SELECT * FROM bookings WHERE id = ?`, [result.insertId]);
    res.status(201).json(formatBooking(newBooking[0]));

  } catch (error) {
    await conn.rollback();
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Server error' });
  } finally {
    conn.release();
  }
});

// ─── PATCH /api/bookings/:id/confirm ──confirm after payment feature ─────────
router.patch('/:id/confirm', verifyToken, async (req, res) => {
  try {
    const db = getPool();
    const { paymentMethod } = req.body;

    const [bookings] = await db.execute(
      `SELECT * FROM bookings WHERE id = ? AND user_id = ?`,
      [req.params.id, req.user.id]
    );
    if (bookings.length === 0) return res.status(404).json({ error: 'Booking not found' });

    await db.execute(
      `UPDATE bookings SET status = 'Confirmed', payment_method = ?, payment_date = NOW() WHERE id = ?`,
      [paymentMethod, req.params.id]
    );

    const [updated] = await db.execute(`SELECT * FROM bookings WHERE id = ?`, [req.params.id]);
    res.json(formatBooking(updated[0]));

  } catch (error) {
    console.error('Confirm booking error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── PATCH /api/bookings/:id/cancel ── Booking cancel ───────────────────
router.patch('/:id/cancel', verifyToken, async (req, res) => {
  const db = getPool();
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    const [bookings] = await conn.execute(
      `SELECT * FROM bookings WHERE id = ? AND (user_id = ? OR ? = 'admin')`,
      [req.params.id, req.user.id, req.user.role]
    );
    if (bookings.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Booking not found.' });
    }
    const booking = bookings[0];

    if (booking.status === 'Cancelled') {
      await conn.rollback();
      return res.status(400).json({ error: 'This booking was already Cancelled.' });
    }

    // Refund calculate karo
    const flightDate = new Date(booking.date);
    const today = new Date();
    const daysDiff = Math.ceil((flightDate - today) / (1000 * 60 * 60 * 24));
    
    let refundPercent = 0;
    let refundMessage = '';
    if (daysDiff > 7)      { refundPercent = 0.90; refundMessage = '90% refund (Before 7+ days)'; }
    else if (daysDiff > 3) { refundPercent = 0.50; refundMessage = '50% refund (Before 3-7 days)'; }
    else if (daysDiff > 1) { refundPercent = 0.25; refundMessage = '25% refund (Before 1-3 days )'; }
    else                   { refundMessage = 'No refund (1 day or less)'; }

    const refundAmount = Math.floor(parseFloat(booking.price) * refundPercent);

    // Booking cancel
    await conn.execute(`
      UPDATE bookings SET 
        status = 'Cancelled', refund_amount = ?, cancelled_at = NOW(),
        cancellation_reason = 'User requested cancellation'
      WHERE id = ?
    `, [refundAmount, req.params.id]);

    // Seats
    await conn.execute(`UPDATE flights SET seats = seats + 1 WHERE id = ?`, [booking.flight_id]);

    // Refund record
    if (refundAmount > 0) {
      await conn.execute(`
        INSERT INTO payments (booking_id, user_id, amount, method, status, type, transaction_id)
        VALUES (?, ?, ?, 'Refund', 'Completed', 'REFUND', ?)
      `, [booking.id, booking.user_id, -refundAmount, 'REF-' + Date.now()]);
    }

    await conn.commit();
    res.json({ message: 'Booking cancelled', refundAmount, refundMessage });

  } catch (error) {
    await conn.rollback();
    console.error('Cancel booking error:', error);
    res.status(500).json({ error: 'Server error' });
  } finally {
    conn.release();
  }
});

// ─── GET /api/bookings/flight/:flightId/seats ── Booked seats for a flight ───
router.get('/flight/:flightId/seats', async (req, res) => {
  try {
    const db = getPool();
    const [rows] = await db.execute(
      `SELECT seat FROM bookings WHERE flight_id = ? AND status != 'Cancelled'`,
      [req.params.flightId]
    );
    res.json(rows.map(r => r.seat));
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;