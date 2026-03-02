import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI, resumeAPI } from '../utils/api';
import { toast } from 'react-toastify';
import './Profile.css';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    skills: user?.skills?.join(', ') || '',
    experience: user?.experience || '',
    education: user?.education || '',
    company: user?.company || '',
    companyWebsite: user?.companyWebsite || '',
    companyDescription: user?.companyDescription || '',
    phone: user?.phone || '',
  });
  const [saving, setSaving] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, skills: form.skills.split(',').map(s => s.trim()).filter(Boolean) };
      const res = await authAPI.updateProfile(payload);
      updateUser(res.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async () => {
    if (!resumeFile) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', resumeFile);
      const res = await resumeAPI.upload(formData);
      updateUser({ resume: res.data.resume, resumeOriginalName: res.data.resumeOriginalName });
      toast.success('Resume uploaded!');
      setResumeFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const set = (k, v) => setForm(p => ({...p, [k]: v}));

  return (
    <div className="profile-page page-container">
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Keep your profile up to date to attract recruiters</p>
      </div>

      <div className="profile-layout">
        {/* Profile Sidebar */}
        <aside className="profile-sidebar">
          <div className="card profile-card">
            <div className="profile-avatar">{user?.name?.charAt(0)}</div>
            <h2 className="profile-name">{user?.name}</h2>
            <p className="profile-email">{user?.email}</p>
            <span className={`badge ${user?.role === 'admin' ? 'badge-red' : user?.role === 'recruiter' ? 'badge-purple' : 'badge-gray'}`}>
              {user?.role}
            </span>
            {user?.role === 'recruiter' && (
              <span className={`badge ${user?.isApproved ? 'badge-green' : 'badge-yellow'}`} style={{marginLeft:6}}>
                {user?.isApproved ? 'Verified' : 'Pending Approval'}
              </span>
            )}
          </div>

          {user?.role === 'jobseeker' && (
            <div className="card resume-card">
              <h3>Resume</h3>
              {user?.resume ? (
                <div className="resume-current">
                  <span>📄 {user.resumeOriginalName || 'resume.pdf'}</span>
                  <a href={`/api/resume/${user.resume}`} target="_blank" rel="noreferrer"
                    className="btn btn-outline btn-sm">Download</a>
                </div>
              ) : (
                <p className="text-muted text-sm">No resume uploaded yet</p>
              )}
              <div className="resume-upload">
                <input type="file" accept=".pdf,.doc,.docx"
                  onChange={e => setResumeFile(e.target.files[0])} />
                {resumeFile && (
                  <button className="btn btn-primary btn-sm" onClick={handleResumeUpload} disabled={uploading}>
                    {uploading ? 'Uploading...' : 'Upload'}
                  </button>
                )}
              </div>
            </div>
          )}
        </aside>

        {/* Profile Form */}
        <main className="profile-main">
          <form onSubmit={handleSave} className="card">
            <h2 className="form-section-title">Personal Information</h2>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" type="text" value={form.name} onChange={e => set('name', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" type="tel" placeholder="+1 (555) 000-0000" value={form.phone} onChange={e => set('phone', e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea className="form-input" rows={3} placeholder="Tell us about yourself..."
                value={form.bio} onChange={e => set('bio', e.target.value)} style={{resize:'vertical'}} />
            </div>

            {user?.role === 'jobseeker' && (
              <>
                <h2 className="form-section-title" style={{marginTop:24}}>Professional Details</h2>
                <div className="form-group">
                  <label className="form-label">Skills (comma-separated)</label>
                  <input className="form-input" type="text" placeholder="React, Node.js, MongoDB..."
                    value={form.skills} onChange={e => set('skills', e.target.value)} />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Experience</label>
                    <input className="form-input" type="text" placeholder="e.g. 3 years as Frontend Dev"
                      value={form.experience} onChange={e => set('experience', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Education</label>
                    <input className="form-input" type="text" placeholder="e.g. B.S. Computer Science"
                      value={form.education} onChange={e => set('education', e.target.value)} />
                  </div>
                </div>
              </>
            )}

            {user?.role === 'recruiter' && (
              <>
                <h2 className="form-section-title" style={{marginTop:24}}>Company Information</h2>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Company Name</label>
                    <input className="form-input" type="text" value={form.company} onChange={e => set('company', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Company Website</label>
                    <input className="form-input" type="url" placeholder="https://..." value={form.companyWebsite} onChange={e => set('companyWebsite', e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Company Description</label>
                  <textarea className="form-input" rows={3} placeholder="What does your company do?"
                    value={form.companyDescription} onChange={e => set('companyDescription', e.target.value)} style={{resize:'vertical'}} />
                </div>
              </>
            )}

            <div style={{marginTop:24}}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : '💾 Save Changes'}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default Profile;
