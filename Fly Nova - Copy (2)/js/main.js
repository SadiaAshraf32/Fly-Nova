// =====================================================
// FLY NOVA — main.js
// Full Authentication + All Features + Ticket + Admin CRUD
// =====================================================

// ── Default Data ──
const DEFAULT_USERS = [
  { id: 1, name: "Ali Raza",   email: "ali@gmail.com",   password: "ali123",   phone: "03001234567", role: "user"  },
  { id: 2, name: "Sara Ahmed", email: "sara@gmail.com",  password: "sara123",  phone: "03211234567", role: "user"  },
];
const DEFAULT_ADMINS = [
  { id: 1, name: "Tabeen Shah", email: "admin@flynova.com", password: "admin123", role: "admin", status: "Active" },
  { id: 2, name: "Alina Asad",  email: "alina@flynova.com", password: "alina123", role: "admin", status: "Active" },
];
const DEFAULT_FLIGHTS = [
  { id: 1, flightNumber: "PIA-199", airline: "Pakistan International Airline", from: "Karachi",   to: "Islamabad", departure: "08:00", arrival: "10:00", duration: "2h",     price: 50000,  seats: 100, class: "Economy",     date: "2026-04-01" },
  { id: 2, flightNumber: "EK-234",  airline: "Emirates",                       from: "Lahore",    to: "Dubai",     departure: "10:00", arrival: "13:30", duration: "3h 30m", price: 45000,  seats: 80,  class: "Business",    date: "2026-04-01" },
  { id: 3, flightNumber: "QA-101",  airline: "Qatar Airways",                  from: "Islamabad", to: "London",    departure: "06:00", arrival: "14:00", duration: "8h",     price: 120000, seats: 60,  class: "First Class", date: "2026-04-02" },
  { id: 4, flightNumber: "PIA-305", airline: "Pakistan International Airline", from: "Karachi",   to: "Lahore",    departure: "14:00", arrival: "16:00", duration: "2h",     price: 25000,  seats: 120, class: "Economy",     date: "2026-04-01" },
  { id: 5, flightNumber: "FN-777",  airline: "Fly Nova Air",                   from: "Islamabad", to: "Dubai",     departure: "22:00", arrival: "01:30", duration: "3h 30m", price: 55000,  seats: 90,  class: "Business",    date: "2026-04-03" },
  { id: 6, flightNumber: "FN-888",  airline: "Fly Nova Air",                   from: "Karachi",   to: "Dubai",     departure: "16:00", arrival: "19:30", duration: "3h 30m", price: 48000,  seats: 75,  class: "Economy",     date: "2026-04-02" },
];

// ── Storage Helpers ──
function initStorage() {
  if (!localStorage.getItem('fn_users'))    localStorage.setItem('fn_users',    JSON.stringify(DEFAULT_USERS));
  if (!localStorage.getItem('fn_admins'))   localStorage.setItem('fn_admins',   JSON.stringify(DEFAULT_ADMINS));
  if (!localStorage.getItem('fn_flights'))  localStorage.setItem('fn_flights',  JSON.stringify(DEFAULT_FLIGHTS));
  if (!localStorage.getItem('fn_bookings')) localStorage.setItem('fn_bookings', JSON.stringify([]));
  if (!localStorage.getItem('fn_payments')) localStorage.setItem('fn_payments', JSON.stringify([]));
}

const getUsers    = () => JSON.parse(localStorage.getItem('fn_users')    || '[]');
const getAdmins   = () => JSON.parse(localStorage.getItem('fn_admins')   || '[]');
const getFlights  = () => JSON.parse(localStorage.getItem('fn_flights')  || '[]');
const getBookings = () => JSON.parse(localStorage.getItem('fn_bookings') || '[]');
const getPayments = () => JSON.parse(localStorage.getItem('fn_payments') || '[]');
const getSession  = () => JSON.parse(localStorage.getItem('fn_session')  || 'null');
const setSession  = (u) => localStorage.setItem('fn_session', JSON.stringify(u));
const clearSession= () => localStorage.removeItem('fn_session');

