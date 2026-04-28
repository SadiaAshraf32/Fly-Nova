import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllUsers, getFlights, getAllBookings, addFlight, updateFlight, deleteFlight, deleteUser, getPaymentStats, getSession } from '../utils/api';

const Admin = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('flights');
  const [flights, setFlights] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalUsers: 0, totalBookings: 0, totalRevenue: 0, confirmedBookings: 0, cancelledBookings: 0, refundAmount: 0 });
  const [showFlightModal, setShowFlightModal] = useState(false);
  const [editingFlight, setEditingFlight] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    flightNumber: '', airline: '', from: '', to: '',
    departure: '', arrival: '', duration: '', price: '',
    seats: '', class: 'Economy', date: '',
    departureAirport: '', arrivalAirport: '',
    departureTerminal: '', arrivalTerminal: '',
    departureGate: '', arrivalGate: '',
    checkInCounter: '', baggageAllowance: '20kg',
    checkInTime: '2 hours before departure'
  };

  const [flightForm, setFlightForm] = useState(emptyForm);

  useEffect(() => {
    const session = getSession();
    if (!session || session.role !== 'admin') { navigate('/'); return; }
    loadData();
  }, [navigate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [allFlights, allUsers, allBookings, statsData] = await Promise.all([
        getFlights(), getAllUsers(), getAllBookings(), getPaymentStats()
      ]);
      setFlights(allFlights);
      setUsers(allUsers);
      setBookings(allBookings);
      setStats({
        totalUsers: statsData.total_users || 0,
        totalBookings: statsData.total_bookings || 0,
        totalRevenue: statsData.total_revenue || 0,
        confirmedBookings: statsData.confirmed_bookings || 0,
        cancelledBookings: statsData.cancelled_bookings || 0,
        refundAmount: statsData.total_refunds || 0,
      });
    } catch (err) {
      console.error('Load data error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFlight = () => {
    setEditingFlight(null);
    setFlightForm(emptyForm);
    setShowFlightModal(true);
  };

  const handleEditFlight = (flight) => {
    setEditingFlight(flight);
    setFlightForm({ ...emptyForm, ...flight });
    setShowFlightModal(true);
  };

  const handleSaveFlight = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingFlight) await updateFlight(editingFlight.id, flightForm);
      else await addFlight(flightForm);
      setShowFlightModal(false);
      loadData();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFlight = async (id) => {
    if (!window.confirm('Delete this flight?')) return;
    try { await deleteFlight(id); loadData(); }
    catch (err) { alert('Error: ' + err.message); }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try { await deleteUser(id); loadData(); }
    catch (err) { alert('Error: ' + err.message); }
  };

  const F = (key) => (e) => setFlightForm({ ...flightForm, [key]: e.target.value });

  const statsCards = [
    { label: 'Total Users', value: stats.totalUsers, sub: 'Registered', color: '#3b82f6', icon: '👤' },
    { label: 'Total Bookings', value: stats.totalBookings, sub: 'All time', color: '#8b5cf6', icon: '🎫' },
    { label: 'Total Revenue', value: `Rs.${Number(stats.totalRevenue).toLocaleString()}`, sub: 'After Refunds', color: '#c9a84c', icon: '💰' },
    { label: 'Confirmed', value: stats.confirmedBookings, sub: 'Active bookings', color: '#00a86b', icon: '✅' },
    { label: 'Cancelled', value: stats.cancelledBookings, sub: `Refunded: Rs.${Number(stats.refundAmount).toLocaleString()}`, color: '#c0392b', icon: '❌' },
  ];

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <div className="sec-label" style={{ textAlign: 'left' }}>✦ Admin Panel</div>
          <h2 className="sec-title" style={{ textAlign: 'left', marginBottom: 0 }}>Dashboard</h2>
        </div>
      </div>

      {loading ? (
        <div className="admin-loading">
          <div className="spinner-ring"></div>
          <p>Loading dashboard...</p>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="admin-stats-row">
            {statsCards.map((s, i) => (
              <div className="asc" key={i} style={{ borderTop: `3px solid ${s.color}` }}>
                <div className="asc-icon">{s.icon}</div>
                <div className="asc-label">{s.label}</div>
                <div className="asc-value">{s.value}</div>
                <div className="asc-sub">{s.sub}</div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="admin-tabs">
            <button className={`admin-tab ${activeTab === 'flights' ? 'active' : ''}`} onClick={() => setActiveTab('flights')}>✈ Flights ({flights.length})</button>
            <button className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>👤 Users ({users.length})</button>
            <button className={`admin-tab ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>📋 Bookings ({bookings.length})</button>
          </div>

          {/* Flights */}
          {activeTab === 'flights' && (
            <div className="admin-panel active">
              <div className="adm-panel-bar">
                <h3>All Flights</h3>
                <button className="adm-add-btn" onClick={handleAddFlight}>+ Add New Flight</button>
              </div>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead><tr><th>ID</th><th>Flight No</th><th>Airline</th><th>From</th><th>To</th><th>Date</th><th>Price</th><th>Seats</th><th>Class</th><th>Actions</th></tr></thead>
                  <tbody>
                    {flights.map(f => (
                      <tr key={f.id}>
                        <td><span className="adm-id">#{f.id}</span></td>
                        <td><strong>{f.flightNumber}</strong></td>
                        <td>{f.airline}</td>
                        <td>{f.from}</td>
                        <td>{f.to}</td>
                        <td>{f.date}</td>
                        <td><strong>Rs.{Number(f.price).toLocaleString()}</strong></td>
                       <td>
  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
    <span className={f.seats < 20 ? 'adm-seats-low' : 'adm-seats-ok'} style={{ fontWeight: 700, fontSize: '1rem' }}>
      {f.seats}
    </span>
    <span style={{ fontSize: '0.68rem', color: 'var(--muted)', letterSpacing: '1px', textTransform: 'uppercase' }}>
      available
    </span>
    <div style={{ width: '60px', height: '4px', background: '#e5ddc8', borderRadius: '2px' }}>
      <div style={{ 
        width: `${Math.min((f.seats / 120) * 100, 100)}%`, 
        height: '4px', 
        background: f.seats < 20 ? 'var(--red)' : f.seats < 50 ? 'var(--gold)' : 'var(--green)',
        borderRadius: '2px',
        transition: 'width 0.3s'
      }}></div>
    </div>
  </div>
</td>
                        <td><span className="adm-class-tag">{f.class}</span></td>
                        <td>
                          <button className="adm-tbl-btn adm-edit" onClick={() => handleEditFlight(f)}>Edit</button>
                          <button className="adm-tbl-btn adm-del" onClick={() => handleDeleteFlight(f.id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Users */}
          {activeTab === 'users' && (
            <div className="admin-panel active">
              <div className="adm-panel-bar"><h3>All Users</h3></div>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id}>
                        <td><span className="adm-id">#{u.id}</span></td>
                        <td><strong>{u.name}</strong></td>
                        <td>{u.email}</td>
                        <td>{u.phone || '—'}</td>
                        <td><span className="badge badge-active">Active</span></td>
                        <td><button className="adm-tbl-btn adm-del" onClick={() => handleDeleteUser(u.id)}>Delete</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Bookings */}
          {activeTab === 'bookings' && (
            <div className="admin-panel active">
              <div className="adm-panel-bar"><h3>All Bookings</h3></div>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead><tr><th>Ticket</th><th>Passenger</th><th>Flight</th><th>Route</th><th>Seat</th><th>Meal</th><th>CNIC</th><th>Amount</th><th>Status</th><th>Refund</th></tr></thead>
                  <tbody>
                    {bookings.map(b => (
                      <tr key={b.id} className={b.status === 'Cancelled' ? 'adm-row-cancelled' : ''}>
                        <td><small className="adm-ticket">{b.ticketNumber}</small></td>
                        <td><strong>{b.passengerFullName || b.userName}</strong><br /><small style={{ color: 'var(--muted)' }}>{b.passengerNationality || '—'}</small></td>
                        <td>{b.flightNumber}</td>
                        <td>{b.from} → {b.to}</td>
                        <td><strong>{b.seat}</strong></td>
                        <td><span className="adm-meal-tag">{b.mealPreference || 'Regular'}</span></td>
                        <td>{b.passengerCNIC || '—'}</td>
                        <td><strong>Rs.{Number(b.price).toLocaleString()}</strong></td>
                        <td>
                          <span className={`adm-status-pill ${b.status === 'Confirmed' ? 'pill-green' : b.status === 'Cancelled' ? 'pill-red' : 'pill-yellow'}`}>
                            {b.status}
                          </span>
                        </td>
                        <td>{b.refundAmount > 0 ? <span style={{ color: 'var(--red)', fontWeight: 600 }}>-Rs.{Number(b.refundAmount).toLocaleString()}</span> : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal */}
      {showFlightModal && (
        <div className="adm-overlay" onClick={() => setShowFlightModal(false)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal-head">
              <h3>{editingFlight ? '✏️ Edit Flight' : '✈ Add New Flight'}</h3>
              <button className="adm-close" onClick={() => setShowFlightModal(false)}>✕</button>
            </div>
            <div className="adm-modal-body">
              <form onSubmit={handleSaveFlight}>
                <div className="adm-section-label">Flight Information</div>
                <div className="adm-grid">
                  <div className="form-group"><label>Flight Number *</label><input type="text" value={flightForm.flightNumber} onChange={F('flightNumber')} required /></div>
                  <div className="form-group"><label>Airline *</label><input type="text" value={flightForm.airline} onChange={F('airline')} required /></div>
                  <div className="form-group"><label>From City *</label><input type="text" value={flightForm.from} onChange={F('from')} required /></div>
                  <div className="form-group"><label>To City *</label><input type="text" value={flightForm.to} onChange={F('to')} required /></div>
                  <div className="form-group"><label>Departure Time *</label><input type="time" value={flightForm.departure} onChange={F('departure')} required /></div>
                  <div className="form-group"><label>Arrival Time *</label><input type="time" value={flightForm.arrival} onChange={F('arrival')} required /></div>
                  <div className="form-group"><label>Duration *</label><input type="text" placeholder="e.g., 2h 30m" value={flightForm.duration} onChange={F('duration')} required /></div>
                  <div className="form-group"><label>Price (Rs.) *</label><input type="number" value={flightForm.price} onChange={F('price')} required /></div>
                  <div className="form-group"><label>Total Seats *</label><input type="number" value={flightForm.seats} onChange={F('seats')} required /></div>
                  <div className="form-group"><label>Class *</label>
                    <select value={flightForm.class} onChange={F('class')}>
                      <option>Economy</option><option>Business</option><option>First Class</option>
                    </select>
                  </div>
                  <div className="form-group adm-full"><label>Flight Date *</label><input type="date" value={flightForm.date} onChange={F('date')} required /></div>
                </div>

                <div className="adm-section-label" style={{ marginTop: '1.5rem' }}>Airport Details</div>
                <div className="adm-grid">
                  <div className="form-group"><label>Departure Airport</label><input type="text" placeholder="e.g., Jinnah International Airport" value={flightForm.departureAirport} onChange={F('departureAirport')} /></div>
                  <div className="form-group"><label>Arrival Airport</label><input type="text" placeholder="e.g., Dubai International Airport" value={flightForm.arrivalAirport} onChange={F('arrivalAirport')} /></div>
                  <div className="form-group"><label>Departure Terminal</label><input type="text" placeholder="e.g., Terminal 1" value={flightForm.departureTerminal} onChange={F('departureTerminal')} /></div>
                  <div className="form-group"><label>Arrival Terminal</label><input type="text" placeholder="e.g., Terminal 2" value={flightForm.arrivalTerminal} onChange={F('arrivalTerminal')} /></div>
                  <div className="form-group"><label>Departure Gate</label><input type="text" placeholder="e.g., Gate A12" value={flightForm.departureGate} onChange={F('departureGate')} /></div>
                  <div className="form-group"><label>Arrival Gate</label><input type="text" placeholder="e.g., Gate B5" value={flightForm.arrivalGate} onChange={F('arrivalGate')} /></div>
                  <div className="form-group"><label>Check-in Counter</label><input type="text" placeholder="e.g., Counter 1-5" value={flightForm.checkInCounter} onChange={F('checkInCounter')} /></div>
                  <div className="form-group"><label>Baggage Allowance</label>
                    <select value={flightForm.baggageAllowance} onChange={F('baggageAllowance')}>
                      <option>15kg</option><option>20kg</option><option>25kg</option><option>30kg</option><option>35kg</option><option>40kg</option>
                    </select>
                  </div>
                  <div className="form-group adm-full"><label>Check-in Time</label><input type="text" placeholder="e.g., 2 hours before departure" value={flightForm.checkInTime} onChange={F('checkInTime')} /></div>
                </div>

                <div className="adm-modal-foot">
                  <button type="button" className="adm-btn-cancel" onClick={() => setShowFlightModal(false)}>Cancel</button>
                  <button type="submit" className="adm-btn-save" disabled={saving}>
                    {saving ? 'Saving...' : editingFlight ? 'Update Flight' : 'Add Flight'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
