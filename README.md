# 🏥 MediCore Intelligence
## Hospital Patient Query & Appointment Management System

---

## 📁 Project Structure

```
medicore-hospital/
├── backend/
│   ├── src/
│   │   ├── models/          # Mongoose schemas
│   │   │   ├── User.js      # Patient, Doctor, Admin users
│   │   │   ├── Doctor.js    # Doctor profiles
│   │   │   ├── Appointment.js
│   │   │   └── Query.js
│   │   ├── controllers/     # Business logic
│   │   │   ├── authController.js
│   │   │   ├── appointmentController.js
│   │   │   ├── queryController.js
│   │   │   └── doctorController.js
│   │   ├── routes/          # Express routes
│   │   ├── middleware/      # JWT auth middleware
│   │   └── utils/seed.js    # Database seeder
│   ├── uploads/             # File uploads (auto-created)
│   ├── .env
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── auth/              # Login & Register
    │   │   ├── patient/
    │   │   │   ├── dashboard/
    │   │   │   ├── book-appointment/
    │   │   │   ├── raise-query/
    │   │   │   └── history/
    │   │   ├── doctor/
    │   │   │   ├── profile/       # Doctor profile with 3D-style avatar
    │   │   │   └── dashboard/     # Patient list + status updates
    │   │   └── admin/
    │   │       ├── dashboard/
    │   │       ├── appointments/  # With doctor assignment modal
    │   │       └── queries/       # With status management
    │   ├── components/shared/
    │   │   ├── Navbar.js
    │   │   └── Bubbles.js         # Animated floating bubbles
    │   └── lib/api.js             # Axios + auth helpers
    ├── .env.local
    └── package.json
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

---

### 1. Start MongoDB
```bash
# Local MongoDB
mongod
```

---

### 2. Backend Setup

```bash
cd medicore-hospital/backend
npm install
```

Create `.env` (already included):
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medicore_v2
JWT_SECRET=medicore_super_secret_jwt_key_2024
JWT_EXPIRES_IN=7d
```

**Seed the database** (creates 8 doctors + admin):
```bash
npm run seed
```

**Start the server:**
```bash
npm run dev
```
Server runs at: http://localhost:5000

---

### 3. Frontend Setup

```bash
cd medicore-hospital/frontend
npm install
npm run dev
```
Frontend runs at: http://localhost:3000

---

## 🔐 Login Credentials

| Role    | Email                          | Password   |
|---------|--------------------------------|------------|
| Admin   | admin@medicore.com             | admin123   |
| Doctor  | sarah.chen@medicore.com        | doctor123  |
| Doctor  | carlos.mendez@medicore.com     | doctor123  |
| Doctor  | elena.vasquez@medicore.com     | doctor123  |
| Doctor  | nathan.brooks@medicore.com     | doctor123  |
| Doctor  | james.wilson@medicore.com      | doctor123  |
| Doctor  | priya.patel@medicore.com       | doctor123  |
| Doctor  | marcus.reed@medicore.com       | doctor123  |
| Doctor  | aiko.tanaka@medicore.com       | doctor123  |
| Patient | Register a new account at /auth |           |

---

## 🏥 Doctors

| Name               | Department   | Specialization            |
|--------------------|--------------|---------------------------|
| Dr. Carlos Mendez  | Oncology     | Hematology-Oncology       |
| Dr. Elena Vasquez  | Orthopedics  | Joint Replacement Surgery |
| Dr. Nathan Brooks  | Emergency    | Trauma Surgery            |
| Dr. James Wilson   | Cardiology   | Electrophysiology         |
| Dr. Sarah Chen     | Cardiology   | Interventional Cardiology |
| Dr. Priya Patel    | Neurology    | Neurointervention         |
| Dr. Marcus Reed    | Emergency    | Emergency Medicine        |
| Dr. Aiko Tanaka    | Pediatrics   | Pediatric Pulmonology     |

---

## 📡 API Routes

### Auth
```
POST /api/auth/register     # Patient registration
POST /api/auth/login        # Login (all roles)
GET  /api/auth/me           # Get current user
```

### Appointments
```
POST   /api/appointments              # Book appointment (patient)
GET    /api/appointments/mine         # My appointments (patient)
GET    /api/appointments/all          # All appointments (admin)
GET    /api/appointments/doctor       # Doctor's appointments (doctor)
GET    /api/appointments/availability # Check doctor availability
PATCH  /api/appointments/:id/assign   # Assign doctor (admin)
PATCH  /api/appointments/:id/status   # Update status (doctor/admin)
```

### Queries
```
POST   /api/queries              # Raise query (patient)
GET    /api/queries/mine         # My queries (patient)
GET    /api/queries/all          # All queries (admin)
PATCH  /api/queries/:id/status   # Update status (admin)
```

### Doctors
```
GET  /api/doctors            # All doctors
GET  /api/doctors/profile    # Doctor's own profile
GET  /api/doctors/:id        # Single doctor
```

---

## ✨ Features

### Patient Portal
- 📅 Book appointments with doctor availability check
- ⚠️ Max 3 active appointments enforced
- 💬 Raise queries with file attachment
- 🎫 Unique tracking IDs for queries
- 📋 Full history with status tracking

### Doctor Portal
- 👨‍⚕️ Animated doctor profile card
- 🎓 Qualifications, awards, stats tabs
- 📊 Patient appointment management
- 🔄 Status flow: Assigned → In Process → Completed

### Admin Portal
- 🏥 Dashboard with real-time statistics
- 📅 Appointment management with doctor assignment modal
- 💬 Query management with expandable detail view
- 🔍 Search and filter across all records

### UI/UX
- 🫧 Animated floating bubbles background
- 🎨 Warm cream color palette with teal accents
- ✨ Card pop animations with stagger delays
- 🌊 Smooth transitions and hover effects
- 🌈 Gradient blob backgrounds
- 📱 Responsive design
