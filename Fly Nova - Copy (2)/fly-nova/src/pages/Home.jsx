import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const slides = [
    'https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96?w=1920&q=95',
    'https://images.unsplash.com/photo-1483450388369-9ed95738483c?w=1920&q=95',
    'https://images.unsplash.com/photo-1580674285054-bed31e145f59?w=1920&q=95',
    'https://images.unsplash.com/photo-1464037866556-6812c9d1c72e?w=1920&q=95',
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const features = [
    {
      icon: '✈',
      title: 'Premium Routes',
      desc: 'Direct and connecting flights to 500+ destinations worldwide including all major Pakistani cities.'
    },
    {
      icon: '💺',
      title: 'Luxury Seating',
      desc: 'Economy, Business, and First Class. Every seat crafted for maximum comfort and elegance.'
    },
    {
      icon: '🔒',
      title: 'Secure Booking',
      desc: 'Enterprise-grade encryption protects your personal and payment data at every step.'
    },
    {
      icon: '💳',
      title: 'Flexible Payment',
      desc: 'Pay via Cash, Card, or Online banking. Instant e-ticket delivery upon confirmation.'
    },
    {
      icon: '📋',
      title: 'Manage Bookings',
      desc: 'View, modify, or cancel bookings anytime. Full control at your fingertips.'
    },
    {
      icon: '🌟',
      title: 'Elite Service',
      desc: 'Dedicated 24/7 support. Our team ensures your travel experience is flawless.'
    },
  ];

  return (
    <>
      {/* ── Hero ── */}
      <section className="hero">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`slide ${index === currentSlide ? 'active' : ''}`}
            style={{ backgroundImage: `url(${slide})` }}
          />
        ))}
        <div className="hero-content">
          <div className="hero-tag">✦ Airline Ticket Reservation System</div>
          <h1>Elevate Your Journey<br />with <em>Fly Nova</em></h1>
          <p>Experience world-class air travel booking with unparalleled luxury, precision, and care.</p>
          <div className="hero-btns">
            <Link to="/search" className="btn-gold">Explore Flights</Link>
            <Link to="/auth" className="btn-outline">Get Started</Link>
          </div>
        </div>
        <div className="slide-dots">
          {slides.map((_, index) => (
            <button
              key={index}
              className={`dot ${index === currentSlide ? 'active' : ''}`}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      </section>

      {/* ── Stats Bar ── */}
      <div className="stats-bar">
        <div><div className="stat-num">500+</div><div className="stat-label">Destinations</div></div>
        <div><div className="stat-num">50+</div><div className="stat-label">Airlines</div></div>
        <div><div className="stat-num">1M+</div><div className="stat-label">Travelers</div></div>
        <div><div className="stat-num">24/7</div><div className="stat-label">Support</div></div>
      </div>

      {/* ── Features ── */}
      <div className="section">
        <div className="sec-label">✦ Our Services</div>
        <h2 className="sec-title">Why Choose Fly Nova?</h2>
        <p className="sec-sub">Unmatched quality, reliability, and elegance in every journey</p>
        <div className="feat-grid-pro">
          {features.map((f, i) => (
            <div className="feat-card-pro" key={i}>
              <div className="feat-icon-pro">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Why Fly Nova Banner ── */}
      <div className="home-banner">
        <div className="home-banner-inner">
          <div className="sec-label" style={{ color: 'rgba(201,168,76,0.7)' }}>✦ Travel With Confidence</div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', color: '#fff', margin: '0.8rem 0' }}>
            Pakistan's Premier Airline Booking Platform
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.55)', maxWidth: '600px', margin: '0 auto 2rem', fontWeight: 300, lineHeight: 1.9 }}>
            From Karachi to London, Lahore to Dubai — book your next journey with ease, elegance, and total peace of mind.
          </p>
          <Link to="/search" className="btn-gold" style={{ letterSpacing: '2px' }}>Book a Flight Now</Link>
        </div>
      </div>
    </>
  );
};

export default Home;
