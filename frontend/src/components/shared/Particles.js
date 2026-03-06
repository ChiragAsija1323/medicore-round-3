'use client';
import { useEffect, useState } from 'react';

const ROLE_COLORS = {
  patient: { h: 165, s: 65, l: 55 },
  doctor:  { h: 210, s: 65, l: 55 },
  admin:   { h: 32,  s: 75, l: 55 },
};

export default function Particles({ role = 'patient' }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const { h, s, l } = ROLE_COLORS[role] || ROLE_COLORS.patient;
  const accent = `hsl(${h}, ${s}%, ${l}%)`;
  const accentFaint = `hsla(${h}, ${s}%, ${l}%, `;

  const particles = Array.from({ length: 22 }, (_, i) => {
    const seed = (i * 4127 + 31) % 100;
    const size = 10 + (seed % 44);
    return {
      id: i,
      size,
      left: (seed * 1.1 + i * 5.3) % 100,
      delay: (i * 0.55) % 11,
      dur: 13 + (seed % 9),
      opacity: 0.06 + (seed % 12) * 0.008,
    };
  });

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      {/* Large ambient blobs */}
      <div style={{
        position: 'absolute', width: 600, height: 600, top: -120, left: -120, borderRadius: '50%',
        background: `radial-gradient(circle, ${accentFaint}0.10), transparent 70%)`,
        filter: 'blur(60px)', animation: 'blobMorph 12s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', width: 450, height: 450, top: '30%', right: -100, borderRadius: '50%',
        background: `radial-gradient(circle, ${accentFaint}0.08), transparent 70%)`,
        filter: 'blur(50px)', animation: 'blobMorph 16s ease-in-out infinite reverse',
      }} />
      <div style={{
        position: 'absolute', width: 380, height: 380, bottom: '5%', left: '25%', borderRadius: '50%',
        background: `radial-gradient(circle, ${accentFaint}0.07), transparent 70%)`,
        filter: 'blur(45px)', animation: 'blobMorph 10s ease-in-out infinite 3s',
      }} />

      {/* Floating glass bubbles */}
      {particles.map(p => (
        <div key={p.id} className="particle" style={{
          width: p.size, height: p.size,
          bottom: -80, left: `${p.left}%`,
          '--dur': `${p.dur}s`,
          '--delay': `${p.delay}s`,
          background: `radial-gradient(circle at 30% 30%, ${accentFaint}${p.opacity * 3.5}), ${accentFaint}${p.opacity}), transparent 70%)`,
          border: `1px solid ${accentFaint}${p.opacity * 4})`,
          boxShadow: `inset 0 0 ${p.size * 0.3}px rgba(255,255,255,.18)`,
        }} />
      ))}

      {/* Subtle grid pattern */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `linear-gradient(${accentFaint}0.03) 1px, transparent 1px), linear-gradient(90deg, ${accentFaint}0.03) 1px, transparent 1px)`,
        backgroundSize: '60px 60px',
        maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black, transparent)',
      }} />
    </div>
  );
}
