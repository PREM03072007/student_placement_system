import express from 'express';
import {
  getStudentProfile,
  updateStudentProfile,
  uploadStudentResume,
  getEligibleJobs,
  getStudentApplications,
} from '../controllers/studentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadResume } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Apply protection to all student routes
router.use(protect);
router.use(authorize('student'));

router.get('/profile', getStudentProfile);
router.put('/profile', updateStudentProfile);
router.post('/resume', uploadResume.single('resume'), uploadStudentResume);
router.get('/jobs/eligible', getEligibleJobs);
router.get('/applications', getStudentApplications);

export default router;
