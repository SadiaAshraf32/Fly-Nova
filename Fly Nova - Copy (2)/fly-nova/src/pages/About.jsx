import React from 'react';

const About = () => {
  const team = [
    { initials: "TS", name: "Tabeen Shah", role: "System Administrator" },
    { initials: "AR", name: "Ali Raza", role: "Lead Developer" },
    { initials: "AM", name: "Ahmad Mufti", role: "Database Engineer" },
    { initials: "SA", name: "Sara Ahmed", role: "UI/UX Designer" }
  ];

  return (
    <>
      <div className="about-hero-box">
        <h2>About Fly Nova ✦</h2>
        <p>Pakistan's most sophisticated Airline Ticket Reservation System. We combine cutting-edge technology with luxury service to deliver an unparalleled travel booking experience.</p>
      </div>

      <div className="section">
        <div className="sec-label">✦ Our People</div>
        <h2 className="sec-title">The Team</h2>
        <p className="sec-sub">The dedicated professionals behind Fly Nova</p>
        <div className="team-grid">
          {team.map((member, index) => (
            <div key={index} className="member-card">
              <div className="avatar">{member.initials}</div>
              <h4>{member.name}</h4>
              <p>{member.role}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default About;