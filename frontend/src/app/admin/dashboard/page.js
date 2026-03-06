'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/shared/Navbar';
import dynamic from 'next/dynamic';
const Particles = dynamic(() => import('@/components/shared/Particles'), { ssr: false });
import api, { getUser } from '@/lib/api';

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({ appointments: 0, queries: 0, pending: 0, completed: 0 });
  const [recentAppts, setRecentAppts] = useState([]);
  const [recentQueries, setRecentQueries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'admin') { router.push('/auth'); return; }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [apptRes, qryRes] = await Promise.all([api.get('/appointments/all'), api.get('/queries/all')]);
      const appts = apptRes.data.appointments || [];
      const queries = qryRes.data.queries || [];
      setStats({
        appointments: appts.length,
        queries: queries.length,
        pending: appts.filter(a => a.status === 'Assigned').length,
        completed: appts.filter(a => a.status === 'Completed').length,
      });
      setRecentAppts(appts.slice(0, 5));
      setRecentQueries(queries.slice(0, 5));
    } catch {} finally { setLoading(false); }
  };

  const STAT_CARDS = [
    { label: 'Total Appointments', value: stats.appointments, icon: '📅', color: '#0d7c6e', href: '/admin/appointments' },
    { label: 'Total Queries', value: stats.queries, icon: '💬', color: '#0369a1', href: '/admin/queries' },
    { label: 'Pending Assignments', value: stats.pending, icon: '⏳', color: '#c47c1a', href: '/admin/appointments' },
    { label: 'Completed', value: stats.completed, icon: '✅', color: '#059669', href: '/admin/appointments' },
  ];

  return (
    <div data-role="admin" style={{ minHeight: '100vh', position: 'relative' }}>
      <Particles role="admin" />
      <Navbar />
      <main style={{ position: 'relative', zIndex: 1, maxWidth: 1200, margin: '0 auto', padding: '40px 24px' }}>
        <div className="animate-fadeUp" style={{ marginBottom: 36 }}>
          <p style={{ color: '#8c7355', fontSize: 14 }}>🏥 Admin Portal</p>
          <h1 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 38, fontWeight: 700, color: '#1a1008' }}>Hospital Overview</h1>
          <p style={{ color: '#5c4a2a', marginTop: 6 }}>Welcome back. Here's what's happening today.</p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 20, marginBottom: 40 }}>
          {STAT_CARDS.map((s, i) => (
            <Link key={i} href={s.href} style={{ textDecoration: 'none' }}>
              <div className="glass stat-card animate-cardPop" style={{ animationDelay: `${i * 0.08}s`, cursor: 'pointer' }}>
                <div style={{ fontSize: 32, marginBottom: 10 }}>{s.icon}</div>
                <div style={{ fontSize: 40, fontWeight: 800, color: s.color, fontFamily: '"Cormorant Garamond",serif' }}>{loading ? '…' : s.value}</div>
                <div style={{ fontSize: 13, color: '#8c7355', marginTop: 4 }}>{s.label}</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 36 }}>
          {[
            { href: '/admin/appointments', icon: '📅', title: 'Manage Appointments', desc: 'Assign doctors, update statuses, view all bookings', color: '#0d7c6e', grad: 'linear-gradient(135deg,#0d7c6e,#1ab8a4)' },
            { href: '/admin/queries', icon: '💬', title: 'Manage Queries', desc: 'Review patient queries, update resolution status', color: '#0369a1', grad: 'linear-gradient(135deg,#0369a1,#0891b2)' },
          ].map((c, i) => (
            <Link key={i} href={c.href} style={{ textDecoration: 'none' }}>
              <div className="glass animate-cardPop" style={{ animationDelay: `${i * 0.1 + 0.3}s`, padding: 28, cursor: 'pointer', transition: 'transform .2s, box-shadow .2s', position: 'relative', overflow: 'hidden' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 16px 50px ${c.color}18`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--sh-card)'; }}>
                <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: `${c.color}10` }} />
                <div style={{ width: 48, height: 48, borderRadius: 13, background: c.grad, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 14, boxShadow: `0 4px 16px ${c.color}30` }}>{c.icon}</div>
                <h3 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 20, fontWeight: 700, color: '#1a1008', marginBottom: 6 }}>{c.title}</h3>
                <p style={{ color: '#8c7355', fontSize: 13, lineHeight: 1.6 }}>{c.desc}</p>
                <div style={{ marginTop: 14, color: c.color, fontWeight: 600, fontSize: 13 }}>Open → </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Recent activity */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div className="glass animate-cardPop" style={{ animationDelay: '.4s' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(180,140,90,.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, color: '#1a1008' }}>Recent Appointments</h3>
              <Link href="/admin/appointments" style={{ fontSize: 13, color: '#0d7c6e', fontWeight: 600, textDecoration: 'none' }}>View all</Link>
            </div>
            <div style={{ padding: '8px 0' }}>
              {recentAppts.length === 0 ? <p style={{ padding: '20px 24px', color: '#8c7355', fontSize: 14 }}>No appointments yet.</p> : recentAppts.map((a, i) => (
                <div key={a._id} className="animate-fadeUp" style={{ animationDelay: `${i * 0.05}s`, padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: i < recentAppts.length - 1 ? '1px solid rgba(180,140,90,.07)' : 'none' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{a.name}</div>
                    <div style={{ fontSize: 12, color: '#8c7355' }}>{a.department} · {a.date}</div>
                  </div>
                  <span className={`badge ${a.status === 'Completed' ? 'badge-completed' : a.status === 'In Process' ? 'badge-inprocess' : 'badge-assigned'}`} style={{ fontSize: 11 }}>{a.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass animate-cardPop" style={{ animationDelay: '.5s' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(180,140,90,.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, color: '#1a1008' }}>Recent Queries</h3>
              <Link href="/admin/queries" style={{ fontSize: 13, color: '#0369a1', fontWeight: 600, textDecoration: 'none' }}>View all</Link>
            </div>
            <div style={{ padding: '8px 0' }}>
              {recentQueries.length === 0 ? <p style={{ padding: '20px 24px', color: '#8c7355', fontSize: 14 }}>No queries yet.</p> : recentQueries.map((q, i) => (
                <div key={q._id} className="animate-fadeUp" style={{ animationDelay: `${i * 0.05}s`, padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: i < recentQueries.length - 1 ? '1px solid rgba(180,140,90,.07)' : 'none' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{q.name}</div>
                    <div style={{ fontSize: 12, color: '#8c7355' }}>{q.category}</div>
                  </div>
                  <span className={`badge ${q.status === 'Resolved' ? 'badge-resolved' : q.status === 'In Review' ? 'badge-inreview' : 'badge-pending'}`} style={{ fontSize: 11 }}>{q.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
