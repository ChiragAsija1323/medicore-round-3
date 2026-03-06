'use client';
import { useEffect, useState } from 'react';

export default function IntroSplash({ onDone, role = 'patient' }) {
  const [phase, setPhase] = useState('sweep'); // sweep → logo → progress → out
  const [pct, setPct] = useState(0);

  const ROLE_CONFIG = {
    patient: { h: 165, label: 'Patient Portal', emoji: '🩺', tagline: 'Your health, our priority' },
    doctor:  { h: 210, label: 'Doctor Portal',  emoji: '👨‍⚕️', tagline: 'Empowering healing hands' },
    admin:   { h: 32,  label: 'Admin Portal',   emoji: '🏥', tagline: 'Command & control centre' },
  };
  const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.patient;
  const accentColor = `hsl(${cfg.h}, 78%, 40%)`;
  const accentLight = `hsl(${cfg.h}, 65%, 60%)`;

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('logo'), 400);
    const t2 = setTimeout(() => setPhase('progress'), 900);

    let start = null;
    const tick = (ts) => {
      if (!start) start = ts;
      const p = Math.min(100, ((ts - start) / 1400) * 100);
      setPct(Math.round(p));
      if (p < 100) requestAnimationFrame(tick);
      else setTimeout(() => { setPhase('out'); setTimeout(onDone, 500); }, 100);
    };
    const t3 = setTimeout(() => requestAnimationFrame(tick), 900);

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 99999,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      background: '#f5f0e8', overflow: 'hidden',
      opacity: phase === 'out' ? 0 : 1,
      transform: phase === 'out' ? 'scale(1.06)' : 'scale(1)',
      transition: phase === 'out' ? 'opacity .45s ease, transform .45s ease' : 'none',
    }}>
      {/* Sweep panel */}
      <div style={{
        position: 'absolute', inset: 0,
        background: `linear-gradient(135deg, ${accentColor}, ${accentLight})`,
        transformOrigin: 'left center',
        transform: phase === 'sweep' ? 'scaleX(0)' : phase === 'logo' || phase === 'progress' ? 'scaleX(0)' : 'scaleX(0)',
        animation: 'introSweep 1s cubic-bezier(.76,0,.24,1) forwards',
        zIndex: 1,
      }} />

      {/* Decorative orbiting rings */}
      <div style={{
        position: 'absolute', width: 400, height: 400, borderRadius: '50%',
        border: `1px solid hsla(${cfg.h}, 60%, 60%, 0.12)`,
        animation: 'orbitRing 20s linear infinite',
      }} />
      <div style={{
        position: 'absolute', width: 600, height: 600, borderRadius: '50%',
        border: `1px solid hsla(${cfg.h}, 60%, 60%, 0.07)`,
        animation: 'orbitRing 35s linear infinite reverse',
      }} />

      {/* Glow blob */}
      <div style={{
        position: 'absolute', width: 500, height: 500, borderRadius: '50%',
        background: `radial-gradient(circle, hsla(${cfg.h}, 70%, 60%, 0.15), transparent 70%)`,
        filter: 'blur(60px)',
        animation: 'blobMorph 8s ease-in-out infinite',
      }} />

      {/* Logo block */}
      <div style={{
        position: 'relative', zIndex: 2, textAlign: 'center',
        opacity: phase === 'sweep' ? 0 : 1,
        transform: phase === 'sweep' ? 'scale(.5) translateY(30px)' : 'scale(1) translateY(0)',
        transition: 'all .55s cubic-bezier(.34,1.56,.64,1)',
      }}>
        {/* Icon */}
        <div style={{
          width: 88, height: 88, borderRadius: 26, margin: '0 auto 20px',
          background: `linear-gradient(135deg, ${accentColor}, ${accentLight})`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 44,
          boxShadow: `0 12px 40px hsla(${cfg.h}, 70%, 50%, 0.45)`,
          animation: 'heartbeat 2.4s ease-in-out infinite',
        }}>{cfg.emoji}</div>

        {/* Logo text */}
        <h1 style={{
          fontFamily: '"Cormorant Garamond", serif',
          fontSize: 52, fontWeight: 700, color: '#18120a', letterSpacing: '-0.02em', lineHeight: 1,
        }}>MediCore</h1>
        <p style={{ fontFamily: '"Outfit", sans-serif', fontSize: 14, color: '#937860', marginTop: 6, letterSpacing: '.12em', textTransform: 'uppercase' }}>
          Intelligence
        </p>

        {/* Tagline */}
        <p style={{
          fontFamily: '"Cormorant Garamond", serif', fontStyle: 'italic',
          fontSize: 20, color: accentColor, marginTop: 10,
          opacity: phase === 'progress' ? 1 : 0,
          transform: phase === 'progress' ? 'translateY(0)' : 'translateY(10px)',
          transition: 'all .4s ease .1s',
        }}>{cfg.tagline}</p>

        {/* Progress bar */}
        <div style={{
          width: 220, height: 3, background: 'rgba(180,140,90,.15)', borderRadius: 3,
          margin: '28px auto 0', overflow: 'hidden',
          opacity: phase === 'progress' ? 1 : 0,
          transition: 'opacity .3s ease',
        }}>
          <div style={{
            height: '100%', width: `${pct}%`,
            background: `linear-gradient(90deg, ${accentColor}, ${accentLight})`,
            borderRadius: 3, transition: 'width .05s linear',
          }} />
        </div>
        <p style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 11, color: '#937860', marginTop: 8, letterSpacing: '.1em',
          opacity: phase === 'progress' ? 1 : 0,
        }}>{pct}%</p>
      </div>

      {/* Floating particles */}
      {[...Array(12)].map((_, i) => (
        <div key={i} style={{
          position: 'absolute',
          width: 6 + (i % 4) * 3, height: 6 + (i % 4) * 3,
          borderRadius: '50%',
          background: `hsla(${cfg.h}, 60%, 60%, ${0.3 + (i % 3) * 0.15})`,
          left: `${8 + (i * 8.2) % 86}%`,
          top: `${10 + (i * 11.3) % 80}%`,
          animation: `bubbleRise ${8 + (i % 6)}s ${(i * 0.8) % 5}s infinite ease-in`,
          filter: `blur(${i % 2}px)`,
        }} />
      ))}
    </div>
  );
}
