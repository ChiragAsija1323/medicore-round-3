'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import api, { setAuth } from '@/lib/api';

const IntroSplash = dynamic(() => import('@/components/shared/IntroSplash'), { ssr: false });
const Particles = dynamic(() => import('@/components/shared/Particles'), { ssr: false });

const ROLES = [
  { key: 'patient', label: 'Patient',  emoji: '🩺', h: 165, hint: 'New here? Register your account' },
  { key: 'doctor',  label: 'Doctor',   emoji: '👨‍⚕️', h: 210, hint: 'Pre-assigned credentials required' },
  { key: 'admin',   label: 'Admin',    emoji: '🏥', h: 32,  hint: 'Administrator access only' },
];

const ECG_PATH = "M0,40 L30,40 L40,10 L50,70 L60,10 L70,40 L100,40 L110,40 L120,20 L130,60 L140,20 L150,40 L200,40";

export default function AuthPage() {
  const router = useRouter();
  const [showIntro, setShowIntro] = useState(true);
  const [role, setRole] = useState('patient');
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [focused, setFocused] = useState('');

  const cfg = ROLES.find(r => r.key === role);
  const accent = `hsl(${cfg.h}, 78%, 40%)`;
  const accentM = `hsl(${cfg.h}, 65%, 55%)`;
  const accentGlow = `hsla(${cfg.h}, 70%, 50%, 0.35)`;
  const accentBg = `hsla(${cfg.h}, 60%, 50%, 0.07)`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const payload = mode === 'login'
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password };
      const { data } = await api.post(`/auth/${mode}`, payload);
      if (!data.success) throw new Error(data.message);
      setAuth(data.token, data.user);
      const routes = { patient: '/patient/dashboard', doctor: '/doctor/profile', admin: '/admin/dashboard' };
      router.push(routes[data.user.role] || '/');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Something went wrong');
    } finally { setLoading(false); }
  };

  if (showIntro) {
    return <IntroSplash role={role} onDone={() => setShowIntro(false)} />;
  }

  return (
    <div data-role={role} style={{ minHeight: '100vh', display: 'flex', position: 'relative', overflow: 'hidden' }}>
      <Particles role={role} />

      {/* Left panel — decorative */}
      <div style={{
        flex: '0 0 42%', position: 'relative', overflow: 'hidden',
        background: `linear-gradient(160deg, ${accent} 0%, ${accentM} 60%, hsl(${cfg.h}, 55%, 65%) 100%)`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '60px 40px',
      }}>
        {/* Decorative shapes */}
        <div style={{ position:'absolute', top:-80, right:-80, width:300, height:300, borderRadius:'50%', background:'rgba(255,255,255,.08)', animation:'blobMorph 10s ease-in-out infinite' }} />
        <div style={{ position:'absolute', bottom:-60, left:-60, width:250, height:250, borderRadius:'50%', background:'rgba(255,255,255,.06)', animation:'blobMorph 14s ease-in-out infinite reverse' }} />
        <div style={{ position:'absolute', top:'40%', right:-40, width:180, height:180, borderRadius:'50%', background:'rgba(255,255,255,.05)' }} />

        {/* ECG animation */}
        <svg width="200" height="80" style={{ position:'absolute', bottom:80, left:'50%', transform:'translateX(-50%)', opacity:.3 }}>
          <path d={ECG_PATH} fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="2"
            strokeDasharray="1000" strokeDashoffset="1000"
            style={{ animation:'ecgPulse 3s ease-out infinite' }} />
        </svg>

        {/* Content */}
        <div style={{ position:'relative', zIndex:1, textAlign:'center', color:'#fff' }}>
          {/* Big emoji avatar */}
          <div style={{
            width:110, height:110, borderRadius:32, margin:'0 auto 28px',
            background:'rgba(255,255,255,.18)', backdropFilter:'blur(10px)',
            border:'2px solid rgba(255,255,255,.3)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:54, animation:'floatBob 4s ease-in-out infinite',
            boxShadow:'0 20px 60px rgba(0,0,0,.15)',
          }}>{cfg.emoji}</div>

          <h1 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:44, fontWeight:700, lineHeight:1.05, marginBottom:10 }}>
            MediCore<br/><em>Intelligence</em>
          </h1>
          <p style={{ fontSize:15, opacity:.8, lineHeight:1.6, maxWidth:280, margin:'0 auto 40px', fontWeight:300 }}>
            {cfg.hint}
          </p>

          {/* Feature bullets */}
          {[
            '🔒 Secure JWT authentication',
            '⚡ Real-time status updates',
            '📊 Full workflow management',
          ].map((f, i) => (
            <div key={i} style={{
              display:'flex', alignItems:'center', gap:10,
              padding:'10px 16px', borderRadius:12, marginBottom:8,
              background:'rgba(255,255,255,.12)', backdropFilter:'blur(8px)',
              border:'1px solid rgba(255,255,255,.2)',
              animation:`fadeUp .5s ease-out ${i * .1 + .3}s both`,
              fontSize:14,
            }}>{f}</div>
          ))}
        </div>

        {/* Bottom wave */}
        <svg style={{ position:'absolute', bottom:0, left:0, right:0 }} viewBox="0 0 400 60" preserveAspectRatio="none">
          <path d="M0,30 Q100,0 200,30 T400,30 L400,60 L0,60 Z" fill="rgba(255,255,255,.06)" />
        </svg>
      </div>

      {/* Right panel — form */}
      <div style={{
        flex: 1, display:'flex', alignItems:'center', justifyContent:'center',
        padding:'40px 48px', position:'relative', zIndex:1,
      }}>
        <div style={{ width:'100%', maxWidth:420 }}>
          {/* Role switcher */}
          <div style={{ marginBottom:32 }}>
            <p style={{ fontFamily:'"Outfit",sans-serif', fontSize:12, fontWeight:700, color:'#937860', textTransform:'uppercase', letterSpacing:'.1em', marginBottom:12 }}>Select your role</p>
            <div style={{ display:'flex', gap:6, background:'rgba(180,140,90,.08)', borderRadius:16, padding:4 }}>
              {ROLES.map(r => (
                <button key={r.key} onClick={() => setRole(r.key)} style={{
                  flex:1, padding:'10px 6px', borderRadius:12, border:'none', cursor:'pointer',
                  fontFamily:'"Outfit",sans-serif', fontSize:13, fontWeight:600,
                  background: role === r.key ? `hsl(${r.h}, 78%, 40%)` : 'transparent',
                  color: role === r.key ? '#fff' : '#937860',
                  boxShadow: role === r.key ? `0 4px 14px hsla(${r.h}, 70%, 50%, 0.35)` : 'none',
                  transition:'all .25s ease',
                }}>
                  <span style={{ fontSize:18, display:'block', marginBottom:2 }}>{r.emoji}</span>
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mode tabs (patient only) */}
          {role === 'patient' && (
            <div style={{ display:'flex', gap:0, marginBottom:28, borderBottom:'2px solid rgba(180,140,90,.12)' }}>
              {['login','register'].map(m => (
                <button key={m} onClick={() => setMode(m)} style={{
                  flex:1, padding:'11px 0', background:'none', border:'none', cursor:'pointer',
                  fontFamily:'"Outfit",sans-serif', fontSize:14, fontWeight:700,
                  textTransform:'capitalize', letterSpacing:'.03em',
                  color: mode === m ? accent : '#937860',
                  borderBottom: `3px solid ${mode === m ? accent : 'transparent'}`,
                  marginBottom:-2, transition:'all .22s',
                }}>{m}</button>
              ))}
            </div>
          )}

          {role !== 'patient' && (
            <div style={{
              padding:'12px 16px', borderRadius:12, marginBottom:24,
              background:accentBg, border:`1px solid hsla(${cfg.h}, 60%, 50%, 0.2)`,
            }}>
              <p style={{ fontSize:13, color:accent, fontWeight:500 }}>
                {role === 'doctor' ? '👨‍⚕️ Use your assigned doctor credentials.' : '🏥 Admin access is restricted.'}
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{
              padding:'12px 16px', borderRadius:12, marginBottom:20,
              background:'rgba(220,38,38,.08)', border:'1.5px solid rgba(220,38,38,.2)',
              animation:'fadeUp .3s ease-out',
            }}>
              <p style={{ color:'#dc2626', fontSize:13, fontWeight:600 }}>⚠️ {error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:18 }}>
            {mode === 'register' && role === 'patient' && (
              <div className="anim-fadeUp">
                <label className="inp-label">Full Name</label>
                <input className="inp" placeholder="Dr. John Smith" value={form.name}
                  onChange={e => setForm(f => ({...f, name:e.target.value}))}
                  onFocus={() => setFocused('name')} onBlur={() => setFocused('')}
                  style={focused === 'name' ? { borderColor: accent, boxShadow:`0 0 0 4px ${accentBg}` } : {}}
                  required />
              </div>
            )}

            <div>
              <label className="inp-label">Email Address</label>
              <input className="inp" type="email" placeholder="you@medicore.com" value={form.email}
                onChange={e => setForm(f => ({...f, email:e.target.value}))}
                onFocus={() => setFocused('email')} onBlur={() => setFocused('')}
                style={focused === 'email' ? { borderColor: accent, boxShadow:`0 0 0 4px ${accentBg}` } : {}}
                required />
            </div>

            <div>
              <label className="inp-label">Password</label>
              <div style={{ position:'relative' }}>
                <input className="inp" type={showPwd ? 'text' : 'password'} placeholder="••••••••••" value={form.password}
                  onChange={e => setForm(f => ({...f, password:e.target.value}))}
                  onFocus={() => setFocused('pwd')} onBlur={() => setFocused('')}
                  style={{ paddingRight:48, ...(focused === 'pwd' ? { borderColor:accent, boxShadow:`0 0 0 4px ${accentBg}` } : {}) }}
                  required />
                <button type="button" onClick={() => setShowPwd(v => !v)} style={{
                  position:'absolute', right:14, top:'50%', transform:'translateY(-50%)',
                  background:'none', border:'none', cursor:'pointer', fontSize:18, opacity:.5,
                  transition:'opacity .2s',
                }} onMouseEnter={e => e.target.style.opacity=1} onMouseLeave={e => e.target.style.opacity=.5}>
                  {showPwd ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading} style={{
              width:'100%', padding:'15px', borderRadius:14, border:'none', cursor:'pointer',
              background: loading ? 'rgba(180,140,90,.3)' : `linear-gradient(135deg, ${accent}, ${accentM})`,
              color:'#fff', fontFamily:'"Outfit",sans-serif', fontWeight:700, fontSize:16,
              boxShadow: loading ? 'none' : `0 6px 22px ${accentGlow}`,
              transition:'all .28s ease', marginTop:4,
              display:'flex', alignItems:'center', justifyContent:'center', gap:10,
            }}
            onMouseEnter={e => { if(!loading) e.currentTarget.style.transform='translateY(-2px)'; }}
            onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}>
              {loading ? (
                <><span style={{ width:20, height:20, border:'3px solid rgba(255,255,255,.3)', borderTopColor:'#fff', borderRadius:'50%', display:'inline-block', animation:'spin .7s linear infinite' }} /> Processing…</>
              ) : (
                <>{mode === 'login' ? '→ Sign In' : '✦ Create Account'}</>
              )}
            </button>
          </form>

          {/* Demo credentials */}
          <div style={{
            marginTop:28, padding:'16px 18px', borderRadius:14,
            background:`hsla(${cfg.h}, 55%, 50%, 0.06)`,
            border:`1px solid hsla(${cfg.h}, 55%, 50%, 0.14)`,
          }}>
            <p style={{ fontSize:12, fontWeight:800, color:accent, marginBottom:8, letterSpacing:'.06em', textTransform:'uppercase' }}>🔑 Demo Credentials</p>
            <p style={{ fontSize:13, color:'#5a4228', lineHeight:1.9, fontFamily:'"JetBrains Mono",monospace' }}>
              <span style={{ color:accent, fontWeight:600 }}>Admin</span> admin@medicore.com / admin123<br/>
              <span style={{ color:accent, fontWeight:600 }}>Doctor</span> sarah.chen@medicore.com / doctor123<br/>
              <span style={{ color:'#937860' }}>Patient → register new account</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
