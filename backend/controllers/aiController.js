import Student from '../models/Student.js';
import Job from '../models/Job.js';
import {
  analyzeResume,
  recommendCareers,
  analyzeSkillGap,
  predictPlacement
} from '../services/aiService.js';

// @desc    Perform AI Resume Analysis
// @route   POST /api/ai/resume-analyzer
// @access  Private (Student only)
export const analyzeStudentResume = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const analysis = analyzeResume(student.skills, student.resumeUrl);
    res.json({ success: true, analysis });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get AI Career Recommendations
// @route   POST /api/ai/career-recommender
// @access  Private (Student only)
export const getCareerRecommendations = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const recommendations = recommendCareers(student.skills, student.cgpa);
    res.json({ success: true, recommendations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Analyze Skill Gap for a specific job
// @route   POST /api/ai/skill-gap
// @access  Private (Student only)
export const getSkillGapAnalysis = async (req, res) => {
  try {
    const { jobId } = req.body;
    if (!jobId) {
      return res.status(400).json({ success: false, message: 'Job ID is required' });
    }

    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job listing not found' });
    }

    const gapAnalysis = analyzeSkillGap(student.skills, job.requirements);
    res.json({ success: true, gapAnalysis });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Predict student placement success rate
// @route   POST /api/ai/placement-predictor
// @access  Private (Student only)
export const getPlacementPrediction = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const prediction = predictPlacement({
      cgpa: student.cgpa,
      skills: student.skills,
      projects: student.projects,
      certifications: student.certifications,
      backlogs: student.backlogs,
    });

    res.json({ success: true, prediction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
