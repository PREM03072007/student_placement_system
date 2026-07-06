import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    requirements: [{
      type: String,
      trim: true,
    }],
    salaryPackage: {
      type: Number, // in LPA, e.g. 8.5
      required: [true, 'Salary package (LPA) is required'],
    },
    location: {
      type: String,
      default: 'Remote',
    },
    jobType: {
      type: String,
      enum: ['Full-time', 'Internship', 'Contract'],
      default: 'Full-time',
    },
    eligibility: {
      minCGPA: {
        type: Number,
        default: 0,
      },
      allowedDepartments: [{
        type: String,
        enum: ['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT'],
      }],
      maxBacklogs: {
        type: Number,
        default: 10,
      },
      graduationYear: {
        type: Number, // e.g., 2026
        required: true,
      },
    },
    deadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    status: {
      type: String,
      enum: ['Open', 'Closed'],
      default: 'Open',
    },
  },
  { timestamps: true }
);

const Job = mongoose.model('Job', jobSchema);
export default Job;
