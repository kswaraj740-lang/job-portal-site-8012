import React from 'react';
import { Link } from 'react-router-dom';
import './JobCard.css';

const typeColors = {
  'Full-time': 'badge-green',
  'Part-time': 'badge-yellow',
  'Contract': 'badge-purple',
  'Internship': 'badge-gray',
  'Remote': 'badge-purple',
};

const JobCard = ({ job, showStatus = false }) => {
  const salary = job.salary?.min
    ? `$${(job.salary.min / 1000).toFixed(0)}k–$${(job.salary.max / 1000).toFixed(0)}k`
    : 'Competitive';

  const posted = new Date(job.createdAt);
  const daysAgo = Math.floor((Date.now() - posted.getTime()) / (1000 * 60 * 60 * 24));
  const timeAgo = daysAgo === 0 ? 'Today' : daysAgo === 1 ? '1 day ago' : `${daysAgo} days ago`;

  const statusColors = {
    pending: 'badge-yellow',
    approved: 'badge-green',
    rejected: 'badge-red',
    closed: 'badge-gray',
  };

  return (
    <Link to={`/jobs/${job._id}`} className="job-card">
      <div className="job-card-top">
        <div className="job-company-logo">{job.company?.charAt(0) || '?'}</div>
        <div className="job-meta">
          <span className={`badge ${typeColors[job.jobType] || 'badge-gray'}`}>{job.jobType}</span>
          {showStatus && (
            <span className={`badge ${statusColors[job.status] || 'badge-gray'}`}>{job.status}</span>
          )}
        </div>
      </div>

      <h3 className="job-title">{job.title}</h3>
      <p className="job-company">{job.company}</p>

      <div className="job-details">
        <span className="job-detail">📍 {job.location}</span>
        <span className="job-detail">💰 {salary}</span>
        <span className="job-detail">🎯 {job.experienceLevel}</span>
      </div>

      {job.skills?.length > 0 && (
        <div className="job-skills">
          {job.skills.slice(0, 3).map(s => (
            <span key={s} className="skill-chip">{s}</span>
          ))}
          {job.skills.length > 3 && <span className="skill-chip">+{job.skills.length - 3}</span>}
        </div>
      )}

      <div className="job-card-footer">
        <span className="job-time">{timeAgo}</span>
        <span className="job-apply">View Details →</span>
      </div>
    </Link>
  );
};

export default JobCard;
