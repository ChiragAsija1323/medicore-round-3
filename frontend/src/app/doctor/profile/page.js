'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Navbar from '@/components/shared/Navbar';
import api, { getUser } from '@/lib/api';

const Particles = dynamic(() => import('@/components/shared/Particles'), { ssr: false });

const AVATAR_MAP = {
  sarah:  { colors:['#0d7c6e','#1ab8a4'], bg:'#e8f8f5', emoji:'👩‍⚕️', gown:'#1ab8a4' },
  carlos: { colors:['#7c3aed','#a78bfa'], bg:'#f3f0ff', emoji:'👨‍⚕️', gown:'#8b5cf6' },
  elena:  { colors:['#0369a1','#38bdf8'], bg:'#e0f2fe', emoji:'👩‍⚕️', gown:'#0ea5e9' },
  nathan: { colors:['#c0392b','#f87171'], bg:'#fef2f2', emoji:'👨‍⚕️', gown:'#ef4444' },
  james:  { colors:['#065f46','#34d399'], bg:'#ecfdf5', emoji:'👨‍⚕️', gown:'#10b981' },
  priya:  { colors:['#6d28d9','#c084fc'], bg:'#faf5ff', emoji:'👩‍⚕️', gown:'#9333ea' },
  marcus: { colors:['#92400e','#fcd34d'], bg:'#fffbeb', emoji:'👨‍⚕️', gown:'#f59e0b' },
  aiko:   { colors:['#be185d','#f9a8d4'], bg:'#fdf2f8', emoji:'👩‍⚕️', gown:'#ec4899' },
};

