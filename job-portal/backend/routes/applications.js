const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @POST /api/applications/:jobId — Jobseeker: apply
router.post('/:jobId', protect, authorize('jobseeker'), upload.single('resume'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job || job.status !== 'approved') return res.status(404).json({ message: 'Job not available' });

    const existing = await Application.findOne({ job: req.params.jobId, applicant: req.user._id });
    if (existing) return res.status(400).json({ message: 'Already applied to this job' });

    const appData = {
      job: req.params.jobId,
      applicant: req.user._id,
      coverLetter: req.body.coverLetter || '',
    };

    if (req.file) {
      appData.resume = req.file.filename;
      appData.resumeOriginalName = req.file.originalname;
    } else if (req.user.resume) {
      appData.resume = req.user.resume;
      appData.resumeOriginalName = req.user.resumeOriginalName;
    }

    const application = await Application.create(appData);
    await Job.findByIdAndUpdate(req.params.jobId, { $push: { applicants: application._id } });
    res.status(201).json(application);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Already applied' });
    res.status(500).json({ message: err.message });
  }
});

// @DELETE /api/applications/:jobId — Jobseeker: withdraw
router.delete('/:jobId', protect, authorize('jobseeker'), async (req, res) => {
  try {
    const app = await Application.findOneAndDelete({ job: req.params.jobId, applicant: req.user._id });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    await Job.findByIdAndUpdate(req.params.jobId, { $pull: { applicants: app._id } });
    res.json({ message: 'Application withdrawn' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/applications/my — Jobseeker: get own applications
router.get('/my/list', protect, authorize('jobseeker'), async (req, res) => {
  try {
    const apps = await Application.find({ applicant: req.user._id })
      .populate('job', 'title company location jobType status')
      .sort('-createdAt');
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/applications/job/:jobId — Recruiter: get applicants for a job
router.get('/job/:jobId', protect, authorize('recruiter', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (req.user.role === 'recruiter' && job.postedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Unauthorized' });

    const apps = await Application.find({ job: req.params.jobId })
      .populate('applicant', 'name email skills experience education resume resumeOriginalName bio')
      .sort('-createdAt');
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @PATCH /api/applications/:id/status — Recruiter: update application status
router.patch('/:id/status', protect, authorize('recruiter', 'admin'), async (req, res) => {
  try {
    const { status, recruiterNotes } = req.body;
    const app = await Application.findByIdAndUpdate(req.params.id, { status, recruiterNotes }, { new: true });
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
