import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

import Home from './pages/Home';
import { Login, Register } from './pages/Auth';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import PostJob from './pages/PostJob';
import MyApplications from './pages/MyApplications';
import RecruiterDashboard from './pages/RecruiterDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';

import './styles/global.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />

          <Route path="/profile" element={
            <ProtectedRoute><Profile /></ProtectedRoute>
          } />

          <Route path="/my-applications" element={
            <ProtectedRoute roles={['jobseeker']}><MyApplications /></ProtectedRoute>
          } />

          <Route path="/post-job" element={
            <ProtectedRoute roles={['recruiter']}><PostJob /></ProtectedRoute>
          } />

          <Route path="/recruiter/jobs" element={
            <ProtectedRoute roles={['recruiter']}><RecruiterDashboard /></ProtectedRoute>
          } />

          <Route path="/admin" element={
            <ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>
          } />

          <Route path="*" element={
            <div className="page-container" style={{padding:'100px 24px', textAlign:'center'}}>
              <h1 style={{fontSize:'4rem', fontFamily:'Syne, sans-serif', fontWeight:800, color:'var(--border)'}}>404</h1>
              <h2 style={{marginBottom:8}}>Page not found</h2>
              <a href="/" className="btn btn-primary" style={{display:'inline-flex', marginTop:20}}>Go Home</a>
            </div>
          } />
        </Routes>

        <ToastContainer
          position="bottom-right"
          autoClose={3000}
          theme="dark"
          toastStyle={{ background: '#1a1a26', border: '1px solid #252535', borderRadius: 12 }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
