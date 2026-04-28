// Initialize default data
export const initStorage = () => {
  if (!localStorage.getItem('fn_users')) {
    localStorage.setItem('fn_users', JSON.stringify([
      { id: 1, name: "Ali Raza", email: "ali@gmail.com", password: "ali123", phone: "03001234567", role: "user" },
      { id: 2, name: "Sara Ahmed", email: "sara@gmail.com", password: "sara123", phone: "03211234567", role: "user" },
    ]));
  }
  
  if (!localStorage.getItem('fn_admins')) {
    localStorage.setItem('fn_admins', JSON.stringify([
      { id: 1, name: "Admin", email: "admin@flynova.com", password: "admin123", role: "admin" },
    ]));
  }
  
  if (!localStorage.getItem('fn_flights')) {
    const today = new Date();
    const date2Days = new Date(today);
    date2Days.setDate(today.getDate() + 2);
    const date3Days = new Date(today);
    date3Days.setDate(today.getDate() + 3);
    const date5Days = new Date(today);
    date5Days.setDate(today.getDate() + 5);
    const date7Days = new Date(today);
    date7Days.setDate(today.getDate() + 7);
    const date10Days = new Date(today);
    date10Days.setDate(today.getDate() + 10);
    
    localStorage.setItem('fn_flights', JSON.stringify([
      { 
        id: 1, flightNumber: "PK-301", airline: "PIA", 
        from: "Karachi", to: "Islamabad", 
        departure: "08:00", arrival: "10:00", duration: "2h", 
        price: 25000, seats: 100, class: "Economy", 
        date: date3Days.toISOString().split('T')[0],
        departureAirport: "Jinnah International Airport",
        arrivalAirport: "Islamabad International Airport",
        departureTerminal: "Terminal 1",
        arrivalTerminal: "Terminal 2",
        departureGate: "Gate A12",
        arrivalGate: "Gate B5",
        checkInCounter: "Counter 1-5",
        baggageAllowance: "20kg",
        checkInTime: "2 hours before departure"
      },
      { 
        id: 2, flightNumber: "EK-601", airline: "Emirates", 
        from: "Lahore", to: "Dubai", 
        departure: "10:00", arrival: "13:30", duration: "3.5h", 
        price: 45000, seats: 80, class: "Business", 
        date: date5Days.toISOString().split('T')[0],
        departureAirport: "Allama Iqbal Airport",
        arrivalAirport: "Dubai International Airport",
        departureTerminal: "Terminal 2",
        arrivalTerminal: "Terminal 3",
        departureGate: "Gate C8",
        arrivalGate: "Gate D12",
        checkInCounter: "Counter 10-15",
        baggageAllowance: "30kg",
        checkInTime: "3 hours before departure"
      },
      { 
        id: 3, flightNumber: "QR-618", airline: "Qatar Airways", 
        from: "Islamabad", to: "London", 
        departure: "06:00", arrival: "14:00", duration: "8h", 
        price: 120000, seats: 60, class: "First Class", 
        date: date7Days.toISOString().split('T')[0],
        departureAirport: "Islamabad International Airport",
        arrivalAirport: "Heathrow Airport",
        departureTerminal: "Terminal 1",
        arrivalTerminal: "Terminal 5",
        departureGate: "Gate E3",
        arrivalGate: "Gate F1",
        checkInCounter: "Counter 20-25",
        baggageAllowance: "40kg",
        checkInTime: "3 hours before departure"
      },
      { 
        id: 4, flightNumber: "PK-302", airline: "PIA", 
        from: "Karachi", to: "Lahore", 
        departure: "14:00", arrival: "16:00", duration: "2h", 
        price: 18000, seats: 120, class: "Economy", 
        date: date2Days.toISOString().split('T')[0],
        departureAirport: "Jinnah International Airport",
        arrivalAirport: "Allama Iqbal Airport",
        departureTerminal: "Terminal 1",
        arrivalTerminal: "Terminal 1",
        departureGate: "Gate B3",
        arrivalGate: "Gate B4",
        checkInCounter: "Counter 1-3",
        baggageAllowance: "15kg",
        checkInTime: "2 hours before departure"
      },
      { 
        id: 5, flightNumber: "FN-777", airline: "Fly Nova", 
        from: "Islamabad", to: "Dubai", 
        departure: "22:00", arrival: "01:30", duration: "3.5h", 
        price: 55000, seats: 90, class: "Business", 
        date: date10Days.toISOString().split('T')[0],
        departureAirport: "Islamabad International Airport",
        arrivalAirport: "Dubai International Airport",
        departureTerminal: "Terminal 2",
        arrivalTerminal: "Terminal 3",
        departureGate: "Gate D1",
        arrivalGate: "Gate D2",
        checkInCounter: "Counter 8-12",
        baggageAllowance: "30kg",
        checkInTime: "2.5 hours before departure"
      },
    ]));
  }
  
  if (!localStorage.getItem('fn_bookings')) localStorage.setItem('fn_bookings', JSON.stringify([]));
  if (!localStorage.getItem('fn_payments')) localStorage.setItem('fn_payments', JSON.stringify([]));
};

export const getUsers = () => JSON.parse(localStorage.getItem('fn_users') || '[]');
export const getAdmins = () => JSON.parse(localStorage.getItem('fn_admins') || '[]');
export const getFlights = () => JSON.parse(localStorage.getItem('fn_flights') || '[]');
export const getBookings = () => JSON.parse(localStorage.getItem('fn_bookings') || '[]');
export const getPayments = () => JSON.parse(localStorage.getItem('fn_payments') || '[]');
export const saveUsers = (users) => localStorage.setItem('fn_users', JSON.stringify(users));
export const getSession = () => JSON.parse(localStorage.getItem('fn_session') || 'null');
export const setSession = (user) => localStorage.setItem('fn_session', JSON.stringify(user));
export const clearSession = () => localStorage.removeItem('fn_session');
export const saveFlights = (flights) => localStorage.setItem('fn_flights', JSON.stringify(flights));
export const saveBookings = (bookings) => localStorage.setItem('fn_bookings', JSON.stringify(bookings));
export const savePayments = (payments) => localStorage.setItem('fn_payments', JSON.stringify(payments));