import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { jobsAPI } from '../utils/api';
import JobCard from '../components/JobCard';
import './Home.css';

const CATEGORIES = ['Technology', 'Design', 'Marketing', 'Finance', 'Healthcare', 'Education', 'Engineering', 'Sales'];

const Home = () => {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    jobsAPI.getAll({ limit: 6 }).then(res => {
      setFeaturedJobs(res.data.jobs);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?search=${searchQuery}`);
  };

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-orb orb1" />
          <div className="hero-orb orb2" />
          <div className="hero-grid" />
        </div>
        <div className="hero-content page-container">
          <div className="hero-badge">
            <span>✨ 10,000+ opportunities await</span>
          </div>
          <h1 className="hero-title">
            Find Your <span className="gradient-text">Dream Career</span>
            <br />Without The Hustle
          </h1>
          <p className="hero-subtitle">
            Connect with top companies, upload your resume, and land your next role with TalentFlow — the modern job portal built for ambitious people.
          </p>

          <form className="search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              className="search-input"
              placeholder="Search jobs, companies, or skills..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-primary search-btn">
              🔍 Search
            </button>
          </form>

          <div className="hero-stats">
            <div className="stat"><span className="stat-num">12k+</span><span className="stat-label">Active Jobs</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-num">3.2k+</span><span className="stat-label">Companies</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-num">95%</span><span className="stat-label">Hire Rate</span></div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section page-container">
        <h2 className="section-title">Browse by Category</h2>
        <div className="categories-grid">
          {CATEGORIES.map(cat => (
            <Link key={cat} to={`/jobs?category=${cat}`} className="category-chip">
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="featured-section page-container">
        <div className="section-header">
          <h2 className="section-title">Latest Opportunities</h2>
          <Link to="/jobs" className="btn btn-outline btn-sm">View All →</Link>
        </div>
        {loading ? (
          <div className="loading-spinner" />
        ) : featuredJobs.length > 0 ? (
          <div className="featured-grid">
            {featuredJobs.map(job => <JobCard key={job._id} job={job} />)}
          </div>
        ) : (
          <div className="empty-state">
            <div className="icon">💼</div>
            <h3>No jobs posted yet</h3>
            <p>Be the first to post a job opportunity!</p>
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="cta-section page-container">
        <div className="cta-card">
          <div className="cta-left">
            <h2>Ready to hire top talent?</h2>
            <p>Post your job openings and connect with thousands of qualified candidates.</p>
            <Link to="/register" className="btn btn-primary btn-lg">Start Recruiting →</Link>
          </div>
          <div className="cta-right">
            <div className="cta-visual">🚀</div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
