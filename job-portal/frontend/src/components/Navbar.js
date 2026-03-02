import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="nav-brand">
          <span className="brand-icon">⚡</span>
          <span className="brand-name">TalentFlow</span>
        </Link>

        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/jobs" className={`nav-link ${isActive('/jobs')}`} onClick={() => setMenuOpen(false)}>Browse Jobs</Link>
          {user?.role === 'jobseeker' && (
            <Link to="/my-applications" className={`nav-link ${isActive('/my-applications')}`} onClick={() => setMenuOpen(false)}>My Applications</Link>
          )}
          {user?.role === 'recruiter' && (
            <>
              <Link to="/post-job" className={`nav-link ${isActive('/post-job')}`} onClick={() => setMenuOpen(false)}>Post Job</Link>
              <Link to="/recruiter/jobs" className={`nav-link ${isActive('/recruiter/jobs')}`} onClick={() => setMenuOpen(false)}>My Listings</Link>
            </>
          )}
          {user?.role === 'admin' && (
            <Link to="/admin" className={`nav-link ${isActive('/admin')}`} onClick={() => setMenuOpen(false)}>Admin Panel</Link>
          )}
        </div>

        <div className="nav-actions">
          {user ? (
            <div className="user-menu">
              <Link to="/profile" className="user-avatar" title={user.name}>
                <span>{user.name?.charAt(0).toUpperCase()}</span>
              </Link>
              <div className="user-dropdown">
                <div className="dropdown-header">
                  <span className="dropdown-name">{user.name}</span>
                  <span className="dropdown-role badge badge-purple">{user.role}</span>
                  {!user.isApproved && <span className="badge badge-yellow" style={{fontSize:'0.7rem'}}>Pending</span>}
                </div>
                <Link to="/profile" className="dropdown-item" onClick={() => setMenuOpen(false)}>👤 Profile</Link>
                <button className="dropdown-item danger" onClick={handleLogout}>🚪 Sign Out</button>
              </div>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </div>
          )}
          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            <span /><span /><span />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
