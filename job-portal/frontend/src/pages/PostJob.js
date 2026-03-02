import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { jobsAPI } from '../utils/api';
import { toast } from 'react-toastify';
import './PostJob.css';

const CATEGORIES = ['Technology', 'Design', 'Marketing', 'Finance', 'Healthcare', 'Education', 'Engineering', 'Sales', 'Other'];

const PostJob = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', company: '', location: '',
    jobType: 'Full-time', category: 'Technology', experienceLevel: 'Mid',
    requirements: [''], responsibilities: [''], skills: [''],
    salary: { min: '', max: '', currency: 'USD', period: 'year' },
    deadline: '',
  });

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }));
  const setList = (key, i, val) => setForm(p => ({
    ...p, [key]: p[key].map((x, idx) => idx === i ? val : x)
  }));
  const addListItem = (key) => setForm(p => ({ ...p, [key]: [...p[key], ''] }));
  const removeListItem = (key, i) => setForm(p => ({ ...p, [key]: p[key].filter((_, idx) => idx !== i) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        requirements: form.requirements.filter(r => r.trim()),
        responsibilities: form.responsibilities.filter(r => r.trim()),
        skills: form.skills.filter(s => s.trim()),
        salary: { ...form.salary, min: Number(form.salary.min), max: Number(form.salary.max) },
      };
      await jobsAPI.create(payload);
      toast.success('Job posted! Awaiting admin approval.');
      navigate('/recruiter/jobs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  const ListField = ({ label, fieldKey }) => (
    <div className="form-group">
      <label className="form-label">{label}</label>
      {form[fieldKey].map((item, i) => (
        <div key={i} className="list-input-row">
          <input className="form-input" type="text" value={item}
            placeholder={`${label} item ${i + 1}`}
            onChange={e => setList(fieldKey, i, e.target.value)} />
          {form[fieldKey].length > 1 && (
            <button type="button" className="remove-btn" onClick={() => removeListItem(fieldKey, i)}>✕</button>
          )}
        </div>
      ))}
      <button type="button" className="btn btn-outline btn-sm" onClick={() => addListItem(fieldKey)}>
        + Add {label.slice(0, -1)}
      </button>
    </div>
  );

  return (
    <div className="post-job-page page-container">
      <div className="page-header">
        <h1 className="page-title">Post a New Job</h1>
        <p className="page-subtitle">Fill in the details below. Job will be reviewed by admin before going live.</p>
      </div>

      <form onSubmit={handleSubmit} className="post-job-form">
        <div className="form-section card">
          <h2 className="form-section-title">Basic Information</h2>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Job Title *</label>
              <input className="form-input" type="text" placeholder="e.g. Senior React Developer"
                value={form.title} onChange={e => set('title', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Company Name *</label>
              <input className="form-input" type="text" placeholder="Your company name"
                value={form.company} onChange={e => set('company', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Location *</label>
              <input className="form-input" type="text" placeholder="e.g. New York, NY or Remote"
                value={form.location} onChange={e => set('location', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-input" value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Job Type</label>
              <select className="form-input" value={form.jobType} onChange={e => set('jobType', e.target.value)}>
                {['Full-time','Part-time','Contract','Internship','Remote'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Experience Level</label>
              <select className="form-input" value={form.experienceLevel} onChange={e => set('experienceLevel', e.target.value)}>
                {['Entry','Mid','Senior','Lead','Executive'].map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Job Description *</label>
            <textarea className="form-input" rows={6}
              placeholder="Describe the role, team, and what the candidate will do..."
              value={form.description} onChange={e => set('description', e.target.value)}
              style={{resize:'vertical'}} required />
          </div>
        </div>

        <div className="form-section card">
          <h2 className="form-section-title">Compensation & Deadline</h2>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Min Salary (USD/year)</label>
              <input className="form-input" type="number" placeholder="e.g. 80000"
                value={form.salary.min} onChange={e => setForm(p => ({...p, salary: {...p.salary, min: e.target.value}}))} />
            </div>
            <div className="form-group">
              <label className="form-label">Max Salary (USD/year)</label>
              <input className="form-input" type="number" placeholder="e.g. 120000"
                value={form.salary.max} onChange={e => setForm(p => ({...p, salary: {...p.salary, max: e.target.value}}))} />
            </div>
            <div className="form-group">
              <label className="form-label">Application Deadline</label>
              <input className="form-input" type="date"
                value={form.deadline} onChange={e => set('deadline', e.target.value)} />
            </div>
          </div>
        </div>

        <div className="form-section card">
          <h2 className="form-section-title">Details</h2>
          <ListField label="Requirements" fieldKey="requirements" />
          <ListField label="Responsibilities" fieldKey="responsibilities" />
          <ListField label="Skills" fieldKey="skills" />
        </div>

        <div className="form-actions">
          <Link to="/recruiter/jobs" className="btn btn-outline">Cancel</Link>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Posting...' : '📤 Submit for Review'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostJob;
