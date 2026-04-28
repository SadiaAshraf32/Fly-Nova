import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, signupUser } from '../utils/api';

const Auth = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', phone: ''
  });
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
  e.preventDefault();
  setError('');
  try {
    const user = await loginUser(formData.email, formData.password);
    if (user.role === 'admin') navigate('/admin');
    else navigate('/search');
  } catch (err) {
    setError(err.message);
  }
};

const handleSignup = async (e) => {
  e.preventDefault();
  setError('');
  try {
    await signupUser(formData.name, formData.email, formData.password, formData.phone);
    navigate('/search');
  } catch (err) {
    setError(err.message);
  }
};

  const handleSubmit = (e) => {
  e.preventDefault();
  setError('');
  if (isLogin) handleLogin(e);
  else handleSignup(e);
};

  return (
    <div className="auth-wrapper">
      <div className="auth-box">
        <div className="auth-logo">FLY<span>NOVA</span></div>
        
        <div className="auth-tabs">
          <button className={`auth-tab ${isLogin ? 'active' : ''}`} onClick={() => setIsLogin(true)}>
            Login
          </button>
          <button className={`auth-tab ${!isLogin ? 'active' : ''}`} onClick={() => setIsLogin(false)}>
            Sign Up
          </button>
        </div>
        
        {error && <div className="auth-alert danger" style={{ display: 'block' }}>{error}</div>}
        
        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <input
              type="text"
              placeholder="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
          />
          {!isLogin && (
            <input
              type="tel"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
          )}
          <button type="submit" className="btn-navy">
            {isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Auth;