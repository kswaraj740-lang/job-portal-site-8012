import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobsAPI, applicationsAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './JobDetail.css';

const JobDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyForm, setApplyForm] = useState({ coverLetter: '', resume: null });

  useEffect(() => {
    jobsAPI.getById(id).then(res => {
      setJob(res.data);
      setLoading(false);
    }).catch(() => { toast.error('Job not found'); navigate('/jobs'); });

    if (user?.role === 'jobseeker') {
      applicationsAPI.myApplications().then(res => {
        setHasApplied(res.data.some(app => app.job?._id === id));
      }).catch(() => {});
    }
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    setApplying(true);
    try {
      const formData = new FormData();
      formData.append('coverLetter', applyForm.coverLetter);
      if (applyForm.resume) formData.append('resume', applyForm.resume);
      await applicationsAPI.apply(id, formData);
      setHasApplied(true);
      setShowApplyModal(false);
      toast.success('Application submitted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Application failed');
    } finally {
      setApplying(false);
    }
  };

  const handleWithdraw = async () => {
    if (!window.confirm('Withdraw your application?')) return;
    try {
      await applicationsAPI.withdraw(id);
      setHasApplied(false);
      toast.success('Application withdrawn');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to withdraw');
    }
  };

  if (loading) return <div className="loading-spinner" style={{marginTop: '100px'}} />;
  if (!job) return null;

  const salary = job.salary?.min
    ? `$${job.salary.min.toLocaleString()} – $${job.salary.max.toLocaleString()} / ${job.salary.period}`
    : 'Competitive';

  return (
    <div className="job-detail-page page-container">
      <div className="job-detail-layout">
        {/* Main Content */}
        <main className="job-detail-main">
          <div className="job-detail-header card">
            <div className="detail-company-logo">{job.company?.charAt(0)}</div>
            <div className="detail-header-info">
              <div className="detail-badges">
                <span className="badge badge-purple">{job.jobType}</span>
                <span className="badge badge-gray">{job.experienceLevel} Level</span>
                <span className="badge badge-green">{job.category}</span>
              </div>
              <h1 className="detail-title">{job.title}</h1>
              <p className="detail-company">{job.company}</p>
              <div className="detail-meta">
                <span>📍 {job.location}</span>
                <span>💰 {salary}</span>
                <span>📅 Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                {job.deadline && <span>⏰ Deadline: {new Date(job.deadline).toLocaleDateString()}</span>}
              </div>
            </div>
          </div>

          <div className="card" style={{marginTop: 16}}>
            <h2 className="section-heading">Job Description</h2>
            <p className="job-description">{job.description}</p>

            {job.requirements?.length > 0 && (
              <>
                <h2 className="section-heading">Requirements</h2>
                <ul className="job-list">
                  {job.requirements.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </>
            )}

            {job.responsibilities?.length > 0 && (
              <>
                <h2 className="section-heading">Responsibilities</h2>
                <ul className="job-list">
                  {job.responsibilities.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </>
            )}

            {job.skills?.length > 0 && (
              <>
                <h2 className="section-heading">Required Skills</h2>
                <div className="skills-list">
                  {job.skills.map(s => <span key={s} className="skill-chip">{s}</span>)}
                </div>
              </>
            )}
          </div>
        </main>

        {/* Sidebar */}
        <aside className="job-detail-sidebar">
          <div className="card apply-card">
            {user?.role === 'jobseeker' ? (
              <>
                {hasApplied ? (
                  <>
                    <div className="applied-badge">✅ Application Submitted</div>
                    <p className="text-muted text-sm" style={{marginBottom:16}}>You have already applied for this position.</p>
                    <button className="btn btn-danger btn-full" onClick={handleWithdraw}>Withdraw Application</button>
                  </>
                ) : (
                  <button className="btn btn-primary btn-full btn-lg" onClick={() => setShowApplyModal(true)}>
                    Apply Now →
                  </button>
                )}
              </>
            ) : !user ? (
              <button className="btn btn-primary btn-full btn-lg" onClick={() => navigate('/login')}>
                Sign In to Apply
              </button>
            ) : (
              <p className="text-muted text-center text-sm">Only job seekers can apply.</p>
            )}
          </div>

          <div className="card company-card">
            <h3>About the Company</h3>
            <div className="company-logo-lg">{job.postedBy?.company?.charAt(0) || job.company?.charAt(0)}</div>
            <h4>{job.postedBy?.company || job.company}</h4>
            {job.postedBy?.companyDescription && <p className="text-muted text-sm">{job.postedBy.companyDescription}</p>}
            {job.postedBy?.companyWebsite && (
              <a href={job.postedBy.companyWebsite} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm btn-full">
                Visit Website
              </a>
            )}
          </div>
        </aside>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="modal-overlay" onClick={() => setShowApplyModal(false)}>
          <div className="modal-card card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Apply for {job.title}</h2>
              <button className="modal-close" onClick={() => setShowApplyModal(false)}>✕</button>
            </div>
            <form onSubmit={handleApply}>
              <div className="form-group">
                <label className="form-label">Cover Letter</label>
                <textarea className="form-input" rows={5}
                  placeholder="Tell the recruiter why you're a great fit..."
                  value={applyForm.coverLetter}
                  onChange={e => setApplyForm({...applyForm, coverLetter: e.target.value})}
                  style={{resize: 'vertical'}}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Resume (PDF/DOC) — Optional if already uploaded</label>
                <input type="file" accept=".pdf,.doc,.docx" className="form-input"
                  onChange={e => setApplyForm({...applyForm, resume: e.target.files[0]})} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowApplyModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={applying}>
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetail;
