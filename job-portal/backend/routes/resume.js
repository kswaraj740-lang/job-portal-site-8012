const express = require('express');
const router = express.Router();
const path = require('path');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @POST /api/resume/upload — Jobseeker: upload resume to profile
router.post('/upload', protect, authorize('jobseeker'), upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { resume: req.file.filename, resumeOriginalName: req.file.originalname },
      { new: true }
    ).select('-password');
    res.json({ message: 'Resume uploaded', resume: user.resume, resumeOriginalName: user.resumeOriginalName });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/resume/:filename — Download resume
router.get('/:filename', protect, async (req, res) => {
  const filePath = path.join(__dirname, '../uploads', req.params.filename);
  res.download(filePath, (err) => {
    if (err) res.status(404).json({ message: 'File not found' });
  });
});

module.exports = router;
