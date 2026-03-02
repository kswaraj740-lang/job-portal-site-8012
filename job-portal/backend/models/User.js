const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['jobseeker', 'recruiter', 'admin'], default: 'jobseeker' },
  isApproved: { type: Boolean, default: true }, // recruiters need admin approval
  profilePicture: { type: String, default: '' },
  // Jobseeker fields
  resume: { type: String, default: '' },
  resumeOriginalName: { type: String, default: '' },
  skills: [String],
  experience: { type: String, default: '' },
  education: { type: String, default: '' },
  bio: { type: String, default: '' },
  // Recruiter fields
  company: { type: String, default: '' },
  companyWebsite: { type: String, default: '' },
  companyDescription: { type: String, default: '' },
  phone: { type: String, default: '' },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
