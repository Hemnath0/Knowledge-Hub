import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMobileMenu}>
          Knowledge Hub
        </Link>
        
        <div className="navbar-menu">
          <Link to="/" className="navbar-link">
            Dashboard
          </Link>
          <Link to="/documents/new" className="navbar-link">
            New Document
          </Link>
          <Link to="/search" className="navbar-link">
            Search
          </Link>
        </div>
        
        <div className="navbar-user">
          <div className="user-info">
            <span className="user-name">{user?.name}</span>
            <span className="user-role">{user?.role}</span>
          </div>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>

        <button 
          className={`mobile-menu-toggle ${isMobileMenuOpen ? 'active' : ''}`}
          onClick={toggleMobileMenu}
          aria-label="Toggle mobile menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      <div className={`mobile-menu ${isMobileMenuOpen ? 'active' : ''}`}>
        <div className="mobile-user-info">
          <div className="user-name">{user?.name}</div>
          <div className="user-role">{user?.role}</div>
        </div>
        
        <Link to="/" className="navbar-link" onClick={closeMobileMenu}>
          Dashboard
        </Link>
        <Link to="/documents/new" className="navbar-link" onClick={closeMobileMenu}>
          New Document
        </Link>
        <Link to="/search" className="navbar-link" onClick={closeMobileMenu}>
          Search
        </Link>
        
        <button onClick={handleLogout} className="mobile-logout-btn">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
