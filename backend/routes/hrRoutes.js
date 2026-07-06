import express from 'express';
import {
  updateCompanyProfile,
  getHRApplicants,
  updateApplicationStatus,
  getHRStudents,
} from '../controllers/hrController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.put('/profile', authorize('hr'), updateCompanyProfile);
router.get('/applicants', authorize('hr'), getHRApplicants);
router.get('/students', authorize('hr'), getHRStudents);
router.patch('/applications/:id/status', authorize('hr', 'admin'), updateApplicationStatus);

export default router;
