import express from 'express';
import {
  analyzeStudentResume,
  getCareerRecommendations,
  getSkillGapAnalysis,
  getPlacementPrediction,
} from '../controllers/aiController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('student'));

router.post('/resume-analyzer', analyzeStudentResume);
router.post('/career-recommender', getCareerRecommendations);
router.post('/skill-gap', getSkillGapAnalysis);
router.post('/placement-predictor', getPlacementPrediction);

export default router;
