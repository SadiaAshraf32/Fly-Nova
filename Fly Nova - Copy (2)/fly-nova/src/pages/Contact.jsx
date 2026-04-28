import React, { useState } from 'react';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="section">
      <div className="sec-label">✦ Get In Touch</div>
      <h2 className="sec-title">Contact Us</h2>
      <p className="sec-sub">Our team is available 24/7</p>
      
      <div className="contact-grid">
        <div className="contact-info">
          <div className="contact-item"><h4>📍 Office</h4><p>Fly Nova HQ, Gulberg MainBoulevard<br />Lahore, Pakistan</p></div>
          <div className="contact-item"><h4>📞 Phone</h4><p>+92 300 1234567<br />+92 321 7654321</p></div>
          <div className="contact-item"><h4>✉️ Email</h4><p>support@flynova.com<br />booking@flynova.com</p></div>
          <div className="contact-item"><h4>🕐 Hours</h4><p>Mon–Fri: 9am – 6pm<br />Weekend: 10am – 4pm</p></div>
        </div>
        
        <div className="contact-form">
          <h3>Send a Message</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <input type="text" placeholder="Your Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
            </div>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <input type="email" placeholder="Your Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
            </div>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <input type="text" placeholder="Subject" value={formData.subject} onChange={(e) => setFormData({...formData, subject: e.target.value})} required />
            </div>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <textarea placeholder="Your message..." rows="4" value={formData.message} onChange={(e) => setFormData({...formData, message: e.target.value})} required></textarea>
            </div>
            <button type="submit" className="btn-navy" style={{ letterSpacing: '2px' }}>Send Message</button>
          </form>
          {submitted && <div className="success-msg" style={{ display: 'block' }}>✔ Message sent! We will contact you within 24 hours.</div>}
        </div>
      </div>
    </div>
  );
};

export default Contact;