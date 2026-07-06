import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Student from '../models/Student.js';
import Application from '../models/Application.js';
import Notification from '../models/Notification.js';

// @desc    Update company profile details
// @route   PUT /api/hr/profile
// @access  Private (HR only)
export const updateCompanyProfile = async (req, res) => {
  try {
    const company = await Company.findOne({ user: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }

    const { companyName, website, industry, description, logo, contactEmail, contactPhone, locations, companySize } = req.body;

    if (companyName) company.companyName = companyName;
    if (website) company.website = website;
    if (industry) company.industry = industry;
    if (description) company.description = description;
    if (logo) company.logo = logo;
    if (contactEmail) company.contactEmail = contactEmail;
    if (contactPhone) company.contactPhone = contactPhone;
    if (locations) company.locations = locations;
    if (companySize) company.companySize = companySize;

    await company.save();
    res.json({ success: true, message: 'Company profile updated successfully', company });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get applicants for all jobs posted by the company
// @route   GET /api/hr/applicants
// @access  Private (HR only)
export const getHRApplicants = async (req, res) => {
  try {
    const company = await Company.findOne({ user: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }

    // Find all jobs posted by this company
    const jobs = await Job.find({ company: company._id });
    const jobIds = jobs.map((job) => job._id);

    // Find applications for these jobs
    const applications = await Application.find({ job: { $in: jobIds } })
      .populate('job', 'title salaryPackage jobType')
      .populate({
        path: 'student',
        populate: { path: 'user', select: 'name email' },
      })
      .sort('-createdAt');

    res.json({ success: true, count: applications.length, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update application status (Shortlist, schedule interview, select, reject)
// @route   PATCH /api/hr/applications/:id/status
// @access  Private (HR or Admin)
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status, remarks } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required' });
    }

    const application = await Application.findById(req.params.id)
      .populate('job')
      .populate({
        path: 'student',
        populate: { path: 'user', select: 'name email' },
      });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Auth validation for HR
    if (req.user.role === 'hr') {
      const company = await Company.findOne({ user: req.user.id });
      if (!company || application.job.company.toString() !== company._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to update applicant for this job' });
      }
    }

    // Update status and history
    application.status = status;
    application.statusHistory.push({
      status,
      remarks: remarks || `Status updated to ${status}.`,
    });

    // Check if selected, update Student placementStatus
    if (status === 'Selected') {
      await Student.findByIdAndUpdate(application.student._id, {
        placementStatus: 'Placed',
      });
    } else if (status === 'Shortlisted' || status === 'Interview Scheduled') {
      await Student.findByIdAndUpdate(application.student._id, {
        placementStatus: 'In-Process',
      });
    }

    await application.save();

    // Create notification for student
    await Notification.create({
      recipient: application.student.user._id,
      title: `Application Status: ${status}`,
      message: `Your application status for ${application.job.title} has been updated to "${status}". Remarks: ${remarks || 'None'}`,
      type: status === 'Interview Scheduled' ? 'InterviewAlert' : 'StatusUpdate',
    });

    res.json({
      success: true,
      message: `Applicant status updated to ${status} successfully`,
      application,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all students for candidate search and matching
// @route   GET /api/hr/students
// @access  Private (HR only)
export const getHRStudents = async (req, res) => {
  try {
    const students = await Student.find().populate('user', 'name email');
    res.json({ success: true, count: students.length, students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
