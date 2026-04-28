import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getSession, clearSession } from '../utils/api';
const Navbar = () => {
  const navigate = useNavigate();
  const session = getSession();

  const handleLogout = () => {
    clearSession();
    navigate('/');
    window.location.reload();
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">FLY<span>NOVA</span></Link>
      <ul className="nav-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/search">Flights</Link></li>
        <li><Link to="/about">About</Link></li>
        <li><Link to="/contact">Contact</Link></li>
      </ul>
      <div className="nav-right">
        {session ? (
          <>
            <span className="nav-user">✦ {session.name}</span>
            {session.role === 'admin' ? (
              <Link to="/admin" className="nav-cta">Admin</Link>
            ) : (
              <Link to="/my-bookings" className="nav-cta">My Bookings</Link>
            )}
            <button className="nav-logout" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <Link to="/auth" className="nav-cta">Login / Signup</Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;