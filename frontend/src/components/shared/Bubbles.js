'use client';
import { useEffect, useState } from 'react';

const BUBBLE_DATA = Array.from({ length: 20 }, (_, i) => {
  const s = (i * 5381 + 7) % 100;
  return {
    id: i,
    size: 14 + (s % 50),
    left: (s * 1.4 + i * 6.8) % 100,
    delay: (i * 0.5) % 10,
    dur: 14 + (s % 10),
    bottom: -80,
  };
});

export default function Bubbles() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      {/* Gradient blobs */}
      <div style={{ position:'absolute',width:500,height:500,top:-100,left:-120,borderRadius:'50%',background:'radial-gradient(circle,rgba(13,124,110,.12) 0%,transparent 70%)',filter:'blur(40px)' }} />
      <div style={{ position:'absolute',width:400,height:400,top:'30%',right:-80,borderRadius:'50%',background:'radial-gradient(circle,rgba(26,184,164,.09) 0%,transparent 70%)',filter:'blur(32px)' }} />
      <div style={{ position:'absolute',width:350,height:350,bottom:'10%',left:'20%',borderRadius:'50%',background:'radial-gradient(circle,rgba(196,124,26,.07) 0%,transparent 70%)',filter:'blur(28px)' }} />

      {/* Rising bubbles */}
      {BUBBLE_DATA.map(b => (
        <div
          key={b.id}
          className="bubble"
          style={{
            width: b.size, height: b.size,
            bottom: b.bottom,
            left: `${b.left}%`,
            '--dur': `${b.dur}s`,
            '--delay': `${b.delay}s`,
            '--sz': `${b.size * 0.4}px`,
          }}
        />
      ))}
    </div>
  );
}
