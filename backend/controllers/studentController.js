import Student from '../models/Student.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';

// @desc    Get student profile
// @route   GET /api/students/profile
// @access  Private (Student only)
export const getStudentProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id }).populate('user', 'name email');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }
    res.json({ success: true, student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update student profile
// @route   PUT /api/students/profile
// @access  Private (Student only)
export const updateStudentProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const {
      rollNumber,
      department,
      batch,
      cgpa,
      backlogs,
      skills,
      certifications,
      projects,
      placementStatus
    } = req.body;

    if (rollNumber) student.rollNumber = rollNumber;
    if (department) student.department = department;
    if (batch) student.batch = batch;
    if (cgpa !== undefined) student.cgpa = cgpa;
    if (backlogs !== undefined) student.backlogs = backlogs;
    if (skills) student.skills = skills;
    if (certifications) student.certifications = certifications;
    if (projects) student.projects = projects;
    if (placementStatus) student.placementStatus = placementStatus;

    await student.save();
    res.json({ success: true, message: 'Profile updated successfully', student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Upload/Update Resume
// @route   POST /api/students/resume
// @access  Private (Student only)
export const uploadStudentResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF file' });
    }

    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Save filename to database
    student.resumeUrl = `/uploads/${req.file.filename}`;
    student.resumeVersion = (student.resumeVersion || 0) + 1;
    await student.save();

    res.json({
      success: true,
      message: 'Resume uploaded successfully',
      resumeUrl: student.resumeUrl,
      resumeVersion: student.resumeVersion,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get eligible jobs for student
// @route   GET /api/students/jobs/eligible
// @access  Private (Student only)
export const getEligibleJobs = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    // Match criteria logic
    const jobs = await Job.find({
      status: 'Open',
      deadline: { $gte: new Date() },
      'eligibility.minCGPA': { $lte: student.cgpa },
      'eligibility.maxBacklogs': { $gte: student.backlogs },
      'eligibility.graduationYear': student.batch,
      $or: [
        { 'eligibility.allowedDepartments': { $exists: false } },
        { 'eligibility.allowedDepartments': { $size: 0 } },
        { 'eligibility.allowedDepartments': student.department },
      ],
    }).populate({
      path: 'company',
      select: 'companyName industry logo',
    });

    res.json({ success: true, count: jobs.length, jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get student applications
// @route   GET /api/students/applications
// @access  Private (Student only)
export const getStudentApplications = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const applications = await Application.find({ student: student._id })
      .populate({
        path: 'job',
        populate: { path: 'company', select: 'companyName industry logo' },
      })
      .sort('-createdAt');

    res.json({ success: true, count: applications.length, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
