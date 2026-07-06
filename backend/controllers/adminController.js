import User from '../models/User.js';
import Student from '../models/Student.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';

// @desc    Get dashboard metrics & statistical graphs
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
export const getAdminDashboard = async (req, res) => {
  try {
    // 1. Core Summary Metrics
    const totalStudents = await Student.countDocuments();
    const placedStudents = await Student.countDocuments({ placementStatus: 'Placed' });
    const inProcessStudents = await Student.countDocuments({ placementStatus: 'In-Process' });
    const unplacedStudents = await Student.countDocuments({ placementStatus: 'Unplaced' });
    
    const totalCompanies = await Company.countDocuments();
    const totalJobs = await Job.countDocuments();
    const pendingHRs = await User.countDocuments({ role: 'hr', isApproved: false });

    // 2. Department-wise placement stats
    const departments = ['CSE', 'ECE', 'EEE', 'ME', 'CE', 'IT'];
    const deptPlacements = await Promise.all(
      departments.map(async (dept) => {
        const total = await Student.countDocuments({ department: dept });
        const placed = await Student.countDocuments({ department: dept, placementStatus: 'Placed' });
        return {
          department: dept,
          total,
          placed,
          percentage: total > 0 ? Math.round((placed / total) * 100) : 0,
        };
      })
    );

    // 3. Package Metrics (Highest & Average)
    const packageStats = await Job.aggregate([
      {
        $group: {
          _id: null,
          highestPackage: { $max: '$salaryPackage' },
          averagePackage: { $avg: '$salaryPackage' },
        },
      },
    ]);

    const highestPackage = packageStats.length > 0 ? parseFloat(packageStats[0].highestPackage.toFixed(2)) : 0;
    const averagePackage = packageStats.length > 0 ? parseFloat(packageStats[0].averagePackage.toFixed(2)) : 0;

    // 4. Monthly Job Postings Analytics (participation stats)
    // We will build a basic distribution of jobs per company
    const companyDistribution = await Job.aggregate([
      {
        $group: {
          _id: '$company',
          jobsCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'companies',
          localField: '_id',
          foreignField: '_id',
          as: 'companyDetails',
        },
      },
      { $unwind: '$companyDetails' },
      {
        $project: {
          name: '$companyDetails.companyName',
          jobs: '$jobsCount',
        },
      },
      { $sort: { jobs: -1 } },
      { $limit: 5 } // Top 5 companies
    ]);

    res.json({
      success: true,
      metrics: {
        totalStudents,
        placedStudents,
        inProcessStudents,
        unplacedStudents,
        placementRate: totalStudents > 0 ? Math.round((placedStudents / totalStudents) * 100) : 0,
        totalCompanies,
        totalJobs,
        pendingHRs,
        highestPackage,
        averagePackage,
      },
      deptPlacements,
      companyDistribution,
    });
  } catch (error) {
    console.error('Admin Dashboard Analytics Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    List all students
// @route   GET /api/admin/students
// @access  Private (Admin only)
export const getStudentsList = async (req, res) => {
  try {
    const students = await Student.find().populate('user', 'name email isApproved');
    res.json({ success: true, count: students.length, students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    List all companies
// @route   GET /api/admin/companies
// @access  Private (Admin only)
export const getCompaniesList = async (req, res) => {
  try {
    const companies = await Company.find().populate('user', 'name email isApproved');
    res.json({ success: true, count: companies.length, companies });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Approve/Reject HR user account
// @route   PATCH /api/admin/hr/:id/approve
// @access  Private (Admin only)
export const approveHR = async (req, res) => {
  try {
    const { isApproved } = req.body; // true or false
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'hr') {
      return res.status(404).json({ success: false, message: 'HR User account not found' });
    }

    user.isApproved = isApproved;
    await user.save();

    res.json({
      success: true,
      message: `HR Account successfully ${isApproved ? 'Approved' : 'Unapproved'}`,
      user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Export placement report to CSV
// @route   GET /api/admin/reports/export
// @access  Private (Admin only)
export const exportPlacementReport = async (req, res) => {
  try {
    const students = await Student.find().populate('user', 'name email');
    
    // Create CSV header
    let csvContent = 'Roll Number,Name,Email,Department,CGPA,Backlogs,Placement Status,Batch\n';
    
    // Build rows
    students.forEach((student) => {
      csvContent += `"${student.rollNumber}","${student.user?.name || 'N/A'}","${student.user?.email || 'N/A'}","${student.department}",${student.cgpa},${student.backlogs},"${student.placementStatus}",${student.batch}\n`;
    });

    res.header('Content-Type', 'text/csv');
    res.attachment('placement_report.csv');
    return res.send(csvContent);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
