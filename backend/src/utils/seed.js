import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Doctor } from '../models/Doctor.js';

await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medicore_v2');
console.log('✅ Connected to MongoDB');

// Clear existing data
await User.deleteMany({ role: { $in: ['admin', 'doctor'] } });
await Doctor.deleteMany({});
console.log('🗑️  Cleared existing admin/doctor data');

const DOCTORS_DATA = [
  {
    name: 'Dr. Carlos Mendez', department: 'Oncology', specialization: 'Hematology-Oncology',
    rating: 4.8, yearsOfExperience: 18, languages: ['English', 'Spanish'],
    about: 'Dr. Mendez is a leading oncologist with expertise in blood cancers and innovative immunotherapy treatments.',
    education: 'Johns Hopkins University School of Medicine',
    qualifications: ['MD, Johns Hopkins University', 'Fellowship in Hematology-Oncology, Mayo Clinic', 'Board Certified Oncologist', 'FACP'],
    awards: ['Excellence in Oncology Research Award 2022', 'Best Physician Award 2020', 'NIH Research Grant 2019'],
    availableDays: ['Monday','Tuesday','Wednesday','Thursday','Friday'],
    availableTime: { start: '09:00', end: '17:00' },
    stats: { totalPatients: 3200, surgeries: 450, successRate: 94, publications: 42 }, avatar: 'carlos',
  },
  {
    name: 'Dr. Elena Vasquez', department: 'Orthopedics', specialization: 'Joint Replacement Surgery',
    rating: 4.9, yearsOfExperience: 15, languages: ['English', 'Spanish', 'Portuguese'],
    about: 'Dr. Vasquez specialises in minimally invasive joint replacement procedures with industry-leading recovery times.',
    education: 'Stanford University School of Medicine',
    qualifications: ['MD, Stanford University', 'Orthopaedic Surgery Residency, UCLA', 'Fellowship in Joint Reconstruction', 'Board Certified Orthopaedic Surgeon'],
    awards: ['Top Orthopaedic Surgeon 2023', 'Innovation in Surgery 2021', 'Patient Satisfaction Gold Award 2022'],
    availableDays: ['Monday','Wednesday','Friday'],
    availableTime: { start: '08:00', end: '16:00' },
    stats: { totalPatients: 2800, surgeries: 1820, successRate: 97, publications: 28 }, avatar: 'elena',
  },
  {
    name: 'Dr. Nathan Brooks', department: 'Emergency', specialization: 'Trauma Surgery',
    rating: 4.7, yearsOfExperience: 12, languages: ['English'],
    about: 'Dr. Brooks is a trauma surgeon with rapid response expertise in mass casualty incidents and complex polytrauma cases.',
    education: 'University of Pennsylvania Perelman School of Medicine',
    qualifications: ['MD, University of Pennsylvania', 'General Surgery Residency', 'Fellowship in Trauma & Critical Care', 'ATLS Instructor'],
    awards: ['Emergency Medicine Excellence Award 2022', 'Trauma Surgeon of the Year 2020'],
    availableDays: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],
    availableTime: { start: '00:00', end: '23:59' },
    stats: { totalPatients: 5400, surgeries: 2100, successRate: 91, publications: 15 }, avatar: 'nathan',
  },
  {
    name: 'Dr. James Wilson', department: 'Cardiology', specialization: 'Electrophysiology',
    rating: 4.8, yearsOfExperience: 20, languages: ['English', 'French'],
    about: 'Dr. Wilson is a cardiac electrophysiologist with expertise in complex arrhythmia ablation and device implantation.',
    education: 'Harvard Medical School',
    qualifications: ['MD, Harvard Medical School', 'Cardiology Fellowship, MGH', 'EP Fellowship, Cleveland Clinic', 'FACC, FHRS'],
    awards: ['Heart Rhythm Society Distinguished Researcher 2023', 'Best Cardiologist 2021'],
    availableDays: ['Tuesday','Wednesday','Thursday','Friday'],
    availableTime: { start: '09:00', end: '18:00' },
    stats: { totalPatients: 4100, surgeries: 1600, successRate: 96, publications: 58 }, avatar: 'james',
  },
  {
    name: 'Dr. Sarah Chen', department: 'Cardiology', specialization: 'Interventional Cardiology',
    rating: 4.9, yearsOfExperience: 12, languages: ['English', 'Mandarin'],
    about: 'Dr. Chen is a nationally recognised interventional cardiologist with expertise in complex coronary interventions.',
    education: 'Harvard Medical School, Boston',
    qualifications: ['MD, Harvard Medical School', 'Cardiology Fellowship, Johns Hopkins', 'Interventional Fellowship, Cleveland Clinic', 'FACC, FSCAI'],
    awards: ['Rising Star in Cardiology – AHA 2023', 'Best Female Physician 2022', 'Structural Heart Innovation Award 2021'],
    availableDays: ['Monday','Tuesday','Thursday','Friday'],
    availableTime: { start: '08:00', end: '17:00' },
    stats: { totalPatients: 2600, surgeries: 2050, successRate: 98, publications: 34 }, avatar: 'sarah',
  },
  {
    name: 'Dr. Priya Patel', department: 'Neurology', specialization: 'Neurointervention',
    rating: 4.7, yearsOfExperience: 14, languages: ['English', 'Hindi', 'Gujarati'],
    about: 'Dr. Patel specialises in minimally invasive treatments for stroke and cerebrovascular disease.',
    education: 'AIIMS New Delhi & UCSF School of Medicine',
    qualifications: ['MD, AIIMS New Delhi', 'Neurology Residency, UCSF', 'Neurointerventional Fellowship, UCSF', 'Board Certified Neurologist'],
    awards: ['Stroke Hero Award 2023', 'Best Neurologist 2022'],
    availableDays: ['Monday','Wednesday','Thursday','Friday'],
    availableTime: { start: '09:00', end: '17:00' },
    stats: { totalPatients: 3100, surgeries: 890, successRate: 93, publications: 47 }, avatar: 'priya',
  },
  {
    name: 'Dr. Marcus Reed', department: 'Emergency', specialization: 'Emergency Medicine',
    rating: 4.6, yearsOfExperience: 10, languages: ['English', 'Spanish'],
    about: 'Dr. Reed is an emergency medicine physician known for swift critical thinking under pressure.',
    education: 'Emory University School of Medicine',
    qualifications: ['MD, Emory University', 'Emergency Medicine Residency', 'POCUS Certified', 'FACEP'],
    awards: ['Emergency Medicine Innovation Award 2022', 'Patient Safety Champion 2023'],
    availableDays: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
    availableTime: { start: '07:00', end: '19:00' },
    stats: { totalPatients: 6200, surgeries: 120, successRate: 89, publications: 19 }, avatar: 'marcus',
  },
  {
    name: 'Dr. Aiko Tanaka', department: 'Pediatrics', specialization: 'Pediatric Pulmonology',
    rating: 4.9, yearsOfExperience: 11, languages: ['English', 'Japanese'],
    about: 'Dr. Tanaka is a dedicated paediatric pulmonologist beloved by families for her compassionate care.',
    education: "University of Tokyo & Boston Children's Hospital",
    qualifications: ['MD, University of Tokyo', 'Paediatrics Residency, Boston Children\'s Hospital', 'Pulmonology Fellowship, CHOP', 'Board Certified Paediatrician'],
    awards: ['Best Paediatric Specialist 2023', 'Compassionate Care Award 2022'],
    availableDays: ['Monday','Tuesday','Wednesday','Thursday','Friday'],
    availableTime: { start: '08:30', end: '16:30' },
    stats: { totalPatients: 2900, surgeries: 0, successRate: 96, publications: 31 }, avatar: 'aiko',
  },
];

