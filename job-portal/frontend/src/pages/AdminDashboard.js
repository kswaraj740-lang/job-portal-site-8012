import React, { useState, useEffect } from 'react';
import { adminAPI, jobsAPI } from '../utils/api';
import { toast } from 'react-toastify';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminAPI.stats(),
      adminAPI.users(),
      jobsAPI.getAll_admin(),
    ]).then(([statsRes, usersRes, jobsRes]) => {
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setJobs(jobsRes.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleApproveUser = async (id, isApproved) => {
    try {
      const res = await adminAPI.approveUser(id, isApproved);
      setUsers(prev => prev.map(u => u._id === id ? res.data : u));
      toast.success(`User ${isApproved ? 'approved' : 'rejected'}`);
    } catch (err) {
      toast.error('Action failed');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try {
      await adminAPI.deleteUser(id);
      setUsers(prev => prev.filter(u => u._id !== id));
      toast.success('User deleted');
    } catch (err) {
      toast.error('Failed to delete user');
    }
  };

  const handleJobStatus = async (id, status) => {
    try {
      await jobsAPI.updateStatus(id, status);
      setJobs(prev => prev.map(j => j._id === id ? { ...j, status } : j));
      toast.success(`Job ${status}`);
    } catch (err) {
      toast.error('Failed to update job status');
    }
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    try {
      await jobsAPI.delete(id);
      setJobs(prev => prev.filter(j => j._id !== id));
      toast.success('Job deleted');
    } catch (err) {
      toast.error('Failed to delete job');
    }
  };

  if (loading) return <div className="loading-spinner" style={{marginTop:100}} />;

  const pendingRecruiters = users.filter(u => u.role === 'recruiter' && !u.isApproved);
  const pendingJobs = jobs.filter(j => j.status === 'pending');

  return (
    <div className="admin-page page-container">
      <div className="page-header">
        <h1 className="page-title">Admin Panel</h1>
        <p className="page-subtitle">Manage users, jobs, and platform activity</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="stats-grid">
          {[
            { label: 'Total Users', value: stats.totalUsers, icon: '👥', color: 'purple' },
            { label: 'Total Jobs', value: stats.totalJobs, icon: '💼', color: 'blue' },
            { label: 'Applications', value: stats.totalApplications, icon: '📋', color: 'green' },
            { label: 'Pending Approvals', value: stats.pendingRecruiters + stats.pendingJobs, icon: '⏳', color: 'yellow' },
          ].map(s => (
            <div key={s.label} className={`stat-card card stat-${s.color}`}>
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="admin-tabs">
        {[
          { id: 'overview', label: `Pending Approvals ${pendingRecruiters.length + pendingJobs.length > 0 ? `(${pendingRecruiters.length + pendingJobs.length})` : ''}` },
          { id: 'users', label: `All Users (${users.length})` },
          { id: 'jobs', label: `All Jobs (${jobs.length})` },
        ].map(t => (
          <button key={t.id} className={`tab-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Pending Approvals */}
      {tab === 'overview' && (
        <div className="admin-content">
          {pendingRecruiters.length > 0 && (
            <div className="card">
              <h2 className="section-heading">Pending Recruiter Accounts ({pendingRecruiters.length})</h2>
              <div className="admin-list">
                {pendingRecruiters.map(user => (
                  <div key={user._id} className="admin-row">
                    <div className="admin-row-left">
                      <div className="admin-avatar">{user.name?.charAt(0)}</div>
                      <div>
                        <p className="fw-600">{user.name}</p>
                        <p className="text-muted text-sm">{user.email}</p>
                        {user.company && <p className="text-sm">{user.company}</p>}
                        <p className="text-muted text-sm">Registered {new Date(user.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="admin-row-actions">
                      <button className="btn btn-success btn-sm" onClick={() => handleApproveUser(user._id, true)}>✅ Approve</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleApproveUser(user._id, false)}>❌ Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pendingJobs.length > 0 && (
            <div className="card" style={{marginTop: 20}}>
              <h2 className="section-heading">Pending Job Approvals ({pendingJobs.length})</h2>
              <div className="admin-list">
                {pendingJobs.map(job => (
                  <div key={job._id} className="admin-row">
                    <div className="admin-row-left">
                      <div className="admin-job-icon">💼</div>
                      <div>
                        <p className="fw-600">{job.title}</p>
                        <p className="text-muted text-sm">{job.company} · {job.location}</p>
                        <p className="text-muted text-sm">by {job.postedBy?.name} ({job.postedBy?.email})</p>
                        <p className="text-muted text-sm">Posted {new Date(job.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="admin-row-actions">
                      <button className="btn btn-success btn-sm" onClick={() => handleJobStatus(job._id, 'approved')}>✅ Approve</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleJobStatus(job._id, 'rejected')}>❌ Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pendingRecruiters.length === 0 && pendingJobs.length === 0 && (
            <div className="empty-state">
              <div className="icon">✅</div>
              <h3>All caught up!</h3>
              <p>No pending approvals at this time.</p>
            </div>
          )}
        </div>
      )}

      {/* All Users */}
      {tab === 'users' && (
        <div className="card admin-content">
          <div className="admin-list">
            {users.map(user => (
              <div key={user._id} className="admin-row">
                <div className="admin-row-left">
                  <div className="admin-avatar">{user.name?.charAt(0)}</div>
                  <div>
                    <p className="fw-600">{user.name}</p>
                    <p className="text-muted text-sm">{user.email}</p>
                    <div style={{display:'flex', gap:6, marginTop:4}}>
                      <span className={`badge ${user.role === 'admin' ? 'badge-red' : user.role === 'recruiter' ? 'badge-purple' : 'badge-gray'}`}>{user.role}</span>
                      {user.role === 'recruiter' && (
                        <span className={`badge ${user.isApproved ? 'badge-green' : 'badge-yellow'}`}>
                          {user.isApproved ? 'Approved' : 'Pending'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="admin-row-actions">
                  {user.role === 'recruiter' && (
                    <button
                      className={`btn btn-sm ${user.isApproved ? 'btn-danger' : 'btn-success'}`}
                      onClick={() => handleApproveUser(user._id, !user.isApproved)}>
                      {user.isApproved ? 'Revoke' : 'Approve'}
                    </button>
                  )}
                  <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(user._id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Jobs */}
      {tab === 'jobs' && (
        <div className="card admin-content">
          <div className="admin-list">
            {jobs.map(job => {
              const statusColors = {
                pending: 'badge-yellow', approved: 'badge-green',
                rejected: 'badge-red', closed: 'badge-gray'
              };
              return (
                <div key={job._id} className="admin-row">
                  <div className="admin-row-left">
                    <div className="admin-job-icon">💼</div>
                    <div>
                      <p className="fw-600">{job.title}</p>
                      <p className="text-muted text-sm">{job.company} · {job.location} · {job.jobType}</p>
                      <p className="text-muted text-sm">by {job.postedBy?.name}</p>
                      <span className={`badge ${statusColors[job.status]}`} style={{marginTop:4}}>{job.status}</span>
                    </div>
                  </div>
                  <div className="admin-row-actions">
                    {job.status === 'pending' && (
                      <>
                        <button className="btn btn-success btn-sm" onClick={() => handleJobStatus(job._id, 'approved')}>Approve</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleJobStatus(job._id, 'rejected')}>Reject</button>
                      </>
                    )}
                    {job.status === 'approved' && (
                      <button className="btn btn-outline btn-sm" onClick={() => handleJobStatus(job._id, 'closed')}>Close</button>
                    )}
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteJob(job._id)}>Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
