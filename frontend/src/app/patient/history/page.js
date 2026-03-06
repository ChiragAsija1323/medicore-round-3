'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/shared/Navbar';
import dynamic from 'next/dynamic';
const Particles = dynamic(() => import('@/components/shared/Particles'), { ssr: false });
import api, { getUser } from '@/lib/api';

const STATUS_BADGE = {
  'Assigned': 'badge-assigned', 'In Process': 'badge-inprocess', 'Completed': 'badge-completed',
  'Pending': 'badge-pending', 'In Review': 'badge-inreview', 'Resolved': 'badge-resolved',
};

export default function History() {
  const router = useRouter();
  const [tab, setTab] = useState('appointments');
  const [appointments, setAppointments] = useState([]);
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'patient') { router.push('/auth'); return; }
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [a, q] = await Promise.all([api.get('/appointments/mine'), api.get('/queries/mine')]);
      setAppointments(a.data.appointments || []);
      setQueries(q.data.queries || []);
    } catch {} finally { setLoading(false); }
  };

  return (
    <div data-role="patient" style={{ minHeight: '100vh', position: 'relative' }}>
      <Particles role="patient" />
      <Navbar />
      <main style={{ position: 'relative', zIndex: 1, maxWidth: 1100, margin: '0 auto', padding: '40px 24px' }}>
        <div className="animate-fadeUp" style={{ marginBottom: 32 }}>
          <p style={{ color: '#8c7355', fontSize: 14 }}>📋 Patient Portal</p>
          <h1 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 34, fontWeight: 700, color: '#1a1008' }}>My History</h1>
        </div>

        {/* Tab switcher */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 32, background: 'rgba(180,140,90,.08)', borderRadius: 14, padding: 4, width: 'fit-content' }}>
          {[
            { key: 'appointments', label: `📅 Appointments (${appointments.length})` },
            { key: 'queries', label: `💬 Queries (${queries.length})` },
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              padding: '10px 20px', borderRadius: 10, border: 'none', cursor: 'pointer',
              fontSize: 14, fontWeight: 600,
              background: tab === t.key ? '#0d7c6e' : 'transparent',
              color: tab === t.key ? '#fff' : '#8c7355',
              boxShadow: tab === t.key ? '0 3px 12px rgba(13,124,110,.28)' : 'none',
              transition: 'all .2s',
            }}>{t.label}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#8c7355' }}>Loading your history…</div>
        ) : tab === 'appointments' ? (
          <div className="glass animate-fadeIn">
            {appointments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 60 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📅</div>
                <p style={{ color: '#8c7355' }}>No appointments yet. <a href="/patient/book-appointment" style={{ color: '#0d7c6e', fontWeight: 600 }}>Book one now</a></p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Appointment ID</th><th>Doctor</th><th>Department</th><th>Date</th><th>Time</th><th>Status</th><th>Booked On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((a, i) => (
                      <tr key={a._id} className="animate-fadeUp" style={{ animationDelay: `${i * 0.04}s` }}>
                        <td><span style={{ fontFamily: '"DM Mono",monospace', fontSize: 13, color: '#0d7c6e', fontWeight: 600 }}>{a.appointmentId}</span></td>
                        <td>{a.doctorAssigned?.name || <span style={{ color: '#8c7355', fontSize: 13 }}>Pending assignment</span>}</td>
                        <td>{a.department}</td>
                        <td>{a.date}</td>
                        <td>{a.time}</td>
                        <td><span className={`badge ${STATUS_BADGE[a.status]}`}>● {a.status}</span></td>
                        <td style={{ fontSize: 12, color: '#8c7355' }}>{new Date(a.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="glass animate-fadeIn">
            {queries.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 60 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>💬</div>
                <p style={{ color: '#8c7355' }}>No queries yet. <a href="/patient/raise-query" style={{ color: '#0369a1', fontWeight: 600 }}>Raise one now</a></p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Tracking ID</th><th>Category</th><th>Description</th><th>Status</th><th>Submitted On</th></tr>
                  </thead>
                  <tbody>
                    {queries.map((q, i) => (
                      <tr key={q._id} className="animate-fadeUp" style={{ animationDelay: `${i * 0.04}s` }}>
                        <td><span style={{ fontFamily: '"DM Mono",monospace', fontSize: 13, color: '#0369a1', fontWeight: 600 }}>{q.trackingId}</span></td>
                        <td>{q.category}</td>
                        <td style={{ maxWidth: 240 }}><span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontSize: 13, color: '#5c4a2a' }}>{q.description}</span></td>
                        <td><span className={`badge ${STATUS_BADGE[q.status]}`}>● {q.status}</span></td>
                        <td style={{ fontSize: 12, color: '#8c7355' }}>{new Date(q.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