// ── Auth Guard ──
function requireAuth() {
  const s = getSession();
  if (!s) { window.location.href = 'auth.html'; return null; }
  return s;
}
function requireAdmin() {
  const s = requireAuth();
  if (s && s.role !== 'admin') { window.location.href = 'index.html'; return null; }
  return s;
}

// ── Navbar ──
function updateNavbar() {
  const s = getSession();
  const el = document.getElementById('navRight');
  if (!el) return;
  if (s) {
    el.innerHTML = `
      <span class="nav-user">✦ ${s.name}</span>
      ${s.role === 'admin'
        ? '<a href="admin.html" class="nav-cta" style="margin-right:0.5rem">Dashboard</a>'
        : '<a href="my-bookings.html" class="nav-cta" style="margin-right:0.5rem">My Bookings</a>'}
      <button class="nav-logout" onclick="logout()">Logout</button>`;
  } else {
    el.innerHTML = `<a href="auth.html" class="nav-cta">Login / Signup</a>`;
  }
}

function logout() { clearSession(); window.location.href = 'index.html'; }

document.addEventListener('DOMContentLoaded', () => {
  initStorage();
  updateNavbar();
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });
  const d = document.getElementById('depDate');
  if (d) { const t = new Date().toISOString().split('T')[0]; d.value = t; d.min = t; }
});

// =====================================================
// AUTH
// =====================================================
function switchTab(tab) {
  document.querySelectorAll('.auth-tab').forEach((t, i) =>
    t.classList.toggle('active', (tab==='login'&&i===0)||(tab==='signup'&&i===1)));
  document.getElementById('loginForm').style.display  = tab==='login'  ? 'flex':'none';
  document.getElementById('signupForm').style.display = tab==='signup' ? 'flex':'none';
  hideAlert();
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const pass  = document.getElementById('loginPass').value.trim();
  if (!email||!pass)      { showAlert('Please fill in all fields!','danger'); return; }
  if (!email.includes('@')){ showAlert('Invalid email!','danger'); return; }

  const admin = getAdmins().find(a => a.email===email && a.password===pass);
  if (admin) {
    setSession({...admin, role:'admin'});
    showAlert('Welcome Admin! Redirecting...','success');
    setTimeout(() => window.location.href='admin.html', 1200);
    return;
  }
  const user = getUsers().find(u => u.email===email && u.password===pass);
  if (user) {
    setSession({...user, role:'user'});
    showAlert('Login successful! Welcome back ✈','success');
    setTimeout(() => window.location.href='search.html', 1200);
    return;
  }
  showAlert('Invalid email or password!','danger');
}

function handleSignup(e) {
  e.preventDefault();
  const name  = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const pass  = document.getElementById('signupPass').value.trim();
  const phone = document.getElementById('signupPhone').value.trim();
  if (!name||!email||!pass||!phone){ showAlert('Please fill in all fields!','danger'); return; }
  if (!email.includes('@'))  { showAlert('Invalid email!','danger'); return; }
  if (phone.length!==11)     { showAlert('Phone must be 11 digits!','danger'); return; }
  if (pass.length<6)         { showAlert('Password min 6 characters!','danger'); return; }
  const users = getUsers();
  if (users.find(u=>u.email===email)){ showAlert('Email already registered!','danger'); return; }
  const newUser = { id:Date.now(), name, email, password:pass, phone, role:'user' };
  users.push(newUser);
  localStorage.setItem('fn_users', JSON.stringify(users));
  setSession({...newUser, role:'user'});
  showAlert('Account created! Welcome to Fly Nova ✈','success');
  setTimeout(() => window.location.href='search.html', 1200);
}

function showAlert(msg, type) {
  const el = document.getElementById('authAlert');
  if (!el) return;
  el.className=`auth-alert ${type}`; el.textContent=msg; el.style.display='block';
  setTimeout(()=>el.style.display='none', 3500);
}
function hideAlert() { const el=document.getElementById('authAlert'); if(el) el.style.display='none'; }

// =====================================================
// SEARCH
// =====================================================
function searchFlights() {
  const from = document.getElementById('fromCity')?.value||'';
  const to   = document.getElementById('toCity')?.value||'';
  const el   = document.getElementById('results');
  if (!el) return;

  let filtered = getFlights();
  if (from) filtered = filtered.filter(f=>f.from===from);
  if (to)   filtered = filtered.filter(f=>f.to===to);

  if (!filtered.length) {
    el.innerHTML='<div class="no-results">✦ No flights found. Try different cities.</div>'; return;
  }

  const session = getSession();
  el.innerHTML = filtered.map(f=>`
    <div class="flight-card">
      <div class="route">
        <div><div class="city-code">${f.from.slice(0,3).toUpperCase()}</div><div class="city-name">${f.from}</div><div class="city-time">${f.departure}</div></div>
        <div class="route-mid"><div class="dur">${f.duration}</div><hr><div class="plane-icon">✈</div><hr><div class="dur">${f.arrival}</div></div>
        <div><div class="city-code">${f.to.slice(0,3).toUpperCase()}</div><div class="city-name">${f.to}</div><div class="city-time">${f.arrival}</div></div>
      </div>
      <div class="flight-meta">
        <div class="airline-name">${f.airline}</div>
        <div class="flight-num">${f.flightNumber}</div>
        <div class="seat-class">${f.class}</div>
        <div class="seats-left">${f.seats} seats available</div>
      </div>
      <div class="flight-price">
        <div class="price-amount">Rs.${f.price.toLocaleString()}</div>
        <div class="price-per">per person</div>
        <button class="book-now" onclick="selectFlight(${f.id})">${session?'Select Seats':'Login to Book'}</button>
      </div>
    </div>`).join('');
}

function selectFlight(id) {
  if (!getSession()) { window.location.href='auth.html'; return; }
  localStorage.setItem('fn_selected_flight', id);
  window.location.href='booking.html';
}

// =====================================================
// BOOKING — Seat Selection
// =====================================================
function initBookingPage() {
  const s = requireAuth(); if (!s) return;
  const flightId = parseInt(localStorage.getItem('fn_selected_flight'));
  if (!flightId) { window.location.href='search.html'; return; }
  const flight = getFlights().find(f=>f.id===flightId);
  if (!flight) { window.location.href='search.html'; return; }

  document.getElementById('flightInfo').innerHTML=`
    <div class="flight-card" style="margin-bottom:0">
      <div class="route">
        <div><div class="city-code">${flight.from.slice(0,3).toUpperCase()}</div><div class="city-name">${flight.from}</div><div class="city-time">${flight.departure}</div></div>
        <div class="route-mid"><div class="dur">${flight.duration}</div><hr><div class="plane-icon">✈</div><hr><div class="dur">${flight.arrival}</div></div>
        <div><div class="city-code">${flight.to.slice(0,3).toUpperCase()}</div><div class="city-name">${flight.to}</div><div class="city-time">${flight.arrival}</div></div>
      </div>
      <div class="flight-meta"><div class="airline-name">${flight.airline}</div><div class="flight-num">${flight.flightNumber}</div><div class="seat-class">${flight.class}</div></div>
      <div class="flight-price"><div class="price-amount">Rs.${flight.price.toLocaleString()}</div><div class="price-per">per person</div></div>
    </div>`;
  generateSeatMap(flight);
}

let selectedSeat = null;

function generateSeatMap(flight) {
  const bookedSeats = getBookings().filter(b=>b.flightId===flight.id).map(b=>b.seat);
  const totalRows   = Math.ceil(flight.seats/6);
  let html='';
  html+='<div class="cabin-title">✦ Economy Class — Select Your Seat</div>';
  for (let r=1; r<=totalRows; r++) {
    html+=`<div class="seat-row"><span class="row-num">${r}</span>`;
    ['A','B','C'].forEach(col=>{
      const sid=`${r}${col}`, booked=bookedSeats.includes(sid);
      html+=`<div class="seat ${booked?'booked':''}" id="seat-${sid}" onclick="${booked?'':'selectSeat(`'+sid+'`, '+flight.price+')'}">${sid}</div>`;
    });
    html+=`<div class="seat-aisle"></div>`;
    ['D','E','F'].forEach(col=>{
      const sid=`${r}${col}`, booked=bookedSeats.includes(sid);
      html+=`<div class="seat ${booked?'booked':''}" id="seat-${sid}" onclick="${booked?'':'selectSeat(`'+sid+'`, '+flight.price+')'}">${sid}</div>`;
    });
    html+='</div>';
  }
  document.getElementById('seatMap').innerHTML=html;
  updateSummary(flight, null);
}

function selectSeat(seatId, price) {
  if (selectedSeat) { const p=document.getElementById(`seat-${selectedSeat}`); if(p) p.classList.remove('selected'); }
  selectedSeat=seatId;
  const el=document.getElementById(`seat-${seatId}`);
  if (el) el.classList.add('selected');
  const flightId=parseInt(localStorage.getItem('fn_selected_flight'));
  const flight=getFlights().find(f=>f.id===flightId);
  updateSummary(flight, seatId);
}

function updateSummary(flight, seat) {
  document.getElementById('summaryFlight').textContent=`${flight.flightNumber}: ${flight.from} → ${flight.to}`;
  document.getElementById('summarySeat').textContent=seat||'—';
  document.getElementById('summaryPrice').textContent=`Rs.${flight.price.toLocaleString()}`;
  document.getElementById('confirmBtn').disabled=!seat;
}

function confirmBooking() {
  if (!selectedSeat) return;
  const s=getSession();
  const flightId=parseInt(localStorage.getItem('fn_selected_flight'));
  const flight=getFlights().find(f=>f.id===flightId);
  const bookings=getBookings();
  const booking={
    id:Date.now(), userId:s.id, userName:s.name,
    flightId:flight.id, flightNum:flight.flightNumber,
    airline:flight.airline,
    from:flight.from, to:flight.to,
    departure:flight.departure, arrival:flight.arrival,
    duration:flight.duration, date:flight.date,
    seat:selectedSeat, price:flight.price,
    class:flight.class,
    status:'Pending', ticketNo:'TKT-'+Date.now(),
    bookedAt:new Date().toISOString()
  };
  bookings.push(booking);
  localStorage.setItem('fn_bookings', JSON.stringify(bookings));
  localStorage.setItem('fn_pending_booking', JSON.stringify(booking));
  window.location.href='payment.html';
}

// =====================================================
// PAYMENT
// =====================================================
function initPaymentPage() {
  requireAuth();
  const booking=JSON.parse(localStorage.getItem('fn_pending_booking')||'null');
  if (!booking) { window.location.href='search.html'; return; }
  document.getElementById('paySummary').innerHTML=`
    <div class="summary-row"><span>Flight</span><span>${booking.flightNum}</span></div>
    <div class="summary-row"><span>Route</span><span>${booking.from} → ${booking.to}</span></div>
    <div class="summary-row"><span>Date</span><span>${booking.date}</span></div>
    <div class="summary-row"><span>Seat</span><span>${booking.seat}</span></div>
    <div class="summary-row"><span>Ticket No</span><span>${booking.ticketNo}</span></div>
    <div class="summary-row"><span>Total Amount</span><span>Rs.${booking.price.toLocaleString()}</span></div>`;
}

function selectMethod(method) {
  document.querySelectorAll('.method-btn').forEach(b=>b.classList.remove('active'));
  document.querySelector(`[data-method="${method}"]`).classList.add('active');
  document.getElementById('cardFields').style.display=method==='card'?'flex':'none';
}

function processPayment(e) {
  if (e) e.preventDefault();
  const booking=JSON.parse(localStorage.getItem('fn_pending_booking')||'null');
  if (!booking) return;
  const method=document.querySelector('.method-btn.active')?.dataset.method||'cash';
  const bookings=getBookings();
  const payments=getPayments();
  const idx=bookings.findIndex(b=>b.id===booking.id);
  if (idx>-1) { bookings[idx].status='Confirmed'; bookings[idx].paymentMethod=method; }
  localStorage.setItem('fn_bookings', JSON.stringify(bookings));
  payments.push({ id:Date.now(), bookingId:booking.id, userId:booking.userId, amount:booking.price, method, status:'Completed', paidAt:new Date().toISOString() });
  localStorage.setItem('fn_payments', JSON.stringify(payments));
  localStorage.removeItem('fn_pending_booking');
  window.location.href='my-bookings.html?success=1';
}

// =====================================================
// MY BOOKINGS + TICKET
// =====================================================
function initMyBookings() {
  const s=requireAuth(); if (!s) return;
  const params=new URLSearchParams(window.location.search);
  if (params.get('success')) {
    const a=document.getElementById('bookingAlert');
    if (a) { a.className='alert alert-success'; a.textContent='✔ Booking confirmed! Your ticket is ready to download.'; a.style.display='block'; }
  }
  const bookings=getBookings().filter(b=>b.userId===s.id);
  const el=document.getElementById('bookingsList');
  if (!el) return;
  if (!bookings.length) {
    el.innerHTML='<div class="no-results">No bookings yet. <a href="search.html" style="color:var(--gold)">Search flights</a></div>'; return;
  }
  el.innerHTML=bookings.reverse().map(b=>`
    <div class="booking-card">
      <div class="booking-info">
        <h4>${b.flightNum}: ${b.from} → ${b.to}</h4>
        <p>✦ Seat: <strong>${b.seat}</strong> &nbsp;|&nbsp; Date: ${b.date} &nbsp;|&nbsp; ${b.class}</p>
        <p style="margin-top:4px;color:var(--muted);font-size:0.78rem">Ticket: ${b.ticketNo}</p>
      </div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:0.5rem">
        <span class="booking-status status-${b.status.toLowerCase()}">${b.status}</span>
        ${b.status==='Confirmed' ? `<button class="download-btn" onclick="downloadTicket(${b.id})">⬇ Download Ticket</button>` : ''}
      </div>
      <div class="booking-price">Rs.${b.price.toLocaleString()}</div>
      ${b.status!=='Cancelled' ? `<button class="btn-red" onclick="cancelBooking(${b.id})">Cancel</button>` : ''}
    </div>`).join('');
}

function cancelBooking(id) {
  if (!confirm('Are you sure you want to cancel this booking?')) return;
  const bookings=getBookings();
  const idx=bookings.findIndex(b=>b.id===id);
  if (idx>-1) bookings[idx].status='Cancelled';
  localStorage.setItem('fn_bookings', JSON.stringify(bookings));
  initMyBookings();
}

