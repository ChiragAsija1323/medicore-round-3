'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/shared/Navbar';
import dynamic from 'next/dynamic';
const Particles = dynamic(() => import('@/components/shared/Particles'), { ssr: false });
import api, { getUser } from '@/lib/api';

const DEPARTMENTS = ['Cardiology','Neurology','Oncology','Orthopedics','Emergency','Pediatrics','General Medicine'];
const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const TIME_SLOTS = ['09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00'];

export default function BookAppointment() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', mobile: '', age: '', bloodGroup: 'A+', problem: '', department: '', doctorId: '', date: '', time: '' });
  const [doctors, setDoctors] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [activeCount, setActiveCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'patient') { router.push('/auth'); return; }
    setForm(f => ({ ...f, name: u.name }));
    fetchActiveCount();
  }, []);

  const fetchActiveCount = async () => {
    try {
      const { data } = await api.get('/appointments/mine');
      setActiveCount(data.appointments.filter(a => a.status !== 'Completed').length);
    } catch {}
  };

  const handleDeptChange = async (dept) => {
    setForm(f => ({ ...f, department: dept, doctorId: '' }));
    if (!dept) return;
    try {
      const { data } = await api.get(`/doctors?department=${dept}`);
      setDoctors(data.doctors || []);
    } catch {}
  };

  const handleDoctorChange = async (doctorId) => {
    setForm(f => ({ ...f, doctorId }));
    if (doctorId && form.date) fetchAvailability(doctorId, form.date);
  };

  const handleDateChange = async (date) => {
    setForm(f => ({ ...f, date, time: '' }));
    if (form.doctorId && date) fetchAvailability(form.doctorId, date);
  };

  const fetchAvailability = async (doctorId, date) => {
    try {
      const { data } = await api.get(`/appointments/availability?doctorId=${doctorId}&date=${date}`);
      setBookedSlots(data.bookedSlots || []);
    } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (activeCount >= 3) return setError('You already have 3 active appointments.');
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/appointments', form);
      setSuccess(data.appointment);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment');
    } finally { setLoading(false); }
  };

  if (success) return (
    <div data-role="patient" style={{ minHeight: '100vh', position: 'relative' }}>
      <Particles role="patient" />
      <Navbar />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 600, margin: '60px auto', padding: '0 24px' }}>
        <div className="glass animate-cardPop" style={{ padding: 48, textAlign: 'center' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
          <h2 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 28, fontWeight: 700, color: '#0d7c6e', marginBottom: 12 }}>Appointment Booked!</h2>
          <div style={{ background: 'rgba(13,124,110,.08)', borderRadius: 14, padding: 20, marginBottom: 24 }}>
            <p style={{ fontSize: 12, color: '#8c7355', marginBottom: 4 }}>APPOINTMENT ID</p>
            <p style={{ fontSize: 22, fontWeight: 800, color: '#0d7c6e', fontFamily: '"DM Mono",monospace' }}>{success.appointmentId}</p>
          </div>
          <p style={{ color: '#5c4a2a', marginBottom: 8 }}>📅 {success.date} at {success.time}</p>
          <p style={{ color: '#5c4a2a', marginBottom: 24 }}>🏥 {success.department}</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn-primary" onClick={() => router.push('/patient/history')}>View History</button>
            <button className="btn-ghost" onClick={() => { setSuccess(null); setForm(f => ({ ...f, problem: '', department: '', doctorId: '', date: '', time: '' })); }}>Book Another</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div data-role="patient" style={{ minHeight: '100vh', position: 'relative' }}>
      <Particles role="patient" />
      <Navbar />
      <main style={{ position: 'relative', zIndex: 1, maxWidth: 800, margin: '0 auto', padding: '40px 24px' }}>
        <div className="animate-fadeUp" style={{ marginBottom: 32 }}>
          <p style={{ color: '#8c7355', fontSize: 14 }}>📅 Patient Portal</p>
          <h1 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 34, fontWeight: 700, color: '#1a1008' }}>Book Appointment</h1>
          {activeCount >= 3 && (
            <div style={{ marginTop: 12, padding: '12px 16px', background: 'rgba(192,57,43,.09)', border: '1.5px solid rgba(192,57,43,.2)', borderRadius: 12, color: '#c0392b', fontSize: 14, fontWeight: 600 }}>
              ⚠️ Maximum 3 active appointments reached. Complete an existing appointment first.
            </div>
          )}
        </div>

        <form className="glass animate-cardPop" style={{ padding: 36 }} onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div>
              <label className="inp-label">Full Name *</label>
              <input className="inp" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div>
              <label className="inp-label">Mobile Number *</label>
              <input className="inp" type="tel" placeholder="+91 XXXXX XXXXX" value={form.mobile} onChange={e => setForm(f => ({ ...f, mobile: e.target.value }))} required />
            </div>
            <div>
              <label className="inp-label">Age *</label>
              <input className="inp" type="number" min={1} max={120} value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))} required />
            </div>
            <div>
              <label className="inp-label">Blood Group *</label>
              <select className="inp" value={form.bloodGroup} onChange={e => setForm(f => ({ ...f, bloodGroup: e.target.value }))}>
                {BLOOD_GROUPS.map(bg => <option key={bg}>{bg}</option>)}
              </select>
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="inp-label">Problem Description *</label>
              <textarea className="inp" rows={3} placeholder="Describe your symptoms or reason for visit…" value={form.problem} onChange={e => setForm(f => ({ ...f, problem: e.target.value }))} required style={{ resize: 'vertical' }} />
            </div>
            <div>
              <label className="inp-label">Department *</label>
              <select className="inp" value={form.department} onChange={e => handleDeptChange(e.target.value)} required>
                <option value="">Select department…</option>
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="inp-label">Doctor (Optional)</label>
              <select className="inp" value={form.doctorId} onChange={e => handleDoctorChange(e.target.value)} disabled={!form.department}>
                <option value="">Admin will assign</option>
                {doctors.map(d => <option key={d._id} value={d._id}>{d.name} — {d.specialization}</option>)}
              </select>
            </div>
            <div>
              <label className="inp-label">Date *</label>
              <input className="inp" type="date" min={new Date().toISOString().split('T')[0]} value={form.date} onChange={e => handleDateChange(e.target.value)} required />
            </div>
            <div>
              <label className="inp-label">Time Slot *</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 2 }}>
                {TIME_SLOTS.map(t => {
                  const isBooked = bookedSlots.includes(t);
                  return (
                    <button type="button" key={t} disabled={isBooked} onClick={() => !isBooked && setForm(f => ({ ...f, time: t }))}
                      style={{
                        padding: '7px 12px', borderRadius: 8, border: '1.5px solid',
                        fontSize: 13, fontWeight: 600, cursor: isBooked ? 'not-allowed' : 'pointer',
                        borderColor: form.time === t ? '#0d7c6e' : isBooked ? 'rgba(192,57,43,.25)' : 'rgba(180,140,90,.2)',
                        background: form.time === t ? '#0d7c6e' : isBooked ? 'rgba(192,57,43,.07)' : 'transparent',
                        color: form.time === t ? '#fff' : isBooked ? '#c0392b' : '#5c4a2a',
                        textDecoration: isBooked ? 'line-through' : 'none',
                        transition: 'all .15s',
                      }}>
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {error && <div style={{ marginTop: 16, padding: '10px 14px', background: 'rgba(192,57,43,.09)', border: '1px solid rgba(192,57,43,.2)', borderRadius: 10, color: '#c0392b', fontSize: 13 }}>⚠️ {error}</div>}

          <button type="submit" className="btn-primary" disabled={loading || activeCount >= 3} style={{ width: '100%', justifyContent: 'center', marginTop: 24, padding: '14px' }}>
            {loading ? '⏳ Booking…' : '📅 Confirm Appointment'}
          </button>
        </form>
      </main>
    </div>
  );
}
