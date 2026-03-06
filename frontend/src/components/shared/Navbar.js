'use client';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { getUser, clearAuth } from '@/lib/api';
import { useState, useEffect } from 'react';

const NAV = {
  patient: [
    { href: '/patient/dashboard', label: 'Dashboard', icon: '⊞' },
    { href: '/patient/book-appointment', label: 'Book', icon: '📅' },
    { href: '/patient/raise-query', label: 'Query', icon: '💬' },
    { href: '/patient/history', label: 'History', icon: '📋' },
  ],
  doctor: [
    { href: '/doctor/profile', label: 'My Profile', icon: '👤' },
    { href: '/doctor/dashboard', label: 'Dashboard', icon: '⊞' },
  ],
  admin: [
    { href: '/admin/dashboard', label: 'Overview', icon: '⊞' },
    { href: '/admin/appointments', label: 'Appointments', icon: '📅' },
    { href: '/admin/queries', label: 'Queries', icon: '💬' },
  ],
};

const ROLE_THEME = {
  patient: { h: 165, label: 'Patient', emoji: '🩺' },
  doctor:  { h: 210, label: 'Doctor',  emoji: '👨‍⚕️' },
  admin:   { h: 32,  label: 'Admin',   emoji: '🏥' },
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setUser(getUser());
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const logout = () => { clearAuth(); router.push('/auth'); };

  const role = user?.role || 'patient';
  const theme = ROLE_THEME[role];
  const accent = `hsl(${theme.h}, 78%, 40%)`;
  const accentGlow = `hsla(${theme.h}, 70%, 50%, 0.28)`;
  const links = NAV[role] || [];

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 500,
      background: scrolled ? 'rgba(245,240,232,0.96)' : 'rgba(245,240,232,0.75)',
      backdropFilter: 'blur(20px) saturate(1.5)',
      borderBottom: scrolled ? `1px solid rgba(180,140,90,0.12)` : '1px solid transparent',
      boxShadow: scrolled ? `0 4px 24px rgba(0,0,0,0.06)` : 'none',
      transition: 'all .35s ease',
    }}>
      {/* Role accent line */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
        background: `linear-gradient(90deg, ${accent}, hsla(${theme.h}, 65%, 58%, 1), ${accent})`,
        backgroundSize: '200% 100%',
        animation: 'shimmer 4s linear infinite',
      }} />

      <div style={{ maxWidth: 1320, margin: '0 auto', padding: '0 24px', height: 62, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        {/* Logo */}
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 12,
            background: `linear-gradient(135deg, ${accent}, hsla(${theme.h}, 65%, 55%, 1))`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: 18, fontWeight: 800,
            boxShadow: `0 4px 14px ${accentGlow}`,
            transition: 'transform .2s, box-shadow .2s',
          }}>M</div>
          <div>
            <div style={{ fontFamily: '"Cormorant Garamond",serif', fontWeight: 700, fontSize: 18, color: '#18120a', lineHeight: 1.1 }}>MediCore</div>
            <div style={{ fontSize: 9, color: '#937860', letterSpacing: '.14em', textTransform: 'uppercase', lineHeight: 1 }}>Intelligence</div>
          </div>
        </Link>

        {/* Nav links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {links.map(l => (
            <Link key={l.href} href={l.href}
              className={`nav-link ${pathname === l.href ? 'active' : ''}`}
              style={pathname === l.href ? { background: accent, boxShadow: `0 4px 14px ${accentGlow}` } : {}}>
              <span style={{ fontSize: 14 }}>{l.icon}</span>
              {l.label}
            </Link>
          ))}
        </div>

        {/* User info + logout */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            {/* Role chip */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '5px 12px', borderRadius: 999,
              background: `hsla(${theme.h}, 60%, 50%, 0.1)`,
              border: `1px solid hsla(${theme.h}, 60%, 50%, 0.2)`,
            }}>
              <span style={{ fontSize: 14 }}>{theme.emoji}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: accent, textTransform: 'capitalize' }}>{theme.label}</span>
            </div>

            {/* Avatar */}
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: `linear-gradient(135deg, ${accent}, hsla(${theme.h}, 60%, 55%, 1))`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 800, fontSize: 14,
              boxShadow: `0 2px 10px ${accentGlow}`,
              border: '2.5px solid rgba(255,255,255,.8)',
            }}>{user.name?.[0]?.toUpperCase() || 'U'}</div>

            <button onClick={logout} className="btn btn-ghost" style={{ padding: '7px 16px', fontSize: 13 }}>
              Sign out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
