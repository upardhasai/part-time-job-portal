import express from 'express';
import asyncHandler from 'express-async-handler';
import Job from '../models/jobModel.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Get all jobs
// @route   GET /api/jobs
// @access  Public
router.get('/', asyncHandler(async (req, res) => {
  try {
    console.log('Fetching jobs with query:', req.query);
    const { search, type, location, experience } = req.query;
    const query = {};

    // Search functionality
    if (search) {
      console.log('Applying search filter:', search);
      query.$text = { $search: search };
    }

    // Filters
    if (type) {
      console.log('Applying type filter:', type);
      query.type = type;
    }
    if (location) {
      console.log('Applying location filter:', location);
      query.location = { $regex: location, $options: 'i' };
    }
    if (experience) {
      console.log('Applying experience filter:', experience);
      query.experience = experience;
    }

    console.log('Final query:', JSON.stringify(query, null, 2));
    const jobs = await Job.find(query)
      .populate('employer', 'name company')
      .sort('-createdAt');

    console.log(`Found ${jobs.length} jobs`);
    res.json(jobs);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500);
    throw new Error('Failed to fetch jobs');
  }
}));

// @desc    Create a job
// @route   POST /api/jobs
// @access  Private/Employer
router.post('/', protect, authorize('employer', 'admin'), asyncHandler(async (req, res) => {
  try {
    console.log('=== Job Creation Request ===');
    console.log('User:', req.user);
    console.log('Request Body:', req.body);

    // Validate required fields
    const requiredFields = ['title', 'company', 'location', 'type', 'description', 'requirements', 'salary', 'experience', 'skills'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
      console.log('Missing required fields:', missingFields);
      res.status(400);
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }

    // Validate job type
    const validTypes = ['Part-Time', 'Temporary', 'Internship'];
    if (!validTypes.includes(req.body.type)) {
      console.log('Invalid job type:', req.body.type);
      res.status(400);
      throw new Error(`Invalid job type. Must be one of: ${validTypes.join(', ')}`);
    }

    // Validate experience level
    const validExperience = ['Entry Level', 'Intermediate', 'Senior'];
    if (!validExperience.includes(req.body.experience)) {
      console.log('Invalid experience level:', req.body.experience);
      res.status(400);
      throw new Error(`Invalid experience level. Must be one of: ${validExperience.join(', ')}`);
    }

    // Validate salary
    if (!req.body.salary || typeof req.body.salary.min !== 'number' || typeof req.body.salary.max !== 'number') {
      console.log('Invalid salary structure:', req.body.salary);
      res.status(400);
      throw new Error('Salary must include min and max values as numbers');
    }

    if (req.body.salary.min > req.body.salary.max) {
      console.log('Invalid salary range:', req.body.salary);
      res.status(400);
      throw new Error('Minimum salary cannot be greater than maximum salary');
    }

    // Validate skills
    if (!Array.isArray(req.body.skills) || req.body.skills.length === 0) {
      console.log('Invalid skills:', req.body.skills);
      res.status(400);
      throw new Error('Skills must be a non-empty array');
    }

    // Create job object with validated data
    const jobData = {
      title: req.body.title,
      company: req.body.company,
      location: req.body.location,
      type: req.body.type,
      description: req.body.description,
      requirements: req.body.requirements,
      salary: {
        min: req.body.salary.min,
        max: req.body.salary.max,
        currency: req.body.salary.currency || 'USD'
      },
      experience: req.body.experience,
      skills: req.body.skills,
      employer: req.user._id,
      status: 'open'
    };

    console.log('Creating job with data:', jobData);

    const job = new Job(jobData);
    const createdJob = await job.save();

    if (!createdJob) {
      console.log('Failed to save job - no document returned');
      res.status(500);
      throw new Error('Failed to create job');
    }

    console.log('Job created successfully:', {
      id: createdJob._id,
      title: createdJob.title,
      company: createdJob.company
    });

    res.status(201).json(createdJob);
  } catch (error) {
    console.error('Error in job creation:', error);
    console.error('Stack trace:', error.stack);
    res.status(error.status || 500);
    throw new Error(error.message || 'Failed to create job');
  }
}));

// @desc    Get job by ID
// @route   GET /api/jobs/:id
// @access  Public
router.get('/:id', asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate('employer', 'name company')
    .populate('applications.applicant', 'name email');

  if (job) {
    res.json(job);
  } else {
    res.status(404);
    throw new Error('Job not found');
  }
}));

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Private/Employer
router.put('/:id', protect, authorize('employer', 'admin'), asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  // Check if user is job owner
  if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this job');
  }

  const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.json(updatedJob);
}));

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private/Employer
router.delete('/:id', protect, authorize('employer', 'admin'), asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  // Check if user is job owner
  if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this job');
  }

  await job.remove();
  res.json({ message: 'Job removed' });
}));

// @desc    Apply for job
// @route   POST /api/jobs/:id/apply
// @access  Private/JobSeeker
router.post('/:id/apply', protect, authorize('jobseeker'), asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  // Check if already applied
  const alreadyApplied = job.applications.find(
    (app) => app.applicant.toString() === req.user._id.toString()
  );

  if (alreadyApplied) {
    res.status(400);
    throw new Error('Already applied to this job');
  }

  job.applications.push({
    applicant: req.user._id,
    status: 'pending',
  });

  await job.save();
  res.status(201).json({ message: 'Application submitted successfully' });
}));

// @desc    Update application status
// @route   PUT /api/jobs/:id/applications/:applicationId
// @access  Private/Employer
router.put('/:id/applications/:applicationId', protect, authorize('employer', 'admin'), asyncHandler(async (req, res) => {
  const { status } = req.body;
  const job = await Job.findById(req.params.id);

  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  // Check if user is job owner
  if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update applications');
  }

  const application = job.applications.id(req.params.applicationId);
  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }

  application.status = status;
  await job.save();

  res.json({ message: 'Application status updated' });
}));

export default router; 