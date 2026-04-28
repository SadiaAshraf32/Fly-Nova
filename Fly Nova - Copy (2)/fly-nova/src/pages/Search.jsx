import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFlights, getSession } from '../utils/api';
const Search = () => {
  const navigate = useNavigate();
  const [flights, setFlights] = useState([]);
  const [filteredFlights, setFilteredFlights] = useState([]);
  const [filters, setFilters] = useState({ from: '', to: '' });

  useEffect(() => {
  const load = async () => {
    const all = await getFlights();
    setFlights(all);
    setFilteredFlights(all);
  };
  load();}, []);

 const handleSearch = async () => {
  const results = await getFlights(filters.from, filters.to);
  setFilteredFlights(results);
};

  const handleBook = (flightId) => {
    const session = getSession();
    if (!session) {
      navigate('/auth');
      return;
    }
    localStorage.setItem('fn_selected_flight', flightId);
    navigate('/booking');
  };

  const cities = ['Karachi', 'Lahore', 'Islamabad', 'Dubai', 'London'];

  return (
    <div className="page-wrapper" style={{ padding: '2rem' }}>
      <div className="search-panel">
        <h2>Search Available Flights</h2>
        <div className="form-grid">
          <div className="form-group">
            <label>From</label>
            <select value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })}>
              <option value="">All Cities</option>
              {cities.map(city => <option key={city}>{city}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>To</label>
            <select value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })}>
              <option value="">All Cities</option>
              {cities.map(city => <option key={city}>{city}</option>)}
            </select>
          </div>
          <button className="search-go" onClick={handleSearch}>Search</button>
        </div>
      </div>
      
      <div className="results-wrapper">
        {filteredFlights.length === 0 ? (
          <div className="no-results">No flights found</div>
        ) : (
          filteredFlights.map(flight => (
            <div key={flight.id} className="flight-card">
              <div className="route">
                <div>
                  <div className="city-code">{flight.from.slice(0,3).toUpperCase()}</div>
                  <div className="city-name">{flight.from}</div>
                  <div className="city-time">{flight.departure}</div>
                </div>
                <div className="route-mid">
                  <div className="dur">{flight.duration}</div>
                  <hr />
                  <div className="plane-icon">✈</div>
                  <hr />
                  <div className="dur">{flight.arrival}</div>
                </div>
                <div>
                  <div className="city-code">{flight.to.slice(0,3).toUpperCase()}</div>
                  <div className="city-name">{flight.to}</div>
                  <div className="city-time">{flight.arrival}</div>
                </div>
              </div>
              <div className="flight-meta">
                <div className="airline-name">{flight.airline}</div>
                <div className="flight-num">{flight.flightNumber}</div>
                <div className="seat-class">{flight.class}</div>
                <div className="seats-left">{flight.seats} seats left</div>
              </div>
              <div className="flight-price">
                <div className="price-amount">Rs.{flight.price.toLocaleString()}</div>
                <button className="book-now" onClick={() => handleBook(flight.id)}>Book Now</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Search;