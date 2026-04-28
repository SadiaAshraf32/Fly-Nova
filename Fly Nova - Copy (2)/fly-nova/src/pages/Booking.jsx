import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFlightById, getBookedSeats, createBooking, getSession } from '../utils/api';
const Booking = () => {
  const navigate = useNavigate();
  const [flight, setFlight] = useState(null);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [step, setStep] = useState(1);
  const [passengerDetails, setPassengerDetails] = useState({
    fullName: '',
    age: '',
    gender: '',
    cnic: '',
    passportNo: '',
    nationality: 'Pakistani',
    contactNo: '',
    email: '',
    mealPreference: 'Regular',
    specialMeal: '',
    beveragePreference: 'Water',
    carryOn: 1,
    checkedBags: 0,
    excessLuggage: false
  });

  useEffect(() => {
  const load = async () => {
    const session = getSession();
    if (!session) { navigate('/auth'); return; }

    const flightId = parseInt(localStorage.getItem('fn_selected_flight'));
    if (!flightId) { navigate('/search'); return; }

    const foundFlight = await getFlightById(flightId);
    if (!foundFlight) { navigate('/search'); return; }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const flightDate = new Date(foundFlight.date);
    if (flightDate < today) {
      alert('This flight has already departed. Please select another flight.');
      navigate('/search');
      return;
    }

    setFlight(foundFlight);
    setPassengerDetails(prev => ({ ...prev, email: session.email || '' }));

    const booked = await getBookedSeats(flightId);
    setBookedSeats(booked);
  };
  load();
}, [navigate]);
  const generateSeatMap = () => {
    if (!flight) return [];
    
    const totalRows = Math.min(Math.ceil(flight.seats / 6), 15);
    const seats = [];
    
    for (let row = 1; row <= totalRows; row++) {
      const rowSeats = [];
      for (let col of ['A', 'B', 'C']) {
        const seatId = `${row}${col}`;
        rowSeats.push({
          id: seatId,
          booked: bookedSeats.includes(seatId),
          selected: selectedSeat === seatId
        });
      }
      rowSeats.push({ isAisle: true });
      for (let col of ['D', 'E', 'F']) {
        const seatId = `${row}${col}`;
        rowSeats.push({
          id: seatId,
          booked: bookedSeats.includes(seatId),
          selected: selectedSeat === seatId
        });
      }
      seats.push(rowSeats);
    }
    return seats;
  };

  const handleSeatClick = (seat) => {
    if (seat.booked || seat.isAisle) return;
    setSelectedSeat(seat.id);
  };

  const handlePassengerChange = (e) => {
    setPassengerDetails({
      ...passengerDetails,
      [e.target.name]: e.target.value
    });
  };

  const calculateLuggageCharges = () => {
    let extra = 0;
    if (passengerDetails.carryOn > 1) {
      extra += (passengerDetails.carryOn - 1) * 2000;
    }
    if (passengerDetails.checkedBags > 1) {
      extra += (passengerDetails.checkedBags - 1) * 3000;
    }
    if (passengerDetails.excessLuggage === true || passengerDetails.excessLuggage === 'true') {
      extra += 5000;
    }
    return extra;
  };

  const calculateTotalPrice = () => {
    return flight.price + calculateLuggageCharges();
  };

  const validatePassengerDetails = () => {
    const { fullName, age, cnic, passportNo, contactNo } = passengerDetails;
    
    if (!fullName.trim()) {
      alert('Please enter full name');
      return false;
    }
    if (!age || age < 1 || age > 120) {
      alert('Please enter valid age (1-120)');
      return false;
    }
    if (!cnic || !/^\d{13}$/.test(cnic)) {
      alert('Please enter valid 13-digit CNIC number');
      return false;
    }
    if (!passportNo.trim()) {
      alert('Please enter passport number');
      return false;
    }
    if (!contactNo || !/^\d{11}$/.test(contactNo)) {
      alert('Please enter valid 11-digit contact number');
      return false;
    }
    return true;
  };
  const handleProceedToPayment = async () => {
  if (!selectedSeat) { alert('Please select a seat first'); return; }
  if (!validatePassengerDetails()) return;

  try {
    const booking = await createBooking({
      flightId: flight.id,
      seat: selectedSeat,
      passengerFullName: passengerDetails.fullName,
      passengerAge: passengerDetails.age,
      passengerGender: passengerDetails.gender,
      passengerCNIC: passengerDetails.cnic,
      passengerPassport: passengerDetails.passportNo,
      passengerNationality: passengerDetails.nationality,
      passengerContact: passengerDetails.contactNo,
      mealPreference: passengerDetails.mealPreference,
      specialMeal: passengerDetails.specialMeal,
      beveragePreference: passengerDetails.beveragePreference,
      carryOn: passengerDetails.carryOn,
      checkedBags: passengerDetails.checkedBags,
      excessLuggage: passengerDetails.excessLuggage,
      luggageCharges: calculateLuggageCharges(),
      totalPrice: calculateTotalPrice(),
    });
    localStorage.setItem('fn_pending_booking', JSON.stringify(booking));
    navigate('/payment');
  } catch (err) {
    alert('Booking failed: ' + err.message);
  }
};
  

  const seatMap = generateSeatMap();

  if (!flight) {
    return <div className="section" style={{ textAlign: 'center' }}>Loading flight details...</div>;
  }

  return (
    <div className="page-wrapper" style={{ padding: '2rem' }}>
      <div className="sec-label" style={{ marginBottom: '0.5rem' }}>✦ Step {step} of 3</div>
      <h2 className="sec-title">{step === 1 ? 'Select Your Seat' : 'Passenger Details'}</h2>

      {/* Flight Info Card */}
      <div style={{ maxWidth: '900px', margin: '1.5rem auto' }}>
        <div className="flight-card" style={{ marginBottom: 0 }}>
          <div className="route">
            <div>
              <div className="city-code">{flight.from.slice(0, 3).toUpperCase()}</div>
              <div className="city-name">{flight.from}</div>
              <div className="city-time">{flight.departure}</div>
            </div>
            <div className="route-mid">
              <div className="dur">{flight.duration}</div>
              <hr />
              <div className="plane-icon">✈</div>
              <hr />
              <div className="dur">{flight.date}</div>
            </div>
            <div>
              <div className="city-code">{flight.to.slice(0, 3).toUpperCase()}</div>
              <div className="city-name">{flight.to}</div>
              <div className="city-time">{flight.arrival}</div>
            </div>
          </div>
          <div className="flight-meta">
            <div className="airline-name">{flight.airline}</div>
            <div className="flight-num">{flight.flightNumber}</div>
            <div className="seat-class">{flight.class}</div>
          </div>
          <div className="flight-price">
            <div className="price-amount">Rs.{flight.price.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {step === 1 ? (
        /* Seat Selection Step */
        <div className="seat-map-wrapper">
          <div className="seat-legend">
            <div className="legend-item"><div className="legend-box lb-available"></div> Available</div>
            <div className="legend-item"><div className="legend-box lb-booked"></div> Booked</div>
            <div className="legend-item"><div className="legend-box lb-selected"></div> Selected</div>
          </div>

          <div className="cabin-title">✧ {flight.class} Class — Select Your Seat</div>
          
          <div className="seat-map">
            {seatMap.map((row, rowIndex) => (
              <div key={rowIndex} className="seat-row">
                <span className="row-num">{rowIndex + 1}</span>
                {row.map((seat, seatIndex) => {
                  if (seat.isAisle) {
                    return <div key={seatIndex} className="seat-aisle"></div>;
                  }
                  return (
                    <div
                      key={seatIndex}
                      className={`seat ${seat.booked ? 'booked' : ''} ${seat.selected ? 'selected' : ''}`}
                      onClick={() => handleSeatClick(seat)}
                    >
                      {seat.id}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="booking-summary">
            <h3>Booking Summary</h3>
            <div className="summary-row">
              <span>Flight</span>
              <span>{flight.flightNumber}: {flight.from} → {flight.to}</span>
            </div>
            <div className="summary-row">
              <span>Selected Seat</span>
              <span style={{ fontWeight: 'bold', color: 'var(--gold)' }}>{selectedSeat || '—'}</span>
            </div>
            <div className="summary-row">
              <span>Base Fare</span>
              <span>Rs.{flight.price.toLocaleString()}</span>
            </div>
            <div className="summary-row">
              <span>Total Amount</span>
              <span style={{ fontWeight: 'bold' }}>Rs.{flight.price.toLocaleString()}</span>
            </div>
            <br />
            <button
              className="btn-navy"
              onClick={() => setStep(2)}
              disabled={!selectedSeat}
              style={{ opacity: !selectedSeat ? 0.5 : 1 }}
            >
              {selectedSeat ? 'Continue to Passenger Details' : 'Select a Seat First'}
            </button>
          </div>
        </div>
      ) : (
        /* Passenger Details Step */
        <div className="passenger-form-wrapper">
          <div className="passenger-form-container">
            <h3>Passenger Information</h3>
            <p className="form-subtitle">Please enter accurate details as per your passport/CNIC</p>
            
            {/* Personal Information */}
            <div className="form-section">
              <h4>📋 Personal Information</h4>
              <div className="passenger-form-grid">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input type="text" name="fullName" placeholder="As per passport/CNIC" value={passengerDetails.fullName} onChange={handlePassengerChange} required />
                </div>
                <div className="form-group">
                  <label>Age *</label>
                  <input type="number" name="age" placeholder="1-120" min="1" max="120" value={passengerDetails.age} onChange={handlePassengerChange} required />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select name="gender" value={passengerDetails.gender} onChange={handlePassengerChange}>
                    <option value="">Select</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>CNIC Number *</label>
                  <input type="text" name="cnic" placeholder="13 digits" maxLength="13" value={passengerDetails.cnic} onChange={handlePassengerChange} required />
                </div>
                <div className="form-group">
                  <label>Passport Number *</label>
                  <input type="text" name="passportNo" placeholder="Passport number" value={passengerDetails.passportNo} onChange={handlePassengerChange} required />
                </div>
                <div className="form-group">
                  <label>Nationality *</label>
                  <select name="nationality" value={passengerDetails.nationality} onChange={handlePassengerChange}>
                    <option>Pakistani</option><option>Indian</option><option>Bangladeshi</option>
                    <option>Chinese</option><option>Turkish</option><option>UAE</option>
                    <option>British</option><option>American</option><option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Contact Number *</label>
                  <input type="tel" name="contactNo" placeholder="11 digits" maxLength="11" value={passengerDetails.contactNo} onChange={handlePassengerChange} required />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input type="email" name="email" placeholder="your@email.com" value={passengerDetails.email} onChange={handlePassengerChange} />
                </div>
              </div>
            </div>

            {/* Food Preferences */}
            <div className="form-section">
              <h4>🍽️ Meal Preference</h4>
              <div className="passenger-form-grid">
                <div className="form-group">
                  <label>Meal Type</label>
                  <select name="mealPreference" value={passengerDetails.mealPreference} onChange={handlePassengerChange}>
                    <option>Regular</option><option>Vegetarian</option><option>Vegan</option>
                    <option>Halal</option><option>Kosher</option><option>Gluten-Free</option>
                    <option>Diabetic</option><option>Low Salt</option>
                    <option>Fruit Platter</option><option>Kids Meal</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Special Request</label>
                  <input type="text" name="specialMeal" placeholder="Any special requests (allergies, etc.)" value={passengerDetails.specialMeal} onChange={handlePassengerChange} />
                </div>
                <div className="form-group">
                  <label>Beverage</label>
                  <select name="beveragePreference" value={passengerDetails.beveragePreference} onChange={handlePassengerChange}>
                    <option>Water</option><option>Juice</option><option>Soft Drink</option>
                    <option>Tea</option><option>Coffee</option><option>None</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Luggage */}
            <div className="form-section">
              <h4>🧳 Luggage (Extra charges apply)</h4>
              <div className="passenger-form-grid">
                <div className="form-group">
                  <label>Carry-On (7kg) - Free: 1 bag</label>
                  <select name="carryOn" value={passengerDetails.carryOn} onChange={handlePassengerChange}>
                    <option value={0}>0 bags</option>
                    <option value={1}>1 bag (Free)</option>
                    <option value={2}>2 bags (+Rs.2000)</option>
                    <option value={3}>3 bags (+Rs.5000)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Checked Bags (23kg) - Free: 1 bag</label>
                  <select name="checkedBags" value={passengerDetails.checkedBags} onChange={handlePassengerChange}>
                    <option value={0}>0 bags</option>
                    <option value={1}>1 bag (Free)</option>
                    <option value={2}>2 bags (+Rs.3000)</option>
                    <option value={3}>3 bags (+Rs.7000)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Excess Luggage (over 23kg)</label>
                  <select name="excessLuggage" value={passengerDetails.excessLuggage} onChange={handlePassengerChange}>
                    <option value={false}>No</option>
                    <option value={true}>Yes (+Rs.5000)</option>
                  </select>
                </div>
              </div>
              <div style={{ marginTop: '1rem', padding: '0.8rem', background: 'var(--light)', borderRadius: '8px' }}>
                <strong>Extra Luggage Charges: Rs.{calculateLuggageCharges().toLocaleString()}</strong>
              </div>
            </div>

            {/* Price Summary */}
            <div className="form-section">
              <h4>💰 Price Summary</h4>
              <div style={{ padding: '0.8rem', background: 'var(--light)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>Base Fare:</span>
                  <span>Rs.{flight.price.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>Luggage Charges:</span>
                  <span>Rs.{calculateLuggageCharges().toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', borderTop: '1px solid var(--border)', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                  <span>Total Amount:</span>
                  <span style={{ color: 'var(--gold)' }}>Rs.{calculateTotalPrice().toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="form-buttons">
              <button className="btn-cancel" onClick={() => setStep(1)}>← Back to Seat</button>
              <button className="btn-navy" onClick={handleProceedToPayment}>Proceed to Payment →</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Booking;