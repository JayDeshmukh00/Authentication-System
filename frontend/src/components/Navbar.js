import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    setLoggingOut(true);
    setTimeout(() => {
      logout();
      navigate('/login');
    }, 300);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="nav-inner">
        {/* Brand */}
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="nav-brand">
          <span className="nav-brand-icon">⬡</span>
          <span>Vaultify</span>
        </Link>

        {/* Links */}
        <div className="nav-links">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className={`nav-link ${isActive('/dashboard') ? 'nav-link-active' : ''}`}
              >
                Dashboard
              </Link>
              <div className="nav-user">
                <span className="nav-avatar">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
                <span className="nav-username">{user?.name}</span>
              </div>
              <button
                className={`nav-logout-btn ${loggingOut ? 'fading' : ''}`}
                onClick={handleLogout}
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`nav-link ${isActive('/login') ? 'nav-link-active' : ''}`}
              >
                Login
              </Link>
              <Link to="/register" className="nav-cta-btn">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
