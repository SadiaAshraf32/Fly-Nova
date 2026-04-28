
const BASE_URL = 'http://localhost:5000/api';

// ─── Token Helpers ────────────────────────────────────────────────────────────
export const getToken = () => localStorage.getItem('fn_token');
export const setToken = (token) => localStorage.setItem('fn_token', token);
export const removeToken = () => localStorage.removeItem('fn_token');

export const getSession = () => {
  const user = localStorage.getItem('fn_session');
  return user ? JSON.parse(user) : null;
};
export const setSession = (user) => localStorage.setItem('fn_session', JSON.stringify(user));
export const clearSession = () => {
  localStorage.removeItem('fn_session');
  localStorage.removeItem('fn_token');
};

// ─── Core Fetch Helper ────────────────────────────────────────────────────────
const apiFetch = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }
  return data;
};

// ─── AUTH ─────────────────────────────────────────────────────────────────────
export const loginUser = async (email, password) => {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setToken(data.token);
  setSession(data.user);
  return data.user;
};

export const signupUser = async (name, email, password, phone) => {
  const data = await apiFetch('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, phone }),
  });
  setToken(data.token);
  setSession(data.user);
  return data.user;
};

// ─── FLIGHTS ──────────────────────────────────────────────────────────────────
export const getFlights = (from = '', to = '') => {
  const params = new URLSearchParams();
  if (from) params.append('from', from);
  if (to)   params.append('to', to);
  return apiFetch(`/flights?${params.toString()}`);
};

export const getFlightById = (id) => apiFetch(`/flights/${id}`);

export const addFlight = (flightData) =>
  apiFetch('/flights', { method: 'POST', body: JSON.stringify(flightData) });

export const updateFlight = (id, flightData) =>
  apiFetch(`/flights/${id}`, { method: 'PUT', body: JSON.stringify(flightData) });

export const deleteFlight = (id) =>
  apiFetch(`/flights/${id}`, { method: 'DELETE' });

// ─── BOOKINGS ─────────────────────────────────────────────────────────────────
export const getMyBookings = () => apiFetch('/bookings/my');

export const getAllBookings = () => apiFetch('/bookings');

export const createBooking = (bookingData) =>
  apiFetch('/bookings', { method: 'POST', body: JSON.stringify(bookingData) });

export const confirmBooking = (bookingId, paymentMethod) =>
  apiFetch(`/bookings/${bookingId}/confirm`, {
    method: 'PATCH',
    body: JSON.stringify({ paymentMethod }),
  });

export const cancelBooking = (bookingId) =>
  apiFetch(`/bookings/${bookingId}/cancel`, { method: 'PATCH' });

export const getBookedSeats = (flightId) =>
  apiFetch(`/bookings/flight/${flightId}/seats`);

// ─── PAYMENTS ─────────────────────────────────────────────────────────────────
export const processPayment = (bookingId, paymentMethod) =>
  apiFetch('/payments', {
    method: 'POST',
    body: JSON.stringify({ bookingId, paymentMethod }),
  });

export const getAllPayments = () => apiFetch('/payments');

export const getPaymentStats = () => apiFetch('/payments/stats');

// ─── USERS ────────────────────────────────────────────────────────────────────
export const getAllUsers = () => apiFetch('/users');

export const deleteUser = (id) =>
  apiFetch(`/users/${id}`, { method: 'DELETE' });

// ─── initStorage (For backend compatibility) ────────
export const initStorage = () => {
 
  console.log('✅ Fly Nova API connected');
};