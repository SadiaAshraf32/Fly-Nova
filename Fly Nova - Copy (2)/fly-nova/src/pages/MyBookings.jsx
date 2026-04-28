import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getMyBookings, cancelBooking as cancelBookingAPI, getSession } from '../utils/api';

const MyBookings = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const load = async () => {
      const session = getSession();
      if (!session) { navigate('/auth'); return; }
      const params = new URLSearchParams(location.search);
      if (params.get('payment') === 'success') {
        setSuccessMessage('✅ Payment successful! Your ticket has been confirmed.');
        setTimeout(() => setSuccessMessage(''), 5000);
      }
      const data = await getMyBookings();
      setBookings(data);
    };
    load();
  }, [location, navigate]);

  const generateBarsHTML = () => {
    const heights = [38,28,44,32,40,24,36,44,28,38,20,42,30,38,44,26,34,42,28,40,22,36,44,30,38,24,42,32,40,28,36,44,26,38,42,34,40,28,36,20,38,28,44,32,40,24,36,44,28,38,20,42,30,38,44,26,34,42,28,40];
    const widths  = [2,1,3,2,1,2,3,1,2,3,1,2,1,3,2,1,2,3,2,1,2,1,3,2,1,3,2,1,2,3,1,2,3,1,2,1,3,2,1,2,2,1,3,2,1,2,3,1,2,3,1,2,1,3,2,1,2,3,2,1];
    return heights.map((h, i) =>
      `<span style="display:inline-block;height:${h}px;width:${widths[i]}px;background:#0A1628;border-radius:1px;flex-shrink:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;"></span>`
    ).join('');
  };

  const downloadTicket = (booking) => {
    const barsHTML = generateBarsHTML();
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>FlyNova Ticket - ${booking.ticketNumber}</title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
  html, body { width: 100%; background: #E8E3DC !important; font-family: 'Inter', sans-serif; font-size: 13px; }
  .page { width: 100%; min-height: 100vh; background: #E8E3DC !important; display: flex; flex-direction: column; align-items: center; padding: 0; }
  .ticket { width: 100%; max-width: 100%; background: #ffffff !important; display: flex; flex-direction: column; }
  .dark-top { background: #0A1628 !important; width: 100%; padding: 0; }
  .hdr { padding: 18px 40px 12px; display: flex; justify-content: space-between; align-items: flex-start; background: #0A1628 !important; }
  .brand { font-family: 'Playfair Display', serif; font-size: 26px; font-weight: 800; color: #ffffff !important; letter-spacing: 5px; }
  .brand span { color: #C9A84C !important; }
  .hdr-meta { text-align: right; }
  .hdr-meta p { font-size: 8px; color: #03163b !important; letter-spacing: 1px; text-transform: uppercase; line-height: 2; }
  .hdr-meta p b { color: #8AAAC8 !important; font-weight: 500; }
  .route { background: #0A1628 !important; padding: 10px 40px 36px; display: flex; align-items: flex-end; justify-content: space-between; }
  .iata { font-family: 'Playfair Display', serif; font-size: 90px; font-weight: 700; color:#ffff !important; line-height: 1; letter-spacing: 4px; }
  .cname { font-size: 9px; color: #C9A84C !important; letter-spacing: 1.5px; text-transform: uppercase; margin-top: 5px; }
  .ctime { font-size: 12px; color: #C9A84C !important; font-weight: 500; margin-top: 4px; }
  .city-r { text-align: right; }
  .mid { flex: 1; display: flex; flex-direction: column; align-items: center; padding: 0 20px 10px; gap: 8px; }
  .arrowline { width: 100%; display: flex; align-items: center; gap: 6px; }
  .dash { flex: 1; border-top: 1px dashed #243550; }
  .plane { color: #C9A84C !important; font-size: 16px; }
  .dur { font-size: 9px; color: #3A5070 !important; letter-spacing: 1.5px; text-transform: uppercase; }
  .body { background: #ffffff !important; padding: 24px 40px 16px; width: 100%; }
  .sec { font-size: 8px; font-weight: 600; letter-spacing: 2.5px; text-transform: uppercase; color: #070527 !important; border-bottom: 0.75px solid #EDEAE4; padding-bottom: 5px; margin-bottom: 0; margin-top: 16px; }
  .sec:first-of-type { margin-top: 0; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); }
  .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); }
  .cell { padding: 8px 8px 8px 0; border-bottom: 0.75px solid #F0EDE8; }
  .lbl { font-size: 8.5px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: #4b4a48 !important; margin-bottom: 3px; }
  .val { font-size: 13px; font-weight: 500; color: #0A1628 !important; }
  .amt { display: flex; justify-content: space-between; align-items: center; background: #F7F4EF !important; border-left: 4px solid #C9A84C; padding: 14px 20px; margin: 18px 0 14px; }
  .amt-lbl { font-size: 12px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; color: #494846 !important; }
  .amt-val { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 700; color: #be972b !important; }
  .srow { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
  .tno { font-size: 9px; color: #B0A89A !important; letter-spacing: 1px; }
  .conf { font-size: 9px; font-weight: 650; letter-spacing: 1.5px; text-transform: uppercase; color: #2D7A3A !important; background: #EAF5EC !important; padding: 5px 14px; border-radius: 20px; }
  .bc { border-top: 1px solid #DDD9D2; border-bottom: 1px solid #DDD9D2; padding: 12px 0 10px; text-align: center; margin-bottom: 0; }
  .bars { display: flex; justify-content: center; align-items: flex-end; gap: 2px; height: 50px; margin-bottom: 6px; }
  .bcnum { font-size: 8px; color: #B0A89A !important; letter-spacing: 4px; }
  .foot { background: #F5F2EC !important; border-top: 0.75px solid #E2DED6; padding: 12px 40px; display: flex; justify-content: space-between; align-items: center; width: 100%; }
  .foot p { font-size: 8px; color: #B0A89A !important; letter-spacing: 0.5px; }
  @media print { @page { margin: 0; size: A4 portrait; } html, body { margin: 0; padding: 0; background: #E8E3DC !important; } .page { padding: 0; min-height: 100vh; } .ticket { width: 100%; } .dark-top, .hdr, .route { background: #0A1628 !important; } .body { background: #ffffff !important; } .amt { background: #F7F4EF !important; } .foot { background: #F5F2EC !important; } .conf { background: #EAF5EC !important; color: #2D7A3A !important; } }
</style>
</head>
<body>
<div class="page"><div class="ticket">
  <div class="dark-top">
    <div class="hdr">
      <div class="brand">FLY<span>NOVA</span></div>
      <div class="hdr-meta">
        <p>BOARDING PASS / TICKET</p>
        <p>TICKET NO: <b>${booking.ticketNumber}</b></p>
      </div>
    </div>
    <div class="route">
      <div>
        <div class="iata">${booking.from.slice(0,3).toUpperCase()}</div>
        <div class="cname">${booking.from}</div>
        <div class="ctime">${booking.departure || '—'}</div>
      </div>
      <div class="mid">
        <div class="arrowline"><div class="dash"></div><div class="plane">✈</div><div class="dash"></div></div>
        <div class="dur">${booking.duration || 'Non-stop'}</div>
      </div>
      <div class="city-r">
        <div class="iata">${booking.to.slice(0,3).toUpperCase()}</div>
        <div class="cname">${booking.to}</div>
        <div class="ctime">${booking.arrival || '—'}</div>
      </div>
    </div>
  </div>
  <div class="body">
    <div class="sec">Passenger Information</div>
    <div class="grid">
      <div class="cell"><div class="lbl">Passenger Name</div><div class="val">${booking.passengerFullName || booking.userName || '—'}</div></div>
      <div class="cell"><div class="lbl">Flight</div><div class="val">${booking.flightNumber || '—'}</div></div>
      <div class="cell"><div class="lbl">Date</div><div class="val">${booking.date || '—'}</div></div>
      <div class="cell"><div class="lbl">Seat</div><div class="val">${booking.seat || '—'}</div></div>
      <div class="cell"><div class="lbl">Class</div><div class="val">${booking.class || '—'}</div></div>
      <div class="cell"><div class="lbl">Airline</div><div class="val">${booking.airline || '—'}</div></div>
    </div>
    <div class="sec">Identity &amp; Contact</div>
    <div class="grid">
      <div class="cell"><div class="lbl">CNIC</div><div class="val">${booking.passengerCNIC || '—'}</div></div>
      <div class="cell"><div class="lbl">Passport</div><div class="val">${booking.passengerPassport || '—'}</div></div>
      <div class="cell"><div class="lbl">Nationality</div><div class="val">${booking.passengerNationality || '—'}</div></div>
      <div class="cell"><div class="lbl">Contact</div><div class="val">${booking.passengerContact || '—'}</div></div>
    </div>
    <div class="sec">Flight &amp; Airport Details</div>
    <div class="grid-3">
      <div class="cell"><div class="lbl">Departure Airport</div><div class="val">${booking.departureAirport || booking.from}</div></div>
      <div class="cell"><div class="lbl">Arrival Airport</div><div class="val">${booking.arrivalAirport || booking.to}</div></div>
      <div class="cell"><div class="lbl">Terminal</div><div class="val">${booking.departureTerminal || 'T1'}</div></div>
      <div class="cell"><div class="lbl">Gate</div><div class="val">${booking.departureGate || 'Check at airport'}</div></div>
      <div class="cell"><div class="lbl">Check-in Counter</div><div class="val">${booking.checkInCounter || 'Counter 1-5'}</div></div>
      <div class="cell"><div class="lbl">Check-in Time</div><div class="val">${booking.checkInTime || '2 hours before'}</div></div>
    </div>
    <div class="sec">Meal &amp; Baggage</div>
    <div class="grid">
      <div class="cell"><div class="lbl">Meal Preference</div><div class="val">${booking.mealPreference || 'Regular'}</div></div>
      <div class="cell"><div class="lbl">Special Request</div><div class="val">${booking.specialMeal || 'None'}</div></div>
      <div class="cell"><div class="lbl">Baggage Allowance</div><div class="val">${booking.baggageAllowance || '20kg'}</div></div>
      <div class="cell"><div class="lbl">Luggage Charges</div><div class="val">${booking.luggageCharges ? 'Rs. ' + booking.luggageCharges.toLocaleString() : 'None'}</div></div>
    </div>
    <div class="amt">
      <span class="amt-lbl">Total Amount Paid</span>
      <span class="amt-val">Rs. ${(booking.price || 0).toLocaleString()}</span>
    </div>
    <div class="srow">
      <span class="tno">TICKET: ${booking.ticketNumber}</span>
      <span class="conf">CONFIRMED</span>
    </div>
    <div class="bc">
      <div class="bars">${barsHTML}</div>
      <div class="bcnum">${booking.ticketNumber}</div>
    </div>
  </div>
  <div class="foot">
    <p>Fly Nova — Airline Ticket Reservation System</p>
    <p>© 2026 FlyNova.com • support@flynova.com</p>
  </div>
</div></div>
<script>window.onload = function() { window.print(); setTimeout(function(){ window.close(); }, 1200); };</script>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FlyNova_Ticket_${booking.ticketNumber}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const cancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      const result = await cancelBookingAPI(bookingId);
      alert(`Booking cancelled!\n${result.refundMessage}`);
      const updated = await getMyBookings();
      setBookings(updated);
    } catch (err) {
      alert('Cancel failed: ' + err.message);
    }
  };

  const getFlightStatus = (booking) => {
    if (booking.status === 'Cancelled') return <span className="status-cancelled">❌ Cancelled</span>;
    const flightDate = new Date(booking.date);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    if (flightDate < now) return <span className="status-completed">✈ Completed</span>;
    const daysDiff = Math.ceil((flightDate - now) / (1000 * 60 * 60 * 24));
    if (daysDiff <= 1) return <span className="status-soon">⏰ Departing Soon</span>;
    return <span className="status-upcoming">📅 Upcoming</span>;
  };

  if (bookings.length === 0) {
    return (
      <div className="page-wrapper" style={{ padding: '2rem' }}>
        <div className="sec-label" style={{ marginBottom: '0.5rem' }}>✦ My Account</div>
        <h2 className="sec-title">My Bookings</h2>
        <div className="bookings-wrapper">
          <div className="no-results" style={{ textAlign: 'center', padding: '3rem' }}>
            <p>No bookings found.</p>
            <a href="/search" className="btn-gold" style={{ display: 'inline-block', marginTop: '1rem' }}>
              Book a Flight
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper" style={{ padding: '2rem' }}>
      <div className="sec-label" style={{ marginBottom: '0.5rem' }}>✦ My Account</div>
      <h2 className="sec-title">My Bookings</h2>
      <p className="sec-sub">View and manage your flight bookings</p>

      {successMessage && (
        <div className="alert alert-success"
          style={{ maxWidth: '900px', margin: '0 auto 1rem auto', textAlign: 'center' }}>
          {successMessage}
        </div>
      )}

      <div className="bookings-wrapper">
        {bookings.map(booking => (
          <div key={booking.id} className="booking-card-pro" style={{ opacity: booking.status === 'Cancelled' ? 0.65 : 1 }}>

            {/* ── Top Row: Route + Status Badge ── */}
            <div className="bcp-top">
              <div className="bcp-route">
                <span className="bcp-city">{booking.from}</span>
                <span className="bcp-arrow">✈</span>
                <span className="bcp-city">{booking.to}</span>
              </div>
              <div className={`bcp-badge status-${booking.status.toLowerCase()}`}>
                {booking.status}
              </div>
            </div>

            {/* ── Middle Row: Info + Price ── */}
            <div className="bcp-mid">
              <div className="bcp-details">
                <div className="bcp-row">
                  <span>✈ {booking.flightNumber}</span>
                  <span>•</span>
                  <span>{booking.airline}</span>
                  <span>•</span>
                  <span>{booking.class} Class</span>
                </div>
                <div className="bcp-row">
                  <span>📅 {booking.date}</span>
                  <span>•</span>
                  <span>💺 Seat {booking.seat}</span>
                  <span>•</span>
                  <span>🎫 {booking.ticketNumber}</span>
                </div>
                <div className="bcp-row">
                  <span>🍽️ {booking.mealPreference || 'Regular'} Meal</span>
                  <span>•</span>
                  <span>🛄 {booking.baggageAllowance || '20kg'}</span>
                  {booking.luggageCharges > 0 && <><span>•</span><span>+Rs.{Number(booking.luggageCharges).toLocaleString()} luggage</span></>}
                </div>
                <div style={{ marginTop: '6px' }}>{getFlightStatus(booking)}</div>
              </div>

              <div className="bcp-price-block">
                <div className="bcp-price">Rs.{Number(booking.price || 0).toLocaleString()}</div>
                {booking.originalPrice && booking.originalPrice !== booking.price && (
                  <small style={{ color: 'var(--muted)', display: 'block', fontSize: '0.75rem' }}>
                    Base: Rs.{Number(booking.originalPrice).toLocaleString()}
                  </small>
                )}
                {booking.refundAmount > 0 && (
                  <small style={{ color: 'var(--red)', display: 'block', fontSize: '0.75rem' }}>
                    Refund: Rs.{Number(booking.refundAmount).toLocaleString()}
                  </small>
                )}
              </div>
            </div>

            {/* ── Bottom Row: Action Buttons ── */}
            <div className="bcp-actions">
              {booking.status === 'Confirmed' && (
                <button className="bcp-btn-download" onClick={() => downloadTicket(booking)}>
                  📄 Download Ticket
                </button>
              )}
              {(booking.status === 'Pending' || booking.status === 'Confirmed') && (
                <button className="bcp-btn-cancel" onClick={() => cancelBooking(booking.id)}>
                  Cancel Booking
                </button>
              )}
              {booking.status === 'Cancelled' && (
                <button className="bcp-btn-disabled" disabled>Cancelled</button>
              )}
            </div>

          </div>
        ))}
      </div>
    </div>
  );
};

export default MyBookings;
