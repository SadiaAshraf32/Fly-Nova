import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { processPayment as processPaymentAPI } from '../utils/api';
const Payment = () => {
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const pendingBooking = JSON.parse(localStorage.getItem('fn_pending_booking') || 'null');
    if (!pendingBooking) {
      navigate('/search');
      return;
    }
    setBooking(pendingBooking);
  }, [navigate]);

  const processPayment = async () => {
  setProcessing(true);
  try {
    await processPaymentAPI(booking.id, paymentMethod);
    localStorage.removeItem('fn_pending_booking');
    navigate('/my-bookings?payment=success');
  } catch (err) {
    alert('Payment failed: ' + err.message);
  } finally {
    setProcessing(false);
  }
};

  if (!booking) {
    return <div className="section" style={{ textAlign: 'center' }}>Loading...</div>;
  }

  return (
    <div className="page-wrapper" style={{ padding: '2rem' }}>
      <div className="sec-label" style={{ marginBottom: '0.5rem' }}>✦ Step 3 of 3</div>
      <h2 className="sec-title">Complete Payment</h2>

      <div className="payment-wrapper">
        <div className="payment-box">
          <h2>Payment Details</h2>

          {/* Order Summary */}
          <div className="booking-summary" style={{ marginBottom: '2rem' }}>
            <h3>Order Summary</h3>
            <div className="summary-row">
              <span>Booking ID</span>
              <span>{booking.ticketNumber}</span>
            </div>
            <div className="summary-row">
              <span>Flight</span>
              <span>{booking.flightNumber}</span>
            </div>
            <div className="summary-row">
              <span>Route</span>
              <span>{booking.from} → {booking.to}</span>
            </div>
            <div className="summary-row">
              <span>Date</span>
              <span>{booking.date}</span>
            </div>
            <div className="summary-row">
              <span>Seat</span>
              <span><strong>{booking.seat}</strong></span>
            </div>
            <div className="summary-row">
              <span>Passenger</span>
              <span>{booking.userName}</span>
            </div>
            <div className="summary-row" style={{ borderTop: '2px solid var(--border)', marginTop: '10px', paddingTop: '10px' }}>
              <span><strong>Total Amount</strong></span>
              <span><strong style={{ fontSize: '1.2rem', color: 'var(--gold)' }}>Rs.{booking.price.toLocaleString()}</strong></span>
            </div>
          </div>

          {/* Payment Methods */}
          <p style={{ fontSize: '0.78rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '1rem' }}>
            Select Payment Method
          </p>
          
          <div className="payment-methods">
            <button
              className={`method-btn ${paymentMethod === 'cash' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('cash')}
            >
              💵 Cash
            </button>
            <button
              className={`method-btn ${paymentMethod === 'card' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('card')}
            >
              💳 Card
            </button>
            <button
              className={`method-btn ${paymentMethod === 'online' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('online')}
            >
              📱 Online Banking
            </button>
          </div>

          {/* Card Details (only show for card payment) */}
          {paymentMethod === 'card' && (
            <div className="card-fields" style={{ marginTop: '1.5rem' }}>
              <div className="form-group">
                <label>Card Number</label>
                <input type="text" placeholder="1234 5678 9012 3456" />
              </div>
              <div className="card-row">
                <div className="form-group">
                  <label>Expiry Date</label>
                  <input type="text" placeholder="MM/YY" />
                </div>
                <div className="form-group">
                  <label>CVV</label>
                  <input type="password" placeholder="123" />
                </div>
              </div>
              <div className="form-group">
                <label>Cardholder Name</label>
                <input type="text" placeholder="Name on card" />
              </div>
            </div>
          )}

          <button 
            className="btn-navy" 
            onClick={processPayment}
            disabled={processing}
            style={{ marginTop: '2rem', opacity: processing ? 0.7 : 1 }}
          >
            {processing ? 'Processing...' : `Pay Rs.${booking.price.toLocaleString()}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Payment;