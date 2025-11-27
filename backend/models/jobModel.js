import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide job title'],
      trim: true,
    },
    company: {
      type: String,
      required: [true, 'Please provide company name'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Please provide job location'],
      trim: true,
    },
    type: {
      type: String,
      required: [true, 'Please provide job type'],
      enum: ['Part-Time', 'Temporary', 'Internship'],
    },
    description: {
      type: String,
      required: [true, 'Please provide job description'],
    },
    requirements: {
      type: String,
      required: [true, 'Please provide job requirements'],
    },
    salary: {
      min: {
        type: Number,
        required: [true, 'Please provide minimum salary'],
      },
      max: {
        type: Number,
        required: [true, 'Please provide maximum salary'],
      },
      currency: {
        type: String,
        default: 'USD',
      },
    },
    experience: {
      type: String,
      required: [true, 'Please provide required experience level'],
      enum: ['Entry Level', 'Intermediate', 'Senior'],
    },
    skills: [{
      type: String,
      required: true,
    }],
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    applications: [{
      applicant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending',
      },
      appliedAt: {
        type: Date,
        default: Date.now,
      },
    }],
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },
  },
  {
    timestamps: true,
  }
);

// Index for search functionality
jobSchema.index({ title: 'text', description: 'text', company: 'text' });

const Job = mongoose.model('Job', jobSchema);

export default Job; 