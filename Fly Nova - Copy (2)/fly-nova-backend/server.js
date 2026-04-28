process.on('uncaughtException', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`Port 5000 is busy, retry...`);
    setTimeout(() => process.exit(1), 1000);
  }
});
const express = require('express');
const cors = require('cors');
const { initDatabase } = require('./database');

const authRoutes     = require('./routes/auth');
const flightRoutes   = require('./routes/flights');
const bookingRoutes  = require('./routes/bookings');
const paymentRoutes  = require('./routes/payments');
const userRoutes     = require('./routes/users');

const app = express();
const PORT = 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173'], credentials: true }));// Vite default port
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/flights',  flightRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/users',    userRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Fly Nova API is running!' });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const startServer = async () => {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`\n🚀 Fly Nova Backend running on http://localhost:${PORT}`);
      console.log(`📊 API Health: http://localhost:${PORT}/api/health\n`);
    });
  } catch (error) {
    console.error('❌ Server startup failed:', error.message);
    console.error('\n💡 Check That : Is MySql is started in xampp?');
    process.exit(1);
  }
};

startServer();