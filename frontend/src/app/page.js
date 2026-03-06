'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUser } from '@/lib/api';
import Bubbles from '@/components/shared/Bubbles';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const user = getUser();
    if (!user) { router.push('/auth'); return; }
    const routes = { patient: '/patient/dashboard', doctor: '/doctor/profile', admin: '/admin/dashboard' };
    router.push(routes[user.role] || '/auth');
  }, [router]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Bubbles />
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg,#0d7c6e,#1ab8a4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 28, fontWeight: 700, margin: '0 auto 16px', boxShadow: '0 8px 28px rgba(13,124,110,.35)' }}>M</div>
        <p style={{ color: '#8c7355', fontSize: 15 }}>Redirecting you…</p>
      </div>
    </div>
  );
}
