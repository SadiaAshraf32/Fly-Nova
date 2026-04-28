const mysql = require('mysql2/promise');

// ─── Database Connection Config ───────────────────────────────────────────────
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',          // XAMPP's default password will be blank.
  port: 3306,
};

const DB_NAME = 'fly_nova';

// ─── Create Connection Pool ───────────────────────────────────────────────────
let pool;

const getPool = () => {
  if (!pool) {
    pool = mysql.createPool({ ...dbConfig, database: DB_NAME, waitForConnections: true, connectionLimit: 10 });
  }
  return pool;
};

// ─── Initialize Database & Tables ─────────────────────────────────────────────
const initDatabase = async () => {
  // Pehle database banao (agar exist na kare)
  const tempConn = await mysql.createConnection(dbConfig);
  await tempConn.execute(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
  await tempConn.end();
  console.log(`✅ Database '${DB_NAME}' ready`);

  const db = getPool();

  // ── Users Table ──
  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      phone VARCHAR(20),
      role ENUM('user','admin') DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ── Flights Table ──
  await db.execute(`
    CREATE TABLE IF NOT EXISTS flights (
      id INT AUTO_INCREMENT PRIMARY KEY,
      flight_number VARCHAR(20) UNIQUE NOT NULL,
      airline VARCHAR(100) NOT NULL,
      \`from\` VARCHAR(100) NOT NULL,
      \`to\` VARCHAR(100) NOT NULL,
      departure TIME NOT NULL,
      arrival TIME NOT NULL,
      duration VARCHAR(20),
      price DECIMAL(10,2) NOT NULL,
      seats INT NOT NULL,
      class VARCHAR(50) DEFAULT 'Economy',
      date DATE NOT NULL,
      departure_airport VARCHAR(200),
      arrival_airport VARCHAR(200),
      departure_terminal VARCHAR(50),
      arrival_terminal VARCHAR(50),
      departure_gate VARCHAR(50),
      arrival_gate VARCHAR(50),
      check_in_counter VARCHAR(100),
      baggage_allowance VARCHAR(50) DEFAULT '20kg',
      check_in_time VARCHAR(100) DEFAULT '2 hours before departure',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ── Bookings Table ──
  await db.execute(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      ticket_number VARCHAR(50) UNIQUE NOT NULL,
      user_id INT NOT NULL,
      user_name VARCHAR(100),
      user_email VARCHAR(100),
      flight_id INT NOT NULL,
      flight_number VARCHAR(20),
      airline VARCHAR(100),
      \`from\` VARCHAR(100),
      \`to\` VARCHAR(100),
      departure TIME,
      arrival TIME,
      duration VARCHAR(20),
      date DATE,
      seat VARCHAR(10),
      class VARCHAR(50),
      status ENUM('Pending','Confirmed','Cancelled') DEFAULT 'Pending',
      price DECIMAL(10,2),
      original_price DECIMAL(10,2),
      luggage_charges DECIMAL(10,2) DEFAULT 0,
      passenger_full_name VARCHAR(100),
      passenger_age INT,
      passenger_gender VARCHAR(20),
      passenger_cnic VARCHAR(20),
      passenger_passport VARCHAR(50),
      passenger_nationality VARCHAR(100),
      passenger_contact VARCHAR(20),
      meal_preference VARCHAR(100),
      special_meal VARCHAR(200),
      beverage_preference VARCHAR(100),
      carry_on INT DEFAULT 1,
      checked_bags INT DEFAULT 0,
      excess_luggage BOOLEAN DEFAULT FALSE,
      departure_airport VARCHAR(200),
      arrival_airport VARCHAR(200),
      departure_terminal VARCHAR(50),
      arrival_terminal VARCHAR(50),
      departure_gate VARCHAR(50),
      arrival_gate VARCHAR(50),
      check_in_counter VARCHAR(100),
      check_in_time VARCHAR(100),
      baggage_allowance VARCHAR(50),
      payment_method VARCHAR(50),
      payment_date TIMESTAMP NULL,
      refund_amount DECIMAL(10,2) DEFAULT 0,
      cancelled_at TIMESTAMP NULL,
      cancellation_reason TEXT,
      booked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (flight_id) REFERENCES flights(id)
    )
  `);

  // ── Payments Table ──
  await db.execute(`
    CREATE TABLE IF NOT EXISTS payments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      booking_id INT NOT NULL,
      user_id INT NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      method VARCHAR(50),
      status VARCHAR(50) DEFAULT 'Completed',
      type ENUM('PAYMENT','REFUND') DEFAULT 'PAYMENT',
      transaction_id VARCHAR(100),
      paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (booking_id) REFERENCES bookings(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  console.log('✅ All tables created');

  // ─── Seed Default Data ──────────────────────────────────────────────────────
  await seedData(db);
};

const seedData = async (db) => {
  const bcrypt = require('bcryptjs');

  // Seed Admin
  const [admins] = await db.execute(`SELECT id FROM users WHERE email = 'admin@flynova.com'`);
  if (admins.length === 0) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await db.execute(
      `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')`,
      ['Admin', 'admin@flynova.com', hashedPassword]
    );
    console.log('✅ Admin user seeded: admin@flynova.com / admin123');
  }

  // Seed Sample Users
  const [users] = await db.execute(`SELECT id FROM users WHERE email = 'ali@gmail.com'`);
  if (users.length === 0) {
    const p1 = await bcrypt.hash('ali123', 10);
    const p2 = await bcrypt.hash('sara123', 10);
    await db.execute(
      `INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, 'user'), (?, ?, ?, ?, 'user')`,
      ['Ali Raza', 'ali@gmail.com', p1, '03001234567', 'Sara Ahmed', 'sara@gmail.com', p2, '03211234567']
    );
    console.log('✅ Sample users seeded');
  }

  // Seed Flights
  const [flights] = await db.execute(`SELECT id FROM flights LIMIT 1`);
  if (flights.length === 0) {
    const today = new Date();
    const d = (days) => {
      const dt = new Date(today);
      dt.setDate(today.getDate() + days);
      return dt.toISOString().split('T')[0];
    };

    const flightData = [
      ['PK-301', 'PIA', 'Karachi', 'Islamabad', '08:00', '10:00', '2h', 25000, 100, 'Economy', d(3),
        'Jinnah International Airport', 'Islamabad International Airport', 'Terminal 1', 'Terminal 2',
        'Gate A12', 'Gate B5', 'Counter 1-5', '20kg', '2 hours before departure'],
      ['EK-601', 'Emirates', 'Lahore', 'Dubai', '10:00', '13:30', '3.5h', 45000, 80, 'Business', d(5),
        'Allama Iqbal Airport', 'Dubai International Airport', 'Terminal 2', 'Terminal 3',
        'Gate C8', 'Gate D12', 'Counter 10-15', '30kg', '3 hours before departure'],
      ['QR-618', 'Qatar Airways', 'Islamabad', 'London', '06:00', '14:00', '8h', 120000, 60, 'First Class', d(7),
        'Islamabad International Airport', 'Heathrow Airport', 'Terminal 1', 'Terminal 5',
        'Gate E3', 'Gate F1', 'Counter 20-25', '40kg', '3 hours before departure'],
      ['PK-302', 'PIA', 'Karachi', 'Lahore', '14:00', '16:00', '2h', 18000, 120, 'Economy', d(2),
        'Jinnah International Airport', 'Allama Iqbal Airport', 'Terminal 1', 'Terminal 1',
        'Gate B3', 'Gate B4', 'Counter 1-3', '15kg', '2 hours before departure'],
      ['FN-777', 'Fly Nova', 'Islamabad', 'Dubai', '22:00', '01:30', '3.5h', 55000, 90, 'Business', d(10),
        'Islamabad International Airport', 'Dubai International Airport', 'Terminal 2', 'Terminal 3',
        'Gate D1', 'Gate D2', 'Counter 8-12', '30kg', '2.5 hours before departure'],
    ];

    for (const f of flightData) {
      await db.execute(`
        INSERT INTO flights 
          (flight_number, airline, \`from\`, \`to\`, departure, arrival, duration, price, seats, class, date,
           departure_airport, arrival_airport, departure_terminal, arrival_terminal,
           departure_gate, arrival_gate, check_in_counter, baggage_allowance, check_in_time)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      `, f);
    }
    console.log('✅ Sample flights seeded');
  }
};

module.exports = { getPool, initDatabase };