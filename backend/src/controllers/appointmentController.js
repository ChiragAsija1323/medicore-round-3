import { Appointment } from '../models/Appointment.js';
import { Doctor } from '../models/Doctor.js';

// Patient: book appointment
export const bookAppointment = async (req, res) => {
  try {
    const { name, mobile, age, bloodGroup, problem, department, doctorId, date, time } = req.body;
    
    // Max 3 active appointments
    const active = await Appointment.countDocuments({
      patientId: req.user._id,
      status: { $ne: 'Completed' }
    });
    if (active >= 3) return res.status(400).json({ success: false, message: 'Maximum 3 active appointments allowed' });

    // Check double booking for same doctor+date+time
    if (doctorId) {
      const conflict = await Appointment.findOne({ doctorAssigned: doctorId, date, time, status: { $ne: 'Completed' } });
      if (conflict) return res.status(409).json({ success: false, message: 'Doctor already booked at that time' });
    }

    const appt = await Appointment.create({
      patientId: req.user._id, name, mobile, age, bloodGroup,
      problem, department, doctorAssigned: doctorId || null, date, time,
    });

    await appt.populate('doctorAssigned');
    res.status(201).json({ success: true, appointment: appt });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Patient: get own appointments
export const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user._id })
      .populate('doctorAssigned', 'name department specialization')
      .sort('-createdAt');
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Admin: get all appointments
export const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('patientId', 'name email')
      .populate('doctorAssigned', 'name department specialization')
      .sort('-createdAt');
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Admin: assign doctor
export const assignDoctor = async (req, res) => {
  try {
    const { doctorId } = req.body;
    const appt = await Appointment.findByIdAndUpdate(
      req.params.id,
      { doctorAssigned: doctorId },
      { new: true }
    ).populate('doctorAssigned', 'name department');
    if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, appointment: appt });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Doctor: get assigned appointments
export const getDoctorAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctorAssigned: req.user.doctorProfile })
      .populate('patientId', 'name email')
      .sort('-date');
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Doctor: update status
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const appt = await Appointment.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!appt) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, appointment: appt });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get doctor availability (booked slots for a date)
export const getDoctorAvailability = async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    const booked = await Appointment.find({ doctorAssigned: doctorId, date, status: { $ne: 'Completed' } }).select('time');
    res.json({ success: true, bookedSlots: booked.map(a => a.time) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
