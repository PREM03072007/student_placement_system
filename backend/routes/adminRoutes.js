import express from 'express';
import {
  getAdminDashboard,
  getStudentsList,
  getCompaniesList,
  approveHR,
  exportPlacementReport,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/students', getStudentsList);
router.get('/companies', getCompaniesList);
router.patch('/hr/:id/approve', approveHR);
router.get('/reports/export', exportPlacementReport);

export default router;
