const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'secret', { expiresIn: '30d' });

// @POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, company } = req.body;
    if (await User.findOne({ email }))
      return res.status(400).json({ message: 'Email already registered' });

    const userData = { name, email, password, role: role || 'jobseeker' };
    if (role === 'recruiter') {
      userData.company = company || '';
      userData.isApproved = false; // Recruiters need approval
    }

    const user = await User.create(userData);
    res.status(201).json({
      _id: user._id, name: user.name, email: user.email,
      role: user.role, isApproved: user.isApproved,
      token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });

    res.json({
      _id: user._id, name: user.name, email: user.email,
      role: user.role, isApproved: user.isApproved,
      resume: user.resume, resumeOriginalName: user.resumeOriginalName,
      skills: user.skills, company: user.company, bio: user.bio,
      token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.json(user);
});

// @PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const fields = ['name', 'bio', 'skills', 'experience', 'education', 'phone', 'company', 'companyWebsite', 'companyDescription'];
    fields.forEach(f => { if (req.body[f] !== undefined) user[f] = req.body[f]; });
    if (req.body.password) user.password = req.body.password;
    const updated = await user.save();
    res.json({ ...updated.toObject(), password: undefined, token: generateToken(updated._id) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
