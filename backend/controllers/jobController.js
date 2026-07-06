import Job from '../models/Job.js';
import Company from '../models/Company.js';
import Student from '../models/Student.js';
import Application from '../models/Application.js';
import Notification from '../models/Notification.js';

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Private (HR only)
export const createJob = async (req, res) => {
  try {
    const company = await Company.findOne({ user: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found for this HR account.' });
    }

    const {
      title,
      description,
      requirements,
      salaryPackage,
      location,
      jobType,
      eligibility,
      deadline,
    } = req.body;

    const job = await Job.create({
      company: company._id,
      title,
      description,
      requirements,
      salaryPackage,
      location,
      jobType,
      eligibility,
      deadline,
    });

    res.status(201).json({ success: true, message: 'Job posted successfully', job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all jobs (with optional filtering)
// @route   GET /api/jobs
// @access  Private
export const getJobs = async (req, res) => {
  try {
    const { search, department, minPackage, jobType } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (department) {
      query['eligibility.allowedDepartments'] = department;
    }

    if (minPackage) {
      query.salaryPackage = { $gte: Number(minPackage) };
    }

    if (jobType) {
      query.jobType = jobType;
    }

    const jobs = await Job.find(query)
      .populate('company', 'companyName industry logo website')
      .sort('-createdAt');

    res.json({ success: true, count: jobs.length, jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get job details by ID
// @route   GET /api/jobs/:id
// @access  Private
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('company', 'companyName industry description website contactEmail logo');
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job listing not found' });
    }
    res.json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a job posting
// @route   PUT /api/jobs/:id
// @access  Private (HR or Admin)
export const updateJob = async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Auth verification: must be the creator HR or an Admin
    if (req.user.role === 'hr') {
      const company = await Company.findOne({ user: req.user.id });
      if (!company || job.company.toString() !== company._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to update this job' });
      }
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, message: 'Job updated successfully', job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a job posting
// @route   DELETE /api/jobs/:id
// @access  Private (HR or Admin)
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (req.user.role === 'hr') {
      const company = await Company.findOne({ user: req.user.id });
      if (!company || job.company.toString() !== company._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to delete this job' });
      }
    }

    await Job.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Job listing deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Apply for a job (Smart Eligibility Checker)
// @route   POST /api/jobs/:id/apply
// @access  Private (Student only)
export const applyToJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('company');
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (job.status === 'Closed' || new Date(job.deadline) < new Date()) {
      return res.status(400).json({ success: false, message: 'Applications for this job are closed' });
    }

    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Check if resume exists
    if (!student.resumeUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF resume in your profile before applying.',
      });
    }

    // Check if already applied
    const alreadyApplied = await Application.findOne({
      job: job._id,
      student: student._id,
    });
    if (alreadyApplied) {
      return res.status(400).json({ success: false, message: 'You have already applied for this job' });
    }

    // SMART ELIGIBILITY VERIFICATION
    const { minCGPA, allowedDepartments, maxBacklogs, graduationYear } = job.eligibility;

    const errors = [];
    if (student.cgpa < minCGPA) {
      errors.push(`Required CGPA: ${minCGPA} (Your CGPA: ${student.cgpa})`);
    }
    if (student.backlogs > maxBacklogs) {
      errors.push(`Maximum allowed backlogs: ${maxBacklogs} (Your backlogs: ${student.backlogs})`);
    }
    if (student.batch !== graduationYear) {
      errors.push(`Target graduation year: ${graduationYear} (Your graduation year: ${student.batch})`);
    }
    if (
      allowedDepartments &&
      allowedDepartments.length > 0 &&
      !allowedDepartments.includes(student.department)
    ) {
      errors.push(
        `Allowed departments: ${allowedDepartments.join(', ')} (Your department: ${student.department})`
      );
    }

    if (errors.length > 0) {
      return res.status(403).json({
        success: false,
        message: 'You are not eligible for this job placement drive.',
        reasons: errors,
      });
    }

    // Create Application
    const application = await Application.create({
      job: job._id,
      student: student._id,
      resumeUrl: student.resumeUrl,
    });

    // Create notifications
    // Notification for recruiter (Company HR User)
    await Notification.create({
      recipient: job.company.user,
      title: 'New Applicant',
      message: `${req.user.name} applied for the position of ${job.title}`,
      type: 'JobAlert',
    });

    // Notification for student
    await Notification.create({
      recipient: req.user.id,
      title: 'Job Applied Successfully',
      message: `You successfully applied for ${job.title} at ${job.company.companyName}`,
      type: 'StatusUpdate',
    });

    res.status(201).json({
      success: true,
      message: 'Applied successfully!',
      application,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