// Create doctor documents
const doctors = await Doctor.insertMany(DOCTORS_DATA);
console.log(`✅ Created ${doctors.length} doctors`);

// Create doctor users — use User.create() so the pre-save hook hashes the password correctly
const doctorLogins = [];
for (const doc of doctors) {
  const firstName = doc.name.replace('Dr. ', '').split(' ')[0].toLowerCase();
  const lastName  = doc.name.replace('Dr. ', '').split(' ')[1].toLowerCase();
  const email = `${firstName}.${lastName}@medicore.com`;

  // Use User.create so pre('save') hook hashes password once
  await User.create({
    name: doc.name,
    email,
    password: 'doctor123',   // plain text — hook will hash it
    role: 'doctor',
    doctorProfile: doc._id,
  });
  doctorLogins.push({ email, password: 'doctor123' });
}
console.log(`✅ Created ${doctorLogins.length} doctor accounts`);

// Create admin — same approach
await User.create({
  name: 'Admin',
  email: 'admin@medicore.com',
  password: 'admin123',      // plain text — hook will hash it
  role: 'admin',
});
console.log('✅ Created admin: admin@medicore.com / admin123');

console.log('\n📋 Doctor Logins:');
doctorLogins.forEach(d => console.log(`  ${d.email} / doctor123`));

await mongoose.disconnect();
console.log('\n🎉 Seed complete! You can now log in.');
