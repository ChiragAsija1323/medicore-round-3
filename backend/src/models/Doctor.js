import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({
  name:            { type: String, required: true },
  department:      { type: String, required: true },
  specialization:  { type: String, required: true },
  rating:          { type: Number, default: 4.5, min: 0, max: 5 },
  yearsOfExperience: { type: Number, required: true },
  languages:       [{ type: String }],
  about:           { type: String },
  education:       { type: String },
  qualifications:  [{ type: String }],
  awards:          [{ type: String }],
  avatar:          { type: String, default: null }, // avatar color/style key
  availableDays:   [{ type: String }], // e.g. ['Monday','Tuesday',...]
  availableTime:   { start: String, end: String },
  stats: {
    totalPatients:  { type: Number, default: 0 },
    surgeries:      { type: Number, default: 0 },
    successRate:    { type: Number, default: 0 },
    publications:   { type: Number, default: 0 },
  },
}, { timestamps: true });

export const Doctor = mongoose.model('Doctor', doctorSchema);
