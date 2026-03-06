import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const querySchema = new mongoose.Schema({
  trackingId:  { type: String, unique: true, default: () => 'QRY-' + uuidv4().split('-')[0].toUpperCase() },
  patientId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:        { type: String, required: true },
  mobile:      { type: String, required: true },
  category:    { type: String, required: true },
  description: { type: String, required: true },
  attachment:  { type: String, default: null },
  status:      { type: String, enum: ['Pending','In Review','Resolved'], default: 'Pending' },
}, { timestamps: true });

export const Query = mongoose.model('Query', querySchema);
