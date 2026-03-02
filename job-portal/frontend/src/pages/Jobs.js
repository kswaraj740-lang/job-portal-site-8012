import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { jobsAPI } from '../utils/api';
import JobCard from '../components/JobCard';
import './Jobs.css';

const CATEGORIES = ['', 'Technology', 'Design', 'Marketing', 'Finance', 'Healthcare', 'Education', 'Engineering', 'Sales'];
const JOB_TYPES = ['', 'Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'];
const EXP_LEVELS = ['', 'Entry', 'Mid', 'Senior', 'Lead', 'Executive'];

const Jobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    jobType: '',
    experienceLevel: '',
    location: '',
  });

  const fetchJobs = async (page = 1) => {
    setLoading(true);
    try {
      const params = { ...filters, page, limit: 12 };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await jobsAPI.getAll(params);
      setJobs(res.data.jobs);
      setTotal(res.data.total);
      setPages(res.data.pages);
      setCurrentPage(res.data.currentPage);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(1); }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs(1);
  };

  return (
    <div className="jobs-page page-container">
      <div className="jobs-header page-header">
        <h1 className="page-title">Browse Jobs</h1>
        <p className="page-subtitle">{total} opportunities available</p>
      </div>

      <div className="jobs-layout">
        {/* Sidebar Filters */}
        <aside className="filters-sidebar card">
          <h3 className="filters-title">Filters</h3>

          <form onSubmit={handleSearchSubmit} className="filter-search">
            <input className="form-input" type="text" placeholder="Job title, company..."
              value={filters.search}
              onChange={e => handleFilterChange('search', e.target.value)} />
          </form>

          <div className="filter-group">
            <label className="form-label">Location</label>
            <input className="form-input" type="text" placeholder="City, remote..."
              value={filters.location}
              onChange={e => handleFilterChange('location', e.target.value)} />
          </div>

          <div className="filter-group">
            <label className="form-label">Category</label>
            <select className="form-input" value={filters.category}
              onChange={e => handleFilterChange('category', e.target.value)}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c || 'All Categories'}</option>)}
            </select>
          </div>

          <div className="filter-group">
            <label className="form-label">Job Type</label>
            <div className="filter-options">
              {JOB_TYPES.filter(t => t).map(type => (
                <button key={type} type="button"
                  className={`filter-tag ${filters.jobType === type ? 'active' : ''}`}
                  onClick={() => handleFilterChange('jobType', filters.jobType === type ? '' : type)}>
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label className="form-label">Experience</label>
            <div className="filter-options">
              {EXP_LEVELS.filter(l => l).map(level => (
                <button key={level} type="button"
                  className={`filter-tag ${filters.experienceLevel === level ? 'active' : ''}`}
                  onClick={() => handleFilterChange('experienceLevel', filters.experienceLevel === level ? '' : level)}>
                  {level}
                </button>
              ))}
            </div>
          </div>

          <button className="btn btn-outline btn-full"
            onClick={() => setFilters({ search: '', category: '', jobType: '', experienceLevel: '', location: '' })}>
            Clear Filters
          </button>
        </aside>

        {/* Job Listings */}
        <main className="jobs-main">
          {loading ? (
            <div className="loading-spinner" />
          ) : jobs.length > 0 ? (
            <>
              <div className="jobs-grid">
                {jobs.map(job => <JobCard key={job._id} job={job} />)}
              </div>
              {pages > 1 && (
                <div className="pagination">
                  {[...Array(pages)].map((_, i) => (
                    <button key={i}
                      className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                      onClick={() => fetchJobs(i + 1)}>
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <div className="icon">🔍</div>
              <h3>No jobs found</h3>
              <p>Try adjusting your filters or search terms</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Jobs;
