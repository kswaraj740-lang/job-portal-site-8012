import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobsAPI, applicationsAPI } from '../utils/api';
import { toast } from 'react-toastify';
import './RecruiterDashboard.css';

const STATUS_LABELS = {
  pending: { label: 'Pending Review', class: 'badge-yellow' },
  approved: { label: 'Active', class: 'badge-green' },
  rejected: { label: 'Rejected', class: 'badge-red' },
  closed: { label: 'Closed', class: 'badge-gray' },
};

const APP_STATUS = {
  applied: 'badge-purple',
  reviewing: 'badge-yellow',
  shortlisted: 'badge-green',
  rejected: 'badge-red',
  hired: 'badge-green',
};

const RecruiterDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [appLoading, setAppLoading] = useState(false);

  useEffect(() => {
    jobsAPI.getMy().then(res => {
      setJobs(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const viewApplicants = async (job) => {
    setSelectedJob(job);
    setAppLoading(true);
    try {
      const res = await applicationsAPI.jobApplicants(job._id);
      setApplicants(res.data);
    } catch (err) {
      toast.error('Failed to load applicants');
    } finally {
      setAppLoading(false);
    }
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm('Delete this job posting?')) return;
    try {
      await jobsAPI.delete(id);
      setJobs(prev => prev.filter(j => j._id !== id));
      toast.success('Job deleted');
    } catch (err) {
      toast.error('Failed to delete job');
    }
  };

  const handleUpdateAppStatus = async (appId, status) => {
    try {
      await applicationsAPI.updateStatus(appId, { status });
      setApplicants(prev => prev.map(a => a._id === appId ? { ...a, status } : a));
      toast.success('Status updated');
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <div className="loading-spinner" style={{marginTop:100}} />;

  return (
    <div className="recruiter-page page-container">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">My Job Listings</h1>
          <p className="page-subtitle">{jobs.length} total postings</p>
        </div>
        <Link to="/post-job" className="btn btn-primary">+ Post New Job</Link>
      </div>

      {jobs.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📋</div>
          <h3>No jobs posted yet</h3>
          <Link to="/post-job" className="btn btn-primary" style={{marginTop:20}}>Post Your First Job</Link>
        </div>
      ) : (
        <div className="recruiter-layout">
          <div className="jobs-panel">
            {jobs.map(job => {
              const status = STATUS_LABELS[job.status] || STATUS_LABELS.pending;
              return (
                <div key={job._id} className={`recruiter-job-card card ${selectedJob?._id === job._id ? 'selected' : ''}`}>
                  <div className="rjc-header">
                    <div>
                      <h3 className="rjc-title">{job.title}</h3>
                      <p className="rjc-meta">{job.company} · {job.location}</p>
                    </div>
                    <span className={`badge ${status.class}`}>{status.label}</span>
                  </div>
                  <div className="rjc-stats">
                    <span>👥 {job.applicants?.length || 0} applicants</span>
                    <span>📅 {new Date(job.createdAt).toLocaleDateString()}</span>
                    <span>{job.jobType}</span>
                  </div>
                  <div className="rjc-actions">
                    <button className="btn btn-outline btn-sm" onClick={() => viewApplicants(job)}>
                      View Applicants
                    </button>
                    <Link to={`/jobs/${job._id}`} className="btn btn-outline btn-sm">Preview</Link>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteJob(job._id)}>Delete</button>
                  </div>
                </div>
              );
            })}
          </div>

          {selectedJob && (
            <div className="applicants-panel card">
              <div className="ap-header">
                <h2>Applicants for <span className="text-accent">{selectedJob.title}</span></h2>
                <button className="modal-close" onClick={() => setSelectedJob(null)}>✕</button>
              </div>
              {appLoading ? (
                <div className="loading-spinner" />
              ) : applicants.length === 0 ? (
                <div className="empty-state">
                  <div className="icon">👤</div>
                  <h3>No applicants yet</h3>
                </div>
              ) : (
                <div className="applicants-list">
                  {applicants.map(app => (
                    <div key={app._id} className="applicant-card">
                      <div className="applicant-avatar">{app.applicant?.name?.charAt(0)}</div>
                      <div className="applicant-info">
                        <h4>{app.applicant?.name}</h4>
                        <p className="text-muted text-sm">{app.applicant?.email}</p>
                        {app.applicant?.skills?.length > 0 && (
                          <div className="applicant-skills">
                            {app.applicant.skills.slice(0,3).map(s => (
                              <span key={s} className="skill-chip">{s}</span>
                            ))}
                          </div>
                        )}
                        {app.coverLetter && (
                          <p className="cover-letter-preview text-muted text-sm">"{app.coverLetter.slice(0,120)}..."</p>
                        )}
                      </div>
                      <div className="applicant-actions">
                        <span className={`badge ${APP_STATUS[app.status] || 'badge-gray'}`}>{app.status}</span>
                        <select className="form-input status-select"
                          value={app.status}
                          onChange={e => handleUpdateAppStatus(app._id, e.target.value)}>
                          {['applied','reviewing','shortlisted','rejected','hired'].map(s => (
                            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                          ))}
                        </select>
                        {app.resume && (
                          <a href={`/api/resume/${app.resume}`} target="_blank" rel="noreferrer"
                            className="btn btn-outline btn-sm">📄 Resume</a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RecruiterDashboard;
