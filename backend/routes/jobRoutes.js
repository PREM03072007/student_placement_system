import express from 'express';
import {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  applyToJob,
} from '../controllers/jobController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('hr'), createJob);
router.get('/', getJobs);
router.get('/:id', getJobById);
router.put('/:id', authorize('hr', 'admin'), updateJob);
router.delete('/:id', authorize('hr', 'admin'), deleteJob);
router.post('/:id/apply', authorize('student'), applyToJob);

export default router;
