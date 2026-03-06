import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import {
  bookAppointment, getMyAppointments, getAllAppointments,
  assignDoctor, getDoctorAppointments, updateAppointmentStatus, getDoctorAvailability
} from '../controllers/appointmentController.js';

const router = Router();

router.use(protect);

router.get('/availability', getDoctorAvailability);
router.post('/',           restrictTo('patient'), bookAppointment);
router.get('/mine',        restrictTo('patient'), getMyAppointments);
router.get('/all',         restrictTo('admin'), getAllAppointments);
router.patch('/:id/assign', restrictTo('admin'), assignDoctor);
router.get('/doctor',      restrictTo('doctor'), getDoctorAppointments);
router.patch('/:id/status', restrictTo('doctor', 'admin'), updateAppointmentStatus);

export default router;