// =====================================================
// TICKET GENERATION + DOWNLOAD
// =====================================================
function downloadTicket(bookingId) {
  const booking=getBookings().find(b=>b.id===bookingId);
  if (!booking) return;
  const s=getSession();

  const ticketHTML=`<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Boarding Pass — ${booking.ticketNo}</title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;800&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { background:#f8f6f1; font-family:'Inter',sans-serif; display:flex; align-items:center; justify-content:center; min-height:100vh; padding:2rem; }
  .ticket { background:#fff; width:700px; border:1px solid #e5ddc8; box-shadow:0 20px 60px rgba(0,0,0,0.12); }

  .ticket-header { background:#0a1628; padding:1.5rem 2.5rem; display:flex; align-items:center; justify-content:space-between; border-bottom:3px solid #c9a84c; }
  .ticket-logo { font-family:'Playfair Display',serif; font-size:1.5rem; font-weight:800; color:#fff; letter-spacing:2px; }
  .ticket-logo span { color:#c9a84c; }
  .ticket-type { color:rgba(255,255,255,0.6); font-size:0.75rem; letter-spacing:3px; text-transform:uppercase; text-align:right; }
  .ticket-type strong { display:block; color:#c9a84c; font-size:1rem; letter-spacing:2px; }

  .ticket-body { padding:2.5rem; }
  .route-section { display:flex; align-items:center; justify-content:space-between; margin-bottom:2.5rem; }
  .city-block { text-align:center; }
  .city-big { font-family:'Playfair Display',serif; font-size:3.5rem; font-weight:800; color:#0a1628; line-height:1; }
  .city-small { color:#6b7280; font-size:0.72rem; letter-spacing:2px; text-transform:uppercase; margin-top:4px; }
  .city-time { color:#c9a84c; font-size:1rem; font-weight:600; margin-top:6px; }
  .route-center { text-align:center; flex:1; }
  .route-line { width:100%; border:none; border-top:2px dashed #e5ddc8; margin:8px 0; }
  .plane-big { font-size:2rem; color:#c9a84c; }
  .dur-text { color:#6b7280; font-size:0.75rem; letter-spacing:1px; }

  .divider { border:none; border-top:2px dashed #e5ddc8; margin:0 -2.5rem; }

  .details-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:1.5rem; padding:2rem 0; }
  .detail-item label { font-size:0.65rem; letter-spacing:2px; text-transform:uppercase; color:#6b7280; display:block; margin-bottom:4px; }
  .detail-item strong { font-family:'Playfair Display',serif; font-size:1rem; color:#0a1628; }

  .barcode-section { border-top:2px dashed #e5ddc8; padding:1.5rem 2.5rem; display:flex; align-items:center; justify-content:space-between; background:#f8f6f1; }
  .barcode { font-family:monospace; font-size:0.65rem; letter-spacing:4px; color:#0a1628; word-break:break-all; line-height:1.8; max-width:300px; }
  .ticket-num { text-align:right; }
  .ticket-num label { font-size:0.65rem; letter-spacing:2px; text-transform:uppercase; color:#6b7280; display:block; margin-bottom:4px; }
  .ticket-num strong { font-family:'Playfair Display',serif; font-size:1.2rem; color:#0a1628; }

  .ticket-footer { background:#0a1628; padding:1rem 2.5rem; display:flex; justify-content:space-between; align-items:center; }
  .ticket-footer p { color:rgba(255,255,255,0.4); font-size:0.72rem; letter-spacing:1px; }
  .status-badge { background:rgba(0,168,107,0.2); color:#00a86b; padding:0.3rem 1rem; font-size:0.72rem; letter-spacing:1px; text-transform:uppercase; font-weight:600; }

  @media print { body { background:#fff; padding:0; } .ticket { box-shadow:none; border:none; } }
</style>
</head>
<body>
<div class="ticket">
  <div class="ticket-header">
    <div class="ticket-logo">FLY<span>NOVA</span></div>
    <div class="ticket-type">
      <span>Boarding Pass</span>
      <strong>✈ E-Ticket</strong>
    </div>
  </div>

  <div class="ticket-body">
    <div class="route-section">
      <div class="city-block">
        <div class="city-big">${booking.from.slice(0,3).toUpperCase()}</div>
        <div class="city-small">${booking.from}</div>
        <div class="city-time">${booking.departure}</div>
      </div>
      <div class="route-center">
        <div class="dur-text">${booking.duration}</div>
        <hr class="route-line">
        <div class="plane-big">✈</div>
        <hr class="route-line">
        <div class="dur-text">${booking.date}</div>
      </div>
      <div class="city-block">
        <div class="city-big">${booking.to.slice(0,3).toUpperCase()}</div>
        <div class="city-small">${booking.to}</div>
        <div class="city-time">${booking.arrival}</div>
      </div>
    </div>

    <hr class="divider">

    <div class="details-grid">
      <div class="detail-item">
        <label>Passenger</label>
        <strong>${booking.userName}</strong>
      </div>
      <div class="detail-item">
        <label>Flight</label>
        <strong>${booking.flightNum}</strong>
      </div>
      <div class="detail-item">
        <label>Seat</label>
        <strong>${booking.seat}</strong>
      </div>
      <div class="detail-item">
        <label>Class</label>
        <strong>${booking.class}</strong>
      </div>
      <div class="detail-item">
        <label>Airline</label>
        <strong style="font-size:0.85rem">${booking.airline}</strong>
      </div>
      <div class="detail-item">
        <label>Date</label>
        <strong>${booking.date}</strong>
      </div>
      <div class="detail-item">
        <label>Amount Paid</label>
        <strong>Rs.${booking.price.toLocaleString()}</strong>
      </div>
      <div class="detail-item">
        <label>Status</label>
        <strong style="color:#00a86b">${booking.status}</strong>
      </div>
    </div>
  </div>

  <div class="barcode-section">
    <div>
      <div style="font-size:0.65rem;letter-spacing:2px;text-transform:uppercase;color:#6b7280;margin-bottom:8px">Barcode</div>
      <div class="barcode">||| || ||| | || ||| || | ||| || ||| | ||<br>||| | || ||| || ||| | || ||| || | ||| ||<br>${booking.ticketNo}</div>
    </div>
    <div class="ticket-num">
      <label>Ticket Number</label>
      <strong>${booking.ticketNo}</strong>
      <div style="margin-top:8px"><span class="status-badge">✔ Confirmed</span></div>
    </div>
  </div>

  <div class="ticket-footer">
    <p>Fly Nova — Airline Ticket Reservation System</p>
    <p>© 2026 FlyNova.com • support@flynova.com</p>
  </div>
</div>
<script>window.print();</script>
</body>
</html>`;

  const blob = new Blob([ticketHTML], { type: 'text/html' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `FlyNova-Ticket-${booking.ticketNo}.html`;
  a.click();
  URL.revokeObjectURL(url);
}

// =====================================================
// ADMIN — Full CRUD
// =====================================================
function initAdminDashboard() {
  const s=requireAdmin(); if (!s) return;
  refreshAdminStats();
  loadUsersTable();
  loadBookingsTable();
  loadFlightsTable();
}

function refreshAdminStats() {
  const users=getUsers(), bookings=getBookings(), payments=getPayments();
  document.getElementById('totalUsers').textContent    = users.length;
  document.getElementById('totalBookings').textContent = bookings.length;
  document.getElementById('totalRevenue').textContent  = 'Rs.'+payments.reduce((a,p)=>a+p.amount,0).toLocaleString();
  document.getElementById('confirmed').textContent     = bookings.filter(b=>b.status==='Confirmed').length;
}

function switchAdminTab(tab) {
  document.querySelectorAll('.admin-tab').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.admin-panel').forEach(p=>p.classList.remove('active'));
  document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
  document.getElementById(tab).classList.add('active');
}

// ── Users Table ──
function loadUsersTable() {
  document.getElementById('usersTable').innerHTML = getUsers().map(u=>`
    <tr>
      <td>${u.id}</td><td>${u.name}</td><td>${u.email}</td><td>${u.phone}</td>
      <td><span class="badge badge-active">Active</span></td>
      <td><button class="action-btn delete" onclick="deleteUser(${u.id})">Delete</button></td>
    </tr>`).join('');
}

function deleteUser(id) {
  if (!confirm('Delete this user?')) return;
  localStorage.setItem('fn_users', JSON.stringify(getUsers().filter(u=>u.id!==id)));
  loadUsersTable(); refreshAdminStats();
}

// ── Bookings Table ──
function loadBookingsTable() {
  document.getElementById('bookingsTable').innerHTML = getBookings().reverse().map(b=>`
    <tr>
      <td>${b.ticketNo}</td><td>${b.userName}</td><td>${b.flightNum}</td>
      <td>${b.from} → ${b.to}</td><td>${b.seat}</td>
      <td>
        <select onchange="updateBookingStatus(${b.id}, this.value)" style="background:var(--light);border:1px solid var(--border);padding:0.3rem;font-size:0.78rem;outline:none">
          <option ${b.status==='Confirmed'?'selected':''}>Confirmed</option>
          <option ${b.status==='Pending'?'selected':''}>Pending</option>
          <option ${b.status==='Cancelled'?'selected':''}>Cancelled</option>
        </select>
      </td>
      <td>Rs.${b.price.toLocaleString()}</td>
    </tr>`).join('');
}

function updateBookingStatus(id, status) {
  const bookings=getBookings();
  const idx=bookings.findIndex(b=>b.id===id);
  if (idx>-1) bookings[idx].status=status;
  localStorage.setItem('fn_bookings', JSON.stringify(bookings));
  refreshAdminStats();
}

// ── Flights Table ──
function loadFlightsTable() {
  document.getElementById('flightsTableBody').innerHTML = getFlights().map(f=>`
    <tr>
      <td>${f.id}</td><td>${f.flightNumber}</td><td>${f.airline}</td>
      <td>${f.from}</td><td>${f.to}</td>
      <td>Rs.${f.price.toLocaleString()}</td><td>${f.seats}</td><td>${f.class}</td>
      <td>
        <button class="action-btn edit" onclick="openEditFlight(${f.id})">Edit</button>
        <button class="action-btn delete" onclick="deleteFlight(${f.id})">Delete</button>
      </td>
    </tr>`).join('');
}

function deleteFlight(id) {
  if (!confirm('Delete this flight?')) return;
  localStorage.setItem('fn_flights', JSON.stringify(getFlights().filter(f=>f.id!==id)));
  loadFlightsTable(); refreshAdminStats();
}

function openAddFlight() {
  document.getElementById('flightModalTitle').textContent='Add New Flight';
  document.getElementById('flightForm').reset();
  document.getElementById('editFlightId').value='';
  document.getElementById('flightModal').classList.add('open');
}

function openEditFlight(id) {
  const f=getFlights().find(f=>f.id===id);
  if (!f) return;
  document.getElementById('flightModalTitle').textContent='Edit Flight';
  document.getElementById('editFlightId').value=f.id;
  document.getElementById('fFlightNum').value=f.flightNumber;
  document.getElementById('fAirline').value=f.airline;
  document.getElementById('fFrom').value=f.from;
  document.getElementById('fTo').value=f.to;
  document.getElementById('fDep').value=f.departure;
  document.getElementById('fArr').value=f.arrival;
  document.getElementById('fDur').value=f.duration;
  document.getElementById('fPrice').value=f.price;
  document.getElementById('fSeats').value=f.seats;
  document.getElementById('fClass').value=f.class;
  document.getElementById('fDate').value=f.date;
  document.getElementById('flightModal').classList.add('open');
}

function closeFlightModal() {
  document.getElementById('flightModal').classList.remove('open');
}

function saveFlightModal(e) {
  e.preventDefault();
  const flights=getFlights();
  const editId=document.getElementById('editFlightId').value;
  const flightData={
    flightNumber: document.getElementById('fFlightNum').value.trim(),
    airline:      document.getElementById('fAirline').value.trim(),
    from:         document.getElementById('fFrom').value.trim(),
    to:           document.getElementById('fTo').value.trim(),
    departure:    document.getElementById('fDep').value.trim(),
    arrival:      document.getElementById('fArr').value.trim(),
    duration:     document.getElementById('fDur').value.trim(),
    price:        parseInt(document.getElementById('fPrice').value),
    seats:        parseInt(document.getElementById('fSeats').value),
    class:        document.getElementById('fClass').value,
    date:         document.getElementById('fDate').value,
  };

  if (editId) {
    const idx=flights.findIndex(f=>f.id===parseInt(editId));
    if (idx>-1) flights[idx]={...flights[idx],...flightData};
  } else {
    flightData.id=Date.now();
    flights.push(flightData);
  }

  localStorage.setItem('fn_flights', JSON.stringify(flights));
  closeFlightModal();
  loadFlightsTable();
  refreshAdminStats();
}

// =====================================================
// CONTACT
// =====================================================
function sendMessage(e) {
  e.preventDefault();
  const msg=document.getElementById('successMsg');
  if (msg) { msg.style.display='block'; e.target.reset(); setTimeout(()=>msg.style.display='none',4000); }
}

// =====================================================
// HERO SLIDESHOW
// =====================================================
function initSlideshow() {
  const slides=document.querySelectorAll('.slide');
  const dotsEl=document.getElementById('dots');
  const progress=document.getElementById('progress');
  const cc=document.getElementById('counterCurrent');
  const ct=document.getElementById('counterTotal');
  if (!slides.length) return;

  let current=0, timer;
  if (ct) ct.textContent=String(slides.length).padStart(2,'0');

  slides.forEach((_,i)=>{
    const d=document.createElement('button');
    d.className='dot'+(i===0?' active':'');
    d.onclick=()=>{ goTo(i); startAuto(); };
    if (dotsEl) dotsEl.appendChild(d);
  });

  window.goTo=function(n) {
    slides[current].classList.remove('active');
    if (dotsEl) dotsEl.children[current]?.classList.remove('active');
    current=((n%slides.length)+slides.length)%slides.length;
    slides[current].classList.add('active');
    if (dotsEl) dotsEl.children[current]?.classList.add('active');
    if (cc) cc.textContent=String(current+1).padStart(2,'0');
    if (progress) { progress.classList.remove('running'); progress.style.transition='none'; progress.style.width='0%'; setTimeout(()=>progress.classList.add('running'),60); }
  };

  function startAuto() { clearInterval(timer); timer=setInterval(()=>window.goTo(current+1),6000); }
  window.goTo(0); startAuto();
}

window.current=0;
document.addEventListener('DOMContentLoaded', initSlideshow);