import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="loading-spinner" style={{marginTop:100}} />;

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="page-container" style={{padding:'80px 24px', textAlign:'center'}}>
        <h2 style={{fontSize:'1.5rem', marginBottom:8}}>Access Denied</h2>
        <p style={{color:'var(--text2)'}}>You don't have permission to view this page.</p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
