import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import VendorRegistration from './pages/VendorRegistration';
import AdminDashboard from './pages/AdminDashboard';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import FairgroundsMap from './pages/FairgroundsMap';
import { auth } from './utils/firebase';
import './App.css';

function App() {
  const [user, setUser] = useState<null | Record<string, unknown>>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser ? { uid: currentUser.uid, email: currentUser.email } : null);
    });

    return () => unsubscribe();
  }, []);

  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <div className="navbar-content">
            <Link to="/" className="logo">
              🍑 WV Peach Festival
            </Link>
            <div className="nav-links">
              <Link to="/" className="nav-link">Vendor Registration</Link>
              <Link to="/map" className="nav-link">Fairgrounds Map</Link>
              {user ? (
                <>
                  <Link to="/admin" className="nav-link">Admin Dashboard</Link>
                  <button type="button" className="nav-button" onClick={() => signOut(auth)}>
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="nav-link">Admin Login</Link>
                  <Link to="/signup" className="nav-link">Create Account</Link>
                </>
              )}
            </div>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<VendorRegistration />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/map" element={<FairgroundsMap />} />
        </Routes>

        <footer className="app-footer">
          <p>&copy; 2026 West Virginia Peach Festival. All rights reserved.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
