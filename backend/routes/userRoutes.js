import express from 'express';
import asyncHandler from 'express-async-handler';
import User from '../models/userModel.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Get current user profile
// @route   GET /api/users/me
// @access  Private
router.get('/me', protect, asyncHandler(async (req, res) => {
  try {
    console.log('Fetching profile for user:', req.user._id);
    
    if (!req.user) {
      console.log('No user found in request object');
      res.status(401);
      throw new Error('Not authorized');
    }

    const user = await User.findById(req.user._id)
      .populate('savedJobs')
      .select('-password');

    if (!user) {
      console.log('User not found in database:', req.user._id);
      res.status(404);
      throw new Error('User not found');
    }

    console.log('Profile fetched successfully');
    res.json(user);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(error.status || 500);
    throw new Error(error.message || 'Error fetching profile');
  }
}));

// @desc    Update user profile
// @route   PUT /api/users/me
// @access  Private
router.put('/me', protect, asyncHandler(async (req, res) => {
  try {
    console.log('Updating profile for user:', req.user._id);
    console.log('Update data:', req.body);

    const user = await User.findById(req.user._id);

    if (!user) {
      console.log('User not found for update:', req.user._id);
      res.status(404);
      throw new Error('User not found');
    }

    // Update only the fields that are provided
    const updates = {
      name: req.body.name || user.name,
      email: req.body.email || user.email,
      phone: req.body.phone || user.phone,
      bio: req.body.bio || user.bio,
      skills: req.body.skills || user.skills,
      experience: req.body.experience || user.experience,
      education: req.body.education || user.education
    };

    // If password is provided, update it
    if (req.body.password) {
      user.password = req.body.password;
      await user.save(); // Save separately to trigger password hashing
    }

    // Update user with new data
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      console.log('Update failed for user:', req.user._id);
      res.status(400);
      throw new Error('Failed to update profile');
    }

    console.log('Profile updated successfully');
    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(error.status || 500);
    throw new Error(error.message || 'Error updating profile');
  }
}));

// @desc    Save job
// @route   POST /api/users/saved-jobs/:jobId
// @access  Private/JobSeeker
router.post('/saved-jobs/:jobId', protect, authorize('jobseeker'), asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const jobId = req.params.jobId;

  if (user.savedJobs.includes(jobId)) {
    res.status(400);
    throw new Error('Job already saved');
  }

  user.savedJobs.push(jobId);
  await user.save();

  res.status(201).json({ message: 'Job saved successfully' });
}));

// @desc    Get saved jobs
// @route   GET /api/users/saved-jobs
// @access  Private/JobSeeker
router.get('/saved-jobs', protect, authorize('jobseeker'), asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('savedJobs');
  res.json(user.savedJobs);
}));

// @desc    Remove saved job
// @route   DELETE /api/users/saved-jobs/:jobId
// @access  Private/JobSeeker
router.delete('/saved-jobs/:jobId', protect, authorize('jobseeker'), asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const jobId = req.params.jobId;

  if (!user.savedJobs.includes(jobId)) {
    res.status(404);
    throw new Error('Job not found in saved jobs');
  }

  user.savedJobs = user.savedJobs.filter(id => id.toString() !== jobId);
  await user.save();

  res.json({ message: 'Job removed from saved jobs' });
}));

// @desc    Get all users (admin only)
// @route   GET /api/users
// @access  Private/Admin
router.get('/', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-password');
  res.json(users);
}));

// @desc    Delete user (admin only)
// @route   DELETE /api/users/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    await user.remove();
    res.json({ message: 'User removed' });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
}));

export default router; 