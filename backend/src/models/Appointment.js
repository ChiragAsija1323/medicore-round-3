import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const appointmentSchema = new mongoose.Schema({
  appointmentId: { type: String, unique: true, default: () => 'APT-' + uuidv4().split('-')[0].toUpperCase() },
  patientId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:          { type: String, required: true },
  mobile:        { type: String, required: true },
  age:           { type: Number, required: true },
  bloodGroup:    { type: String, enum: ['A+','A-','B+','B-','AB+','AB-','O+','O-'], required: true },
  problem:       { type: String, required: true },
  department:    { type: String, required: true },
  doctorAssigned:{ type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', default: null },
  date:          { type: String, required: true },
  time:          { type: String, required: true },
  status:        { type: String, enum: ['Assigned','In Process','Completed'], default: 'Assigned' },
}, { timestamps: true });

export const Appointment = mongoose.model('Appointment', appointmentSchema);
