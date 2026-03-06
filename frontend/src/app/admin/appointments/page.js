'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/shared/Navbar';
import dynamic from 'next/dynamic';
const Particles = dynamic(() => import('@/components/shared/Particles'), { ssr: false });
import api, { getUser } from '@/lib/api';

const STATUS_BADGE = { 'Assigned': 'badge-assigned', 'In Process': 'badge-inprocess', 'Completed': 'badge-completed' };

export default function AdminAppointments() {
  const router = useRouter();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [assignModal, setAssignModal] = useState(null); // appointment being assigned
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'admin') { router.push('/auth'); return; }
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [apptRes, docRes] = await Promise.all([api.get('/appointments/all'), api.get('/doctors')]);
      setAppointments(apptRes.data.appointments || []);
      setDoctors(docRes.data.doctors || []);
    } catch {} finally { setLoading(false); }
  };

  const assignDoctor = async () => {
    if (!selectedDoctor) return;
    setSaving(true);
    try {
      const { data } = await api.patch(`/appointments/${assignModal._id}/assign`, { doctorId: selectedDoctor });
      setAppointments(prev => prev.map(a => a._id === assignModal._id ? { ...a, doctorAssigned: data.appointment.doctorAssigned } : a));
      setAssignModal(null); setSelectedDoctor('');
    } catch {} finally { setSaving(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status } : a));
    } catch {}
  };

  const filtered = appointments.filter(a => {
    const matchFilter = filter === 'all' || a.status === filter;
    const matchSearch = !search || a.name?.toLowerCase().includes(search.toLowerCase()) || a.appointmentId?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div data-role="admin" style={{ minHeight: '100vh', position: 'relative' }}>
      <Particles role="admin" />
      <Navbar />
      <main style={{ position: 'relative', zIndex: 1, maxWidth: 1300, margin: '0 auto', padding: '40px 24px' }}>
        <div className="animate-fadeUp" style={{ marginBottom: 28 }}>
          <p style={{ color: '#8c7355', fontSize: 14 }}>🏥 Admin Portal</p>
          <h1 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 34, fontWeight: 700, color: '#1a1008' }}>Appointments</h1>
        </div>

        {/* Filter bar */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <input className="inp" placeholder="🔍 Search by name or ID…" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 280 }} />
          <div style={{ display: 'flex', gap: 6 }}>
            {[{k:'all',l:'All'},{k:'Assigned',l:'Assigned'},{k:'In Process',l:'In Process'},{k:'Completed',l:'Completed'}].map(f => (
              <button key={f.k} onClick={() => setFilter(f.k)} style={{
                padding: '8px 14px', borderRadius: 10, border: '1.5px solid', cursor: 'pointer', fontSize: 13, fontWeight: 600, transition: 'all .15s',
                borderColor: filter === f.k ? '#0d7c6e' : 'rgba(180,140,90,.2)',
                background: filter === f.k ? '#0d7c6e' : 'transparent',
                color: filter === f.k ? '#fff' : '#5c4a2a',
              }}>{f.l}</button>
            ))}
          </div>
        </div>

        <div className="glass animate-cardPop">
          {loading ? <div style={{ textAlign:'center', padding:60, color:'#8c7355' }}>Loading…</div> : filtered.length === 0 ? (
            <div style={{ textAlign:'center', padding:60 }}><div style={{ fontSize:48, marginBottom:12 }}>📅</div><p style={{ color:'#8c7355' }}>No appointments found.</p></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>ID</th><th>Patient</th><th>Dept</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {filtered.map((a, i) => (
                    <tr key={a._id} className="animate-fadeUp" style={{ animationDelay: `${i * 0.03}s` }}>
                      <td><span style={{ fontFamily:'"DM Mono",monospace', fontSize:12, color:'#0d7c6e', fontWeight:600 }}>{a.appointmentId}</span></td>
                      <td>
                        <div style={{ fontWeight:600, fontSize:14 }}>{a.name}</div>
                        <div style={{ fontSize:12, color:'#8c7355' }}>Age {a.age} · {a.bloodGroup}</div>
                      </td>
                      <td style={{ fontSize:13 }}>{a.department}</td>
                      <td>
                        {a.doctorAssigned ? (
                          <span style={{ fontSize:13, fontWeight:500 }}>{a.doctorAssigned.name}</span>
                        ) : (
                          <span style={{ fontSize:12, color:'#c47c1a', fontWeight:600, background:'rgba(196,124,26,.1)', padding:'3px 8px', borderRadius:6 }}>Unassigned</span>
                        )}
                      </td>
                      <td style={{ fontSize:13 }}>{a.date}</td>
                      <td style={{ fontSize:13 }}>{a.time}</td>
                      <td><span className={`badge ${STATUS_BADGE[a.status]}`}>● {a.status}</span></td>
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          <button onClick={() => { setAssignModal(a); setSelectedDoctor(a.doctorAssigned?._id || ''); }} style={{ padding:'5px 10px', borderRadius:7, border:'1.5px solid rgba(13,124,110,.3)', background:'transparent', color:'#0d7c6e', fontSize:12, fontWeight:600, cursor:'pointer' }}>
                            {a.doctorAssigned ? '↻ Reassign' : '+ Assign'}
                          </button>
                          {a.status !== 'Completed' && (
                            <select value={a.status} onChange={e => updateStatus(a._id, e.target.value)} style={{ padding:'5px 8px', borderRadius:7, border:'1.5px solid rgba(180,140,90,.2)', background:'transparent', fontSize:12, cursor:'pointer', color:'#5c4a2a' }}>
                              <option>Assigned</option>
                              <option>In Process</option>
                              <option>Completed</option>
                            </select>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Assign Doctor Modal */}
      {assignModal && (
        <div className="modal-overlay" onClick={() => setAssignModal(null)}>
          <div className="glass modal-box" onClick={e => e.stopPropagation()} style={{ padding:36 }}>
            <h2 style={{ fontFamily:'"Playfair Display",serif', fontSize:22, fontWeight:700, marginBottom:6 }}>Assign Doctor</h2>
            <p style={{ color:'#8c7355', fontSize:14, marginBottom:20 }}>Patient: <strong>{assignModal.name}</strong> · {assignModal.department}</p>
            <label className="inp-label">Select Doctor</label>
            <select className="inp" value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)} style={{ marginBottom:20 }}>
              <option value="">Choose a doctor…</option>
              {doctors.filter(d => !assignModal.department || d.department === assignModal.department).map(d => (
                <option key={d._id} value={d._id}>{d.name} — {d.specialization}</option>
              ))}
              <optgroup label="Other Departments">
                {doctors.filter(d => d.department !== assignModal.department).map(d => (
                  <option key={d._id} value={d._id}>{d.name} — {d.department}</option>
                ))}
              </optgroup>
            </select>
            <div style={{ display:'flex', gap:12 }}>
              <button className="btn-primary" onClick={assignDoctor} disabled={!selectedDoctor || saving} style={{ flex:1, justifyContent:'center' }}>
                {saving ? '…' : '✓ Assign Doctor'}
              </button>
              <button className="btn-ghost" onClick={() => setAssignModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
