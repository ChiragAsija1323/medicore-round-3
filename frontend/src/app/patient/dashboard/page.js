'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/shared/Navbar';
import dynamic from 'next/dynamic';
const Particles = dynamic(() => import('@/components/shared/Particles'), { ssr: false });
import { getUser } from '@/lib/api';
import api from '@/lib/api';

const CARDS = [
  { href: '/patient/book-appointment', icon: '📅', title: 'Book Appointment', desc: 'Schedule a visit with your preferred doctor', color: '#0d7c6e', grad: 'linear-gradient(135deg,#0d7c6e,#1ab8a4)' },
  { href: '/patient/raise-query', icon: '💬', title: 'Raise a Query', desc: 'Submit a medical question or concern', color: '#0369a1', grad: 'linear-gradient(135deg,#0369a1,#0891b2)' },
  { href: '/patient/history', icon: '📋', title: 'View History', desc: 'Track appointments & query statuses', color: '#c47c1a', grad: 'linear-gradient(135deg,#c47c1a,#f0a832)' },
];

export default function PatientDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ appointments: 0, queries: 0, active: 0 });

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'patient') { router.push('/auth'); return; }
    setUser(u);
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [apptRes, qryRes] = await Promise.all([
        api.get('/appointments/mine'),
        api.get('/queries/mine'),
      ]);
      const appts = apptRes.data.appointments || [];
      setStats({
        appointments: appts.length,
        queries: qryRes.data.queries?.length || 0,
        active: appts.filter(a => a.status !== 'Completed').length,
      });
    } catch {}
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div data-role="patient" style={{ minHeight: '100vh', position: 'relative' }}>
      <Particles role="patient" />
      <Navbar />
      <main style={{ position: 'relative', zIndex: 1, maxWidth: 1100, margin: '0 auto', padding: '40px 24px' }}>
        {/* Hero greeting */}
        <div className="animate-fadeUp" style={{ marginBottom: 48 }}>
          <p style={{ color: '#8c7355', fontSize: 14, marginBottom: 6 }}>🏥 Patient Portal</p>
          <h1 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 40, fontWeight: 700, color: '#1a1008', lineHeight: 1.1 }}>
            {greeting},<br />
            <span style={{ color: '#0d7c6e' }}>{user?.name || '...'}</span>
          </h1>
          <p style={{ color: '#5c4a2a', marginTop: 10, fontSize: 16 }}>How can we help you today?</p>
        </div>

        {/* Stats bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 48 }}>
          {[
            { label: 'Total Appointments', value: stats.appointments, icon: '📅', color: '#0d7c6e' },
            { label: 'Active Appointments', value: stats.active, icon: '⏳', color: '#c47c1a' },
            { label: 'Queries Raised', value: stats.queries, icon: '💬', color: '#0369a1' },
          ].map((s, i) => (
            <div key={i} className="glass animate-cardPop stat-card" style={{ animationDelay: `${i * 0.08}s` }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 32, fontWeight: 800, color: s.color, fontFamily: '"Cormorant Garamond",serif' }}>{s.value}</div>
              <div style={{ fontSize: 13, color: '#8c7355', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Action cards */}
        <h2 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 24, fontWeight: 700, color: '#1a1008', marginBottom: 24 }}>What would you like to do?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 24 }}>
          {CARDS.map((card, i) => (
            <Link key={card.href} href={card.href} style={{ textDecoration: 'none' }}>
              <div className="glass animate-cardPop" style={{
                animationDelay: `${i * 0.1 + 0.2}s`,
                padding: 32, cursor: 'pointer', transition: 'transform .25s, box-shadow .25s',
                position: 'relative', overflow: 'hidden',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = `0 20px 60px ${card.color}22, 0 6px 20px ${card.color}14`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--sh-card)'; }}>
                <div style={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, borderRadius: '50%', background: `${card.color}10` }} />
                <div style={{
                  width: 56, height: 56, borderRadius: 16, fontSize: 26,
                  background: card.grad, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 18, boxShadow: `0 6px 20px ${card.color}35`,
                }}>{card.icon}</div>
                <h3 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 22, fontWeight: 700, color: '#1a1008', marginBottom: 8 }}>{card.title}</h3>
                <p style={{ color: '#8c7355', fontSize: 14, lineHeight: 1.6 }}>{card.desc}</p>
                <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 6, color: card.color, fontWeight: 600, fontSize: 14 }}>
                  Get started <span style={{ fontSize: 18 }}>→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Limit warning */}
        {stats.active >= 3 && (
          <div className="animate-fadeUp" style={{ marginTop: 32, padding: '16px 20px', background: 'rgba(192,57,43,.08)', border: '1.5px solid rgba(192,57,43,.2)', borderRadius: 14 }}>
            <p style={{ color: '#c0392b', fontWeight: 600, fontSize: 14 }}>⚠️ You have reached the maximum of 3 active appointments. Please complete or wait for existing ones before booking new.</p>
          </div>
        )}
      </main>
    </div>
  );
}
