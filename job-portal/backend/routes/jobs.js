const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const { protect, authorize, requireApproved } = require('../middleware/auth');

// @GET /api/jobs — Public: get approved jobs
router.get('/', async (req, res) => {
  try {
    const { search, category, jobType, location, experienceLevel, page = 1, limit = 10 } = req.query;
    const query = { status: 'approved' };
    if (search) query.$or = [{ title: new RegExp(search, 'i') }, { company: new RegExp(search, 'i') }];
    if (category) query.category = category;
    if (jobType) query.jobType = jobType;
    if (location) query.location = new RegExp(location, 'i');
    if (experienceLevel) query.experienceLevel = experienceLevel;

    const total = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .populate('postedBy', 'name email company')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ jobs, total, pages: Math.ceil(total / limit), currentPage: Number(page) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/jobs/all — Admin: get all jobs
router.get('/all', protect, authorize('admin'), async (req, res) => {
  try {
    const jobs = await Job.find().populate('postedBy', 'name email company').sort('-createdAt');
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/jobs/my — Recruiter: get own jobs
router.get('/my', protect, authorize('recruiter'), async (req, res) => {
  try {
    const jobs = await Job.find({ postedBy: req.user._id }).sort('-createdAt');
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/jobs/:id
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy', 'name email company companyWebsite companyDescription');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @POST /api/jobs — Recruiter: create job
router.post('/', protect, authorize('recruiter'), requireApproved, async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, postedBy: req.user._id, status: 'pending' });
    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @PUT /api/jobs/:id — Recruiter: update own job
router.put('/:id', protect, authorize('recruiter'), async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, postedBy: req.user._id });
    if (!job) return res.status(404).json({ message: 'Job not found or unauthorized' });
    Object.assign(job, req.body);
    const updated = await job.save();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @DELETE /api/jobs/:id — Recruiter or Admin
router.delete('/:id', protect, authorize('recruiter', 'admin'), async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, postedBy: req.user._id };
    const job = await Job.findOneAndDelete(query);
    if (!job) return res.status(404).json({ message: 'Job not found or unauthorized' });
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @PATCH /api/jobs/:id/status — Admin: approve/reject
router.patch('/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const job = await Job.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
