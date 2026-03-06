import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import { getAllDoctors, getDoctorById, getMyProfile } from '../controllers/doctorController.js';

const router = Router();
router.use(protect);
router.get('/', getAllDoctors);
router.get('/profile', restrictTo('doctor'), getMyProfile);
router.get('/:id', getDoctorById);

export default router;
