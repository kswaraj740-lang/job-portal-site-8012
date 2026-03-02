import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  me: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
};

export const jobsAPI = {
  getAll: (params) => API.get('/jobs', { params }),
  getMy: () => API.get('/jobs/my'),
  getAll_admin: () => API.get('/jobs/all'),
  getById: (id) => API.get(`/jobs/${id}`),
  create: (data) => API.post('/jobs', data),
  update: (id, data) => API.put(`/jobs/${id}`, data),
  delete: (id) => API.delete(`/jobs/${id}`),
  updateStatus: (id, status) => API.patch(`/jobs/${id}/status`, { status }),
};

export const applicationsAPI = {
  apply: (jobId, formData) => API.post(`/applications/${jobId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  withdraw: (jobId) => API.delete(`/applications/${jobId}`),
  myApplications: () => API.get('/applications/my/list'),
  jobApplicants: (jobId) => API.get(`/applications/job/${jobId}`),
  updateStatus: (id, data) => API.patch(`/applications/${id}/status`, data),
};

export const resumeAPI = {
  upload: (formData) => API.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  download: (filename) => API.get(`/resume/${filename}`, { responseType: 'blob' }),
};

export const adminAPI = {
  stats: () => API.get('/admin/stats'),
  users: (params) => API.get('/admin/users', { params }),
  approveUser: (id, isApproved) => API.patch(`/admin/users/${id}/approve`, { isApproved }),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
};

export default API;
