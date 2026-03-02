import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationsAPI } from '../utils/api';
import { toast } from 'react-toastify';
import './MyApplications.css';

const STATUS_CONFIG = {
  applied: { label: 'Applied', class: 'badge-purple' },
  reviewing: { label: 'Under Review', class: 'badge-yellow' },
  shortlisted: { label: 'Shortlisted', class: 'badge-green' },
  rejected: { label: 'Rejected', class: 'badge-red' },
  hired: { label: '🎉 Hired!', class: 'badge-green' },
};

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applicationsAPI.myApplications().then(res => {
      setApplications(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleWithdraw = async (jobId, jobTitle) => {
    if (!window.confirm(`Withdraw application for "${jobTitle}"?`)) return;
    try {
      await applicationsAPI.withdraw(jobId);
      setApplications(prev => prev.filter(a => a.job?._id !== jobId));
      toast.success('Application withdrawn');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to withdraw');
    }
  };

  if (loading) return <div className="loading-spinner" style={{marginTop:100}} />;

  return (
    <div className="my-apps-page page-container">
      <div className="page-header">
        <h1 className="page-title">My Applications</h1>
        <p className="page-subtitle">{applications.length} total applications</p>
      </div>

      {applications.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📋</div>
          <h3>No applications yet</h3>
          <p>Start exploring jobs and apply to your dream positions</p>
          <Link to="/jobs" className="btn btn-primary" style={{marginTop:20}}>Browse Jobs</Link>
        </div>
      ) : (
        <div className="apps-list">
          {applications.map(app => {
            const status = STATUS_CONFIG[app.status] || STATUS_CONFIG.applied;
            const job = app.job;
            return (
              <div key={app._id} className="app-card card">
                <div className="app-card-left">
                  <div className="app-company-logo">{job?.company?.charAt(0)}</div>
                  <div className="app-info">
                    <Link to={`/jobs/${job?._id}`} className="app-title">{job?.title}</Link>
                    <p className="app-company">{job?.company}</p>
                    <div className="app-meta">
                      <span>📍 {job?.location}</span>
                      <span className={`badge ${job?.status === 'closed' ? 'badge-gray' : 'badge-green'}`}>
                        {job?.status === 'closed' ? 'Position Closed' : 'Position Open'}
                      </span>
                      <span className="text-muted text-sm">
                        Applied {new Date(app.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="app-card-right">
                  <span className={`badge ${status.class}`} style={{padding:'6px 14px', fontSize:'0.82rem'}}>
                    {status.label}
                  </span>
                  {app.status === 'applied' && (
                    <button className="btn btn-danger btn-sm"
                      onClick={() => handleWithdraw(job?._id, job?.title)}>
                      Withdraw
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyApplications;