function Doctor3DAvatar({ avatar, name }) {
  const cfg = AVATAR_MAP[avatar] || AVATAR_MAP.sarah;
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const ref = useRef(null);

  const onMouseMove = (e) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setTilt({ x: (e.clientY - cy) / 15, y: -(e.clientX - cx) / 15 });
  };
  const onMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <div ref={ref} onMouseMove={onMouseMove} onMouseLeave={onMouseLeave}
      style={{ width:200, height:260, perspective:'700px', cursor:'none', flexShrink:0, position:'relative' }}>

      {/* Outer glow ring */}
      <div style={{
        position:'absolute', inset:-20, borderRadius:'50%',
        background:`radial-gradient(circle, ${cfg.colors[0]}18, transparent 70%)`,
        animation:'blobMorph 8s ease-in-out infinite',
      }} />

      {/* 3D card */}
      <div style={{
        width:'100%', height:'100%',
        transform:`rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition:'transform .15s ease-out',
        transformStyle:'preserve-3d',
        animation: tilt.x === 0 && tilt.y === 0 ? 'floatBob 5s ease-in-out infinite' : 'none',
      }}>
        {/* Body blob */}
        <div style={{
          position:'relative', width:180, height:220, margin:'0 auto',
          background:`linear-gradient(160deg, ${cfg.colors[0]}, ${cfg.colors[1]})`,
          borderRadius:'50% 50% 42% 42% / 58% 58% 42% 42%',
          display:'flex', alignItems:'center', justifyContent:'center',
          boxShadow:`0 24px 60px ${cfg.colors[0]}55, 0 8px 24px ${cfg.colors[0]}33, inset 0 2px 0 rgba(255,255,255,.25)`,
          overflow:'hidden',
        }}>
          {/* Shine overlay */}
          <div style={{ position:'absolute', top:0, left:0, right:0, height:'40%', background:'linear-gradient(180deg,rgba(255,255,255,.22),transparent)', borderRadius:'50% 50% 0 0 / 40% 40% 0 0' }} />

          {/* White coat */}
          <div style={{ position:'absolute', bottom:0, left:'8%', right:'8%', height:'52%', background:`linear-gradient(180deg, rgba(255,255,255,.18), rgba(255,255,255,.08))`, borderRadius:'0 0 42% 42%', border:'1px solid rgba(255,255,255,.12)' }} />

          {/* Doctor emoji */}
          <div style={{ fontSize:80, lineHeight:1, zIndex:2, filter:'drop-shadow(0 4px 12px rgba(0,0,0,.2))', marginTop:-20 }}>{cfg.emoji}</div>

          {/* ID badge */}
          <div style={{
            position:'absolute', bottom:22, left:'50%', transform:'translateX(-50%)',
            background:'rgba(255,255,255,.25)', borderRadius:8, padding:'3px 10px',
            backdropFilter:'blur(4px)', border:'1px solid rgba(255,255,255,.3)',
            fontSize:10, color:'#fff', fontWeight:700, letterSpacing:'.06em', whiteSpace:'nowrap',
          }}>🪪 {name?.split(' ').slice(-1)[0] || 'MD'}</div>

          {/* Stethoscope */}
          <div style={{ position:'absolute', bottom:50, right:16, fontSize:22, animation:'stethoscopeSwing 3s ease-in-out infinite', transformOrigin:'top center' }}>🩺</div>
        </div>

        {/* Shadow on floor */}
        <div style={{
          width:120, height:16, margin:'-6px auto 0',
          background:'radial-gradient(ellipse, rgba(0,0,0,.18), transparent 70%)',
          filter:'blur(4px)',
          animation:'floatBob 5s ease-in-out infinite reverse',
        }} />
      </div>

      {/* Orbiting rings */}
      <div style={{
        position:'absolute', top:20, left:10, right:10, bottom:30,
        borderRadius:'50%', border:`2px dashed ${cfg.colors[0]}28`,
        animation:'orbitRing 12s linear infinite',
        pointerEvents:'none',
      }} />
      <svg style={{ position:'absolute', top:30, left:15, right:15, bottom:35, pointerEvents:'none' }}
        viewBox="0 0 170 200" fill="none">
        {[...Array(8)].map((_, i) => (
          <circle key={i}
            cx={85 + Math.cos(i * Math.PI/4) * 80}
            cy={100 + Math.sin(i * Math.PI/4) * 90}
            r="4" fill={cfg.colors[0]} opacity={0.15 + (i%3)*0.1}
          />
        ))}
      </svg>

      {/* Name badge */}
      <div style={{
        position:'absolute', bottom:-18, left:'50%', transform:'translateX(-50%)',
        background:'white', borderRadius:20, padding:'5px 16px',
        boxShadow:`0 4px 16px ${cfg.colors[0]}22, 0 1px 4px rgba(0,0,0,.08)`,
        border:`2px solid ${cfg.colors[0]}22`,
        fontSize:12, fontWeight:800, color:cfg.colors[0],
        whiteSpace:'nowrap', fontFamily:'"Outfit",sans-serif',
      }}>DR</div>
    </div>
  );
}

function StarRating({ rating }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:3 }}>
      {[1,2,3,4,5].map(i => (
        <svg key={i} width="18" height="18" viewBox="0 0 24 24" fill={i <= Math.round(rating) ? '#f59e0b' : '#e5e7eb'}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ))}
      <span style={{ fontSize:15, fontWeight:800, color:'#b45309', marginLeft:5 }}>{rating}/5</span>
    </div>
  );
}

export default function DoctorProfile() {
  const router = useRouter();
  const [doctor, setDoctor] = useState(null);
  const [tab, setTab] = useState('about');
  const [loading, setLoading] = useState(true);
  const [apptStats, setApptStats] = useState({ total:0, completed:0, pending:0 });
  const [animIdx, setAnimIdx] = useState(0);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'doctor') { router.push('/auth'); return; }
    fetchProfile();
  }, []);

  useEffect(() => {
    const t = setInterval(() => setAnimIdx(i => i + 1), 3000);
    return () => clearInterval(t);
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/doctors/profile');
      setDoctor(data.doctor);
      const ar = await api.get('/appointments/doctor');
      const a = ar.data.appointments || [];
      setApptStats({ total:a.length, completed:a.filter(x=>x.status==='Completed').length, pending:a.filter(x=>x.status!=='Completed').length });
    } catch {} finally { setLoading(false); }
  };

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ width:48, height:48, borderRadius:'50%', border:'4px solid rgba(3,105,161,.15)', borderTopColor:'#0369a1', animation:'spin .8s linear infinite' }} />
    </div>
  );
  if (!doctor) return null;

  const cfg = AVATAR_MAP[doctor.avatar] || AVATAR_MAP.sarah;
  const accent = cfg.colors[0];
  const accentGlow = `${accent}44`;

  const TABS = [
    { key:'about', label:'About', icon:'👤' },
    { key:'qualifications', label:'Qualifications', icon:'🎓' },
    { key:'awards', label:'Awards', icon:'🏆' },
    { key:'stats', label:'Stats', icon:'📊' },
  ];

  return (
    <div data-role="doctor" style={{ minHeight:'100vh', position:'relative' }}>
      <Particles role="doctor" />
      <Navbar />

      <main style={{ position:'relative', zIndex:1, maxWidth:1200, margin:'0 auto', padding:'36px 24px' }}>

        {/* ── HERO CARD ── */}
        <div className="glass anim-fadeUp" style={{
          marginBottom:28, overflow:'hidden', position:'relative',
          background:`linear-gradient(135deg, ${cfg.bg} 0%, rgba(255,252,247,.97) 55%)`,
        }}>
          {/* Top accent bar */}
          <div style={{ height:4, background:`linear-gradient(90deg, ${cfg.colors[0]}, ${cfg.colors[1]}, ${cfg.colors[0]})`, backgroundSize:'200%', animation:'shimmer 3s linear infinite' }} />

          {/* Decorative bg circle */}
          <div style={{ position:'absolute', top:-80, right:-80, width:350, height:350, borderRadius:'50%', background:`radial-gradient(circle, ${accent}12, transparent 70%)` }} />

          <div style={{ display:'flex', alignItems:'center', gap:52, padding:'44px 52px', flexWrap:'wrap' }}>
            <Doctor3DAvatar avatar={doctor.avatar} name={doctor.name} />

            <div style={{ flex:1, minWidth:280 }}>
              {/* Status badge */}
              <div style={{
                display:'inline-flex', alignItems:'center', gap:7, padding:'6px 14px', borderRadius:999,
                background:`${accent}12`, border:`1px solid ${accent}28`, marginBottom:18,
                fontSize:12, fontWeight:800, color:accent, letterSpacing:'.08em',
              }}>
                <span style={{ width:8, height:8, borderRadius:'50%', background:accent, boxShadow:`0 0 8px ${accent}` }} />
                ACTIVE · ON DUTY
              </div>

              <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:44, fontWeight:700, color:'#18120a', lineHeight:1.05, marginBottom:6 }}>{doctor.name}</h1>
              <p style={{ color:accent, fontWeight:700, fontSize:16, marginBottom:4, fontFamily:'"Outfit",sans-serif' }}>MD, FACC</p>
              <p style={{ color:'#5a4228', fontSize:15, marginBottom:14 }}>{doctor.specialization} · {doctor.department} Department</p>

              <StarRating rating={doctor.rating} />

              {/* Stat chips */}
              <div style={{ display:'flex', flexWrap:'wrap', gap:10, marginTop:22 }}>
                {[
                  { icon:'👥', v:apptStats.total, l:'Patients' },
                  { icon:'⏱️', v:`${doctor.yearsOfExperience} yrs`, l:'Experience' },
                  { icon:'🌐', v:doctor.languages?.join(', '), l:'Languages' },
                ].map((s, i) => (
                  <div key={i} style={{
                    display:'flex', alignItems:'center', gap:10, padding:'11px 16px',
                    background:'rgba(255,255,255,.8)', border:'1px solid rgba(180,140,90,.14)',
                    borderRadius:14, transition:'all .2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor=accent; e.currentTarget.style.transform='translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(180,140,90,.14)'; e.currentTarget.style.transform='translateY(0)'; }}>
                    <span style={{ fontSize:20 }}>{s.icon}</span>
                    <div>
                      <div style={{ fontWeight:800, color:'#18120a', fontSize:14, fontFamily:'"Outfit",sans-serif' }}>{s.v}</div>
                      <div style={{ fontSize:10, color:'#937860', textTransform:'uppercase', letterSpacing:'.08em' }}>{s.l}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── TAB PANEL ── */}
        <div className="glass anim-popIn" style={{ animationDelay:'.12s' }}>
          {/* Tab bar */}
          <div style={{ display:'flex', borderBottom:'1px solid rgba(180,140,90,.1)', padding:'0 8px' }}>
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)} style={{
                padding:'18px 22px', border:'none', background:'none', cursor:'pointer',
                fontSize:14, fontWeight:700, display:'flex', alignItems:'center', gap:7,
                color: tab === t.key ? accent : '#937860',
                borderBottom:`3px solid ${tab === t.key ? accent : 'transparent'}`,
                marginBottom:-1, transition:'all .2s',
              }}>
                <span style={{ fontSize:16 }}>{t.icon}</span>{t.label}
              </button>
            ))}
          </div>

          <div style={{ padding:40 }}>
            {/* ABOUT */}
            {tab === 'about' && (
              <div className="anim-fadeIn">
                <p style={{ color:'#5a4228', lineHeight:1.9, fontSize:15, marginBottom:36, maxWidth:700 }}>{doctor.about}</p>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))', gap:16 }}>
                  {[
                    { icon:'🎓', l:'Education', v:doctor.education },
                    { icon:'🏥', l:'Department', v:doctor.department },
                    { icon:'🔬', l:'Specialty', v:doctor.specialization },
                    { icon:'⏱️', l:'Experience', v:`${doctor.yearsOfExperience} years` },
                    { icon:'🌐', l:'Languages', v:doctor.languages?.join(', ') },
                    { icon:'⭐', l:'Rating', v:`${doctor.rating}/5.0` },
                  ].map((it, i) => (
                    <div key={i} className="anim-popIn" style={{
                      animationDelay:`${i*.07}s`, padding:20,
                      background:`${cfg.bg}cc`, border:`1px solid ${accent}18`,
                      borderRadius:16, transition:'all .25s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow=`0 8px 24px ${accent}18`; }}
                    onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='none'; }}>
                      <div style={{ fontSize:26, marginBottom:10 }}>{it.icon}</div>
                      <div style={{ fontSize:10, fontWeight:800, textTransform:'uppercase', letterSpacing:'.1em', color:'#937860', marginBottom:5 }}>{it.l}</div>
                      <div style={{ fontWeight:700, color:'#18120a', fontSize:14 }}>{it.v}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* QUALIFICATIONS */}
            {tab === 'qualifications' && (
              <div className="anim-fadeIn" style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {doctor.qualifications?.map((q, i) => (
                  <div key={i} className="anim-slideRight" style={{ animationDelay:`${i*.08}s`,
                    display:'flex', alignItems:'center', gap:16, padding:'16px 22px',
                    background:`${cfg.bg}bb`, border:`1px solid ${accent}18`,
                    borderRadius:16, transition:'all .2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform='translateX(6px)'; e.currentTarget.style.borderColor=accent; }}
                  onMouseLeave={e => { e.currentTarget.style.transform='translateX(0)'; e.currentTarget.style.borderColor=`${accent}18`; }}>
                    <div style={{
                      width:44, height:44, borderRadius:12, flexShrink:0,
                      background:`linear-gradient(135deg, ${accent}, ${cfg.colors[1]})`,
                      display:'flex', alignItems:'center', justifyContent:'center', fontSize:20,
                      boxShadow:`0 4px 12px ${accentGlow}`,
                    }}>🎓</div>
                    <span style={{ fontWeight:600, color:'#18120a', fontSize:15 }}>{q}</span>
                  </div>
                ))}
              </div>
            )}

            {/* AWARDS */}
            {tab === 'awards' && (
              <div className="anim-fadeIn" style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {doctor.awards?.map((a, i) => (
                  <div key={i} className="anim-slideRight" style={{ animationDelay:`${i*.08}s`,
                    display:'flex', alignItems:'center', gap:16, padding:'16px 22px',
                    background:'rgba(251,191,36,.06)', border:'1px solid rgba(251,191,36,.2)',
                    borderRadius:16, transition:'all .2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform='translateX(6px)'; e.currentTarget.style.borderColor='rgba(251,191,36,.5)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform='translateX(0)'; e.currentTarget.style.borderColor='rgba(251,191,36,.2)'; }}>
                    <div style={{ width:44, height:44, borderRadius:12, flexShrink:0, background:'linear-gradient(135deg,#d97706,#fbbf24)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, boxShadow:'0 4px 12px rgba(217,119,6,.35)' }}>🏆</div>
                    <span style={{ fontWeight:600, color:'#18120a', fontSize:15 }}>{a}</span>
                  </div>
                ))}
              </div>
            )}

            {/* STATS */}
            {tab === 'stats' && (
              <div className="anim-fadeIn">
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:18 }}>
                  {[
                    { l:'Total Patients', v:doctor.stats?.totalPatients?.toLocaleString(), icon:'👥', c:accent },
                    { l:'Surgeries', v:doctor.stats?.surgeries?.toLocaleString(), icon:'🔪', c:'#dc2626' },
                    { l:'Success Rate', v:`${doctor.stats?.successRate}%`, icon:'✅', c:'#059669' },
                    { l:'Publications', v:doctor.stats?.publications, icon:'📚', c:'#0369a1' },
                    { l:'My Appointments', v:apptStats.total, icon:'📅', c:'#b45309' },
                    { l:'Completed', v:apptStats.completed, icon:'✔️', c:'#059669' },
                  ].map((s, i) => (
                    <div key={i} className="stat-card anim-popIn" style={{ animationDelay:`${i*.07}s` }}>
                      <div style={{ fontSize:28, marginBottom:10 }}>{s.icon}</div>
                      <div className="stat-val" style={{ color:s.c, fontSize:40 }}>{s.v}</div>
                      <div style={{ fontSize:13, color:'#937860', marginTop:4, fontWeight:500 }}>{s.l}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
