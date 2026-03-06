import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { mkdirSync } from 'fs';

import authRoutes        from './routes/authRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import queryRoutes       from './routes/queryRoutes.js';
import doctorRoutes      from './routes/doctorRoutes.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
mkdirSync(join(__dirname, '../uploads'), { recursive: true });

const app = express();

// ── CORS — must be BEFORE all routes, handles preflight OPTIONS too ────────
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (Postman, curl, mobile) AND any localhost
    if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all in dev; restrict in prod
    }
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  credentials: true,
  optionsSuccessStatus: 200, // Some browsers (IE11) choke on 204
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions)); // ← handle ALL preflight requests

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(join(__dirname, '../uploads')));

// ── Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/queries',      queryRoutes);
app.use('/api/doctors',      doctorRoutes);

app.get('/health', (_, res) => res.json({ status: 'ok', time: new Date() }));

// ── Global error handler ──────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('Error:', err.message);
  res.status(500).json({ success: false, message: err.message });
});

// ── MongoDB ───────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medicore_v2';
try {
  await mongoose.connect(MONGO_URI);
  console.log('✅  MongoDB connected to', MONGO_URI);
} catch (err) {
  console.error('❌  MongoDB error:', err.message);
  process.exit(1);
}

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, () => console.log(`🚀  MediCore API → http://localhost:${PORT}`));
