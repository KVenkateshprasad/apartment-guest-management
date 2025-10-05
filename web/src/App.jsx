import { useState, useRef, useEffect, useMemo } from "react";
import { signInWithPopup, signOut } from "firebase/auth";
import { auth, provider } from "./firebase";
import ChatBot from "./ChatBot";

function App() {
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("home");
  const [showChatBot, setShowChatBot] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const now = new Date();
  const todayDate = useMemo(() => new Date().toISOString().split("T")[0], []);
  const currentTime = useMemo(() => new Date().toTimeString().slice(0, 5), []);
  const timeMaxForDate = (dateStr) =>
    dateStr === todayDate ? currentTime : "23:59";

  // 10 Sample Guests
  const [guests, setGuests] = useState([
    { name: "Ramesh Kumar", phone: "9876543210", vehicleType: "Car", vehicleNumber: "KA-25-AB-1234", date: todayDate, time: "10:30", otp: "1234", reason: "Delivery", status: "Pending" },
    { name: "Priya Sharma", phone: "9988776655", vehicleType: "Bike", vehicleNumber: "KA-25-CD-5678", date: todayDate, time: "11:15", otp: "5678", reason: "Guest", status: "Pending" },
    { name: "Anil Verma", phone: "9123456789", vehicleType: "Auto", vehicleNumber: "KA-25-EF-2345", date: todayDate, time: "16:45", otp: "4321", reason: "Courier", status: "Approved" },
    { name: "Sneha Patil", phone: "9090909090", vehicleType: "Car", vehicleNumber: "KA-25-GH-7788", date: todayDate, time: "09:20", otp: "2468", reason: "Relative Visit", status: "Rejected" },
    { name: "Arjun Rao", phone: "8008008000", vehicleType: "Bike", vehicleNumber: "KA-25-IJ-3344", date: todayDate, time: "14:05", otp: "1357", reason: "Electrician", status: "Pending" },
    { name: "Meena Joshi", phone: "7777777777", vehicleType: "Car", vehicleNumber: "KA-25-KL-1111", date: todayDate, time: "12:10", otp: "2469", reason: "Plumber", status: "Approved" },
    { name: "Vivek Singh", phone: "8888888888", vehicleType: "Auto", vehicleNumber: "KA-25-MN-2222", date: todayDate, time: "15:00", otp: "9753", reason: "Delivery", status: "Rejected" },
    { name: "Divya Hegde", phone: "9999999999", vehicleType: "Bike", vehicleNumber: "KA-25-OP-3333", date: todayDate, time: "13:20", otp: "8642", reason: "Guest", status: "Pending" },
    { name: "Rohit Shetty", phone: "6666666666", vehicleType: "Car", vehicleNumber: "KA-25-QR-4444", date: todayDate, time: "17:30", otp: "1122", reason: "Delivery", status: "Approved" },
    { name: "Kavya Nair", phone: "5555555555", vehicleType: "Bike", vehicleNumber: "KA-25-ST-5555", date: todayDate, time: "18:10", otp: "7788", reason: "Friend Visit", status: "Pending" },
  ]);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    vehicleType: "",
    vehicleNumber: "",
    date: "",
    time: "",
    otp: "",
    reason: "",
    status: "Pending",
  });

  // Close menu when clicked outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Auth
  const login = async () => {
    try {
      const res = await signInWithPopup(auth, provider);
      setUser(res.user);
    } catch (err) {
      console.error("Login error:", err);
    }
  };
  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setActivePage("home");
    setShowChatBot(false);
    setMenuOpen(false);
  };

  // Handle Input
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      if (/^\d*$/.test(value)) {
        setFormData((s) => ({ ...s, phone: value.slice(0, 10) }));
      }
      return;
    }

    if (name === "otp") {
      if (/^\d*$/.test(value)) {
        setFormData((s) => ({ ...s, otp: value.slice(0, 4) }));
      }
      return;
    }

    if (name === "name" || name === "reason") {
      if (/^[A-Za-z ]*$/.test(value)) {
        setFormData((s) => ({ ...s, [name]: value }));
      }
      return;
    }

    setFormData((s) => ({ ...s, [name]: value }));
  };

  // Add Guest
  const handleAddGuest = (e) => {
    e.preventDefault();
    const { name, phone, vehicleType, vehicleNumber, date, time, otp, reason } = formData;

    if (!name || !phone) {
      alert("Please fill at least Name and Phone.");
      return;
    }
    if (phone.length !== 10) {
      alert("Phone must be exactly 10 digits.");
      return;
    }
    if (otp && otp.length !== 4) {
      alert("OTP must be 4 digits (or leave blank).");
      return;
    }
    if (!vehicleType || !vehicleNumber || !date || !time || !reason) {
      alert("Please fill all fields.");
      return;
    }

    const selected = new Date(`${date}T${time}:00`);
    if (selected.getTime() > now.getTime()) {
      alert("Date/Time cannot be in the future.");
      return;
    }

    setGuests((list) => {
      const updated = [{ ...formData, status: "Pending" }, ...list];
      return updated.slice(0, 10);
    });

    setFormData({
      name: "",
      phone: "",
      vehicleType: "",
      vehicleNumber: "",
      date: "",
      time: "",
      otp: "",
      reason: "",
      status: "Pending",
    });
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center text-white"
      style={{ backgroundImage: "url('/apartment.jpg')" }}
    >
      {!user ? (
        <div className="flex flex-col items-center justify-center h-screen bg-black bg-opacity-50">
          <button
            onClick={login}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700"
          >
            Login with Google
          </button>
        </div>
      ) : (
        <div className="bg-black bg-opacity-70 min-h-screen relative">
          {/* Navbar */}
          <nav className="flex items-center justify-between bg-gray-900 text-white px-6 py-3 shadow relative">
            <h1 className="text-2xl font-bold mx-auto">Apartment Dashboard</h1>
            <div className="flex justify-end relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((s) => !s)}
                className="px-3 py-2 bg-gray-800 rounded hover:bg-gray-700"
              >
                ☰
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white text-black rounded-lg shadow-lg z-50">
                  <button onClick={() => { setActivePage("home"); setMenuOpen(false); }} className="block w-full px-4 py-2 hover:bg-gray-200">Home</button>
                  <button onClick={() => { setActivePage("dashboard"); setMenuOpen(false); }} className="block w-full px-4 py-2 hover:bg-gray-200">Dashboard</button>
                  <button onClick={() => { setShowChatBot(true); setMenuOpen(false); }} className="block w-full px-4 py-2 hover:bg-gray-200">ChatBot</button>
                  <button onClick={() => { logout(); setMenuOpen(false); }} className="block w-full px-4 py-2 hover:bg-gray-200">Logout</button>
                </div>
              )}
            </div>
          </nav>

          {/* Home */}
          {activePage === "home" && (
            <div className="flex flex-col justify-center items-center text-center mt-64">
              <img
                src={user.photoURL}
                alt="profile"
                className="w-28 h-28 rounded-full border-4 border-yellow-400 mb-6"
              />
              <h2 className="text-4xl font-bold mb-4">Welcome, {user.displayName}!</h2>
              <p className="text-lg text-gray-200">Manage your apartment visitors with ease</p>
            </div>
          )}

          {/* Dashboard */}
          {activePage === "dashboard" && (
            <div className="p-6 space-y-8 mt-8">
              {/* Form */}
              <div className="bg-white/95 rounded-2xl shadow-lg p-6">
                <form onSubmit={handleAddGuest} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <input name="name" value={formData.name} onChange={handleChange} placeholder="Full Name" className="p-3 border rounded-xl w-full"/>
                  <input type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone Number (10 digits)" className="p-3 border rounded-xl w-full" maxLength={10}/>
                  <select name="vehicleType" value={formData.vehicleType} onChange={handleChange} className="p-3 border rounded-xl w-full">
                    <option value="">Select Vehicle Type</option>
                    <option>Car</option>
                    <option>Bike</option>
                    <option>Auto</option>
                  </select>
                  <input name="vehicleNumber" value={formData.vehicleNumber} onChange={handleChange} placeholder="Vehicle Number" className="p-3 border rounded-xl w-full"/>
                  <input type="date" name="date" value={formData.date} onChange={handleChange} className="p-3 border rounded-xl w-full" max={todayDate}/>
                  <input type="time" name="time" value={formData.time} onChange={handleChange} className="p-3 border rounded-xl w-full" max={timeMaxForDate(formData.date || todayDate)}/>
                  <input type="text" name="otp" value={formData.otp} onChange={handleChange} placeholder="OTP (4 digits)" className="p-3 border rounded-xl w-full" maxLength={4}/>
                  <input name="reason" value={formData.reason} onChange={handleChange} placeholder="Reason" className="p-3 border rounded-xl w-full"/>
                  <button type="submit" className="md:col-span-2 bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 font-semibold">Add Guest</button>
                </form>
              </div>

              {/* Guest Table */}
              <div className="bg-white/95 rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-bold mb-4 text-gray-800">Guest List</h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm text-gray-700">
                    <thead className="bg-gray-200 text-gray-900">
                      <tr>
                        <th className="p-3">Name</th>
                        <th className="p-3">Phone</th>
                        <th className="p-3">Vehicle</th>
                        <th className="p-3">Date</th>
                        <th className="p-3">Time</th>
                        <th className="p-3">Reason</th>
                        <th className="p-3">OTP</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {guests.map((g, i) => (
                        <tr key={i} className="border-t hover:bg-gray-100">
                          <td className="p-3">{g.name}</td>
                          <td className="p-3">{g.phone}</td>
                          <td className="p-3">{g.vehicleType} - {g.vehicleNumber}</td>
                          <td className="p-3">{g.date}</td>
                          <td className="p-3">{g.time}</td>
                          <td className="p-3">{g.reason}</td>
                          <td className="p-3">{g.otp}</td>
                          <td className="p-3">{g.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ChatBot (upper-left popup) */}
          {showChatBot && (
            <div className="fixed top-20 left-6 w-80 max-w-[90vw] h-96 sm:h-[70vh] bg-white text-black rounded-xl shadow-lg border z-50 flex flex-col">
              <ChatBot guests={guests} onClose={() => setShowChatBot(false)} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
