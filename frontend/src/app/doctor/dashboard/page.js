'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Navbar from '@/components/shared/Navbar';
import api, { getUser } from '@/lib/api';

const Particles = dynamic(() => import('@/components/shared/Particles'), { ssr: false });

const STATUS_FLOW = { 'Assigned':'In Process', 'In Process':'Completed' };
const STATUS_COLORS = { 'Assigned':'#0369a1', 'In Process':'#d97706', 'Completed':'#059669' };
const STATUS_BG    = { 'Assigned':'rgba(3,105,161,.1)', 'In Process':'rgba(217,119,6,.1)', 'Completed':'rgba(5,150,105,.1)' };
const TYPE_COLORS  = { 'Checkup':'#0369a1','Critical':'#dc2626','Consult':'#7c3aed','Post-Op':'#d97706','Results':'#059669','New Patient':'#b45309' };

function MiniCalendar({ appointments }) {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = new Date(year, month).toLocaleString('default', { month: 'long' });

  const apptDates = new Set(appointments.map(a => a.date?.slice(0,10)));

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const dateStr = (d) => `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  const isToday = (d) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
        <button onClick={() => { if(month===0){setMonth(11);setYear(y=>y-1)}else setMonth(m=>m-1); }}
          style={{ background:'none', border:'none', cursor:'pointer', fontSize:18, color:'#937860', padding:'4px 8px', borderRadius:8, transition:'all .15s' }}
          onMouseEnter={e=>e.target.style.background='rgba(180,140,90,.1)'} onMouseLeave={e=>e.target.style.background='none'}>‹</button>
        <span style={{ fontFamily:'"Cormorant Garamond",serif', fontWeight:700, fontSize:17, color:'#18120a' }}>{monthName} {year}</span>
        <button onClick={() => { if(month===11){setMonth(0);setYear(y=>y+1)}else setMonth(m=>m+1); }}
          style={{ background:'none', border:'none', cursor:'pointer', fontSize:18, color:'#937860', padding:'4px 8px', borderRadius:8, transition:'all .15s' }}
          onMouseEnter={e=>e.target.style.background='rgba(180,140,90,.1)'} onMouseLeave={e=>e.target.style.background='none'}>›</button>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:3, marginBottom:6 }}>
        {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
          <div key={d} style={{ textAlign:'center', fontSize:10, fontWeight:800, color:'#937860', letterSpacing:'.08em', padding:'4px 0' }}>{d}</div>
        ))}
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:3 }}>
        {cells.map((d, i) => (
          <div key={i} className={`cal-day ${d && isToday(d) ? 'today' : ''} ${d && apptDates.has(dateStr(d)) ? 'has-appt' : ''}`}
            style={{ fontSize:12, fontWeight: d && isToday(d) ? 700 : 400, color: d ? (isToday(d) ? '#fff' : '#18120a') : 'transparent' }}>
            {d || ''}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DoctorDashboard() {
  const router = useRouter();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [filter, setFilter] = useState('all');
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [tab, setTab] = useState('schedule'); // schedule | patients | calendar
  const [liveTime, setLiveTime] = useState('');
  const [note, setNote] = useState('');
  const [notes, setNotes] = useState([]);
  const [noteInput, setNoteInput] = useState('');
  const [showNotePanel, setShowNotePanel] = useState(false);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'doctor') { router.push('/auth'); return; }
    fetchData();
  }, []);

  // Live clock
  useEffect(() => {
    const tick = () => {
      const n = new Date();
      setLiveTime(n.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:true }));
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  const addNote = () => {
    if (!noteInput.trim()) return;
    setNotes(prev => [{ id: Date.now(), text: noteInput.trim(), time: new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:true}) }, ...prev]);
    setNoteInput('');
  };

  const fetchData = async () => {
    try {
      const [ar, dr] = await Promise.all([api.get('/appointments/doctor'), api.get('/doctors/profile')]);
      setAppointments(ar.data.appointments || []);
      setDoctor(dr.data.doctor);
    } catch {} finally { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      const { data } = await api.patch(`/appointments/${id}/status`, { status });
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status: data.appointment.status } : a));
      if (selectedAppt?._id === id) setSelectedAppt(s => ({...s, status: data.appointment.status}));
    } catch {} finally { setUpdating(null); }
  };

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  const todayAppts = appointments.filter(a => {
    if (!a.date) return false;
    const d = new Date(a.date + 'T00:00:00');
    const ds = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    return ds === todayStr;
  }).sort((a,b) => a.time?.localeCompare(b.time));
  const currentSlot = todayAppts.find(a => a.status === 'In Process') || todayAppts.find(a => a.status === 'Assigned');
  const nextThree = todayAppts.slice(0, 3);

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter);
  const stats = {
    total: todayAppts.length,
    confirmed: todayAppts.filter(a=>a.status !== 'Completed').length,
    pending: todayAppts.filter(a=>a.status==='Assigned').length,
    myPatients: appointments.length,
  };

  const getTypeColor = (problem='') => {
    if (problem.toLowerCase().includes('critical') || problem.toLowerCase().includes('emergency')) return TYPE_COLORS.Critical;
    if (problem.toLowerCase().includes('follow')) return TYPE_COLORS.Checkup;
    if (problem.toLowerCase().includes('new')) return TYPE_COLORS['New Patient'];
    return TYPE_COLORS.Consult;
  };

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ width:48, height:48, borderRadius:'50%', border:'4px solid rgba(3,105,161,.15)', borderTopColor:'#0369a1', animation:'spin .8s linear infinite' }} />
    </div>
  );

  return (
    <div data-role="doctor" style={{ minHeight:'100vh', position:'relative' }}>
      <Particles role="doctor" />
      <Navbar />

      <main style={{ position:'relative', zIndex:1, maxWidth:1300, margin:'0 auto', padding:'32px 24px' }}>

        {/* ── DOCTOR HEADER BANNER ── */}
        <div className="glass-dark anim-fadeUp" style={{ marginBottom:28, padding:'26px 36px', position:'relative', overflow:'hidden' }}>
          <div style={{ position:'absolute', top:-40, right:-40, width:200, height:200, borderRadius:'50%', background:'radial-gradient(circle,rgba(3,105,161,.25),transparent 70%)' }} />
          <div style={{ position:'absolute', bottom:-30, left:'40%', width:150, height:150, borderRadius:'50%', background:'radial-gradient(circle,rgba(56,189,248,.15),transparent 70%)' }} />

          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:20, position:'relative', zIndex:1 }}>
            <div style={{ display:'flex', alignItems:'center', gap:18 }}>
              <div style={{
                width:54, height:54, borderRadius:16,
                background:'linear-gradient(135deg,#0369a1,#38bdf8)',
                display:'flex', alignItems:'center', justifyContent:'center',
                color:'#fff', fontWeight:900, fontSize:20, fontFamily:'"Outfit",sans-serif',
                boxShadow:'0 6px 20px rgba(3,105,161,.45)',
              }}>
                {doctor?.name?.split(' ').map(w=>w[0]).join('').slice(0,2) || 'DR'}
              </div>
              <div>
                <h2 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:26, fontWeight:700, color:'#fff', lineHeight:1 }}>{doctor?.name}</h2>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginTop:5 }}>
                  <span style={{ fontSize:13, color:'rgba(255,255,255,.55)' }}>{doctor?.department} Department</span>
                  <span style={{ padding:'2px 10px', borderRadius:999, background:'rgba(5,150,105,.3)', color:'#6ee7b7', fontSize:11, fontWeight:800 }}>● Active</span>
                </div>
                <p style={{ fontSize:12, color:'rgba(255,255,255,.4)', marginTop:3, fontFamily:'"JetBrains Mono",monospace' }}>
                  {new Date().toLocaleDateString('en-US',{weekday:'long', year:'numeric', month:'long', day:'numeric'})}
                  {liveTime && <span style={{ marginLeft:12, color:'rgba(56,189,248,.7)', fontWeight:600 }}>⏱ {liveTime}</span>}
                </p>
              </div>
            </div>

            <div style={{ display:'flex', gap:32 }}>
              {[
                { l:"Today's Appts", v:stats.total, c:'#38bdf8' },
                { l:'Confirmed', v:stats.confirmed, c:'#6ee7b7' },
                { l:'Pending', v:stats.pending, c:'#fcd34d' },
                { l:'My Patients', v:stats.myPatients, c:'#c4b5fd' },
              ].map((s,i) => (
                <div key={i} style={{ textAlign:'center' }}>
                  <div style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:32, fontWeight:700, color:s.c, lineHeight:1 }}>{s.v}</div>
                  <div style={{ fontSize:10, color:'rgba(255,255,255,.4)', textTransform:'uppercase', letterSpacing:'.08em', marginTop:2 }}>{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Overbooking alert */}
        {todayAppts.length > 8 && (
          <div className="anim-fadeUp" style={{ marginBottom:20, padding:'14px 20px', background:'rgba(220,38,38,.08)', border:'1.5px solid rgba(220,38,38,.2)', borderRadius:14, display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ fontSize:20 }}>⚠️</span>
            <div>
              <p style={{ color:'#dc2626', fontWeight:700, fontSize:14 }}>You have {todayAppts.length - 8} overbooked slots today</p>
              <p style={{ color:'#dc2626', fontSize:12, opacity:.7 }}>Admin has been notified. Please review and reschedule conflicting appointments.</p>
            </div>
            <span style={{ marginLeft:'auto', padding:'4px 12px', borderRadius:8, background:'rgba(220,38,38,.15)', color:'#dc2626', fontSize:11, fontWeight:800 }}>ACTION NEEDED</span>
          </div>
        )}

        {/* ── TAB SWITCHER ── */}
        <div style={{ display:'flex', gap:4, marginBottom:24, background:'rgba(180,140,90,.08)', borderRadius:14, padding:4, width:'fit-content' }}>
          {[{k:'schedule',l:'📅 Today\'s Schedule'},{k:'patients',l:'👥 My Patients'},{k:'calendar',l:'🗓️ Calendar'}].map(t => (
            <button key={t.k} onClick={() => setTab(t.k)} style={{
              padding:'10px 18px', borderRadius:10, border:'none', cursor:'pointer',
              fontFamily:'"Outfit",sans-serif', fontSize:13, fontWeight:700,
              background: tab === t.k ? '#0369a1' : 'transparent',
              color: tab === t.k ? '#fff' : '#937860',
              boxShadow: tab === t.k ? '0 4px 14px rgba(3,105,161,.3)' : 'none',
              transition:'all .22s',
            }}>{t.l}</button>
          ))}
        </div>

        {/* ── SCHEDULE TAB ── */}
        {tab === 'schedule' && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:20, alignItems:'start' }}>

            {/* Timeline */}
            <div className="glass anim-popIn">
              <div style={{ padding:'20px 28px', borderBottom:'1px solid rgba(180,140,90,.09)' }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: todayAppts.length > 0 ? 12 : 0 }}>
                  <div>
                    <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:22, fontWeight:700, color:'#18120a' }}>Today's Timeline</h3>
                    <p style={{ fontSize:12, color:'#937860', marginTop:2 }}>Click a slot for details</p>
                  </div>
                  {todayAppts.length > 0 && (
                    <div style={{ textAlign:'right' }}>
                      <div style={{ fontSize:12, color:'#937860', marginBottom:4 }}>
                        {todayAppts.filter(a=>a.status==='Completed').length}/{todayAppts.length} completed
                      </div>
                      <div style={{ width:120, height:6, background:'rgba(180,140,90,.15)', borderRadius:3, overflow:'hidden' }}>
                        <div style={{ height:'100%', borderRadius:3, background:'linear-gradient(90deg,#0369a1,#059669)', transition:'width .6s ease',
                          width:`${(todayAppts.filter(a=>a.status==='Completed').length/todayAppts.length)*100}%` }} />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="timeline-track" style={{ padding:'20px 28px 28px' }}>
                {todayAppts.length === 0 ? (
                  <div style={{ textAlign:'center', padding:'40px 0' }}>
                    <div style={{ fontSize:48, marginBottom:12 }}>📅</div>
                    <p style={{ color:'#18120a', fontWeight:600, marginBottom:6 }}>No appointments for today</p>
                    <p style={{ color:'#937860', fontSize:13 }}>{todayStr} · Check "My Patients" for all assigned appointments</p>
                    {appointments.length > 0 && (
                      <button onClick={() => setTab('patients')} style={{ marginTop:16, padding:'8px 20px', borderRadius:10, border:'1.5px solid rgba(3,105,161,.3)', background:'rgba(3,105,161,.07)', color:'#0369a1', fontWeight:700, fontSize:13, cursor:'pointer' }}>
                        View All Patients →
                      </button>
                    )}
                  </div>
                ) : todayAppts.map((a, i) => {
                  const isCurrent = currentSlot?._id === a._id;
                  return (
                    <div key={a._id} className="timeline-item" style={{ animationDelay:`${i*.07}s`, cursor:'pointer' }}
                      onClick={() => setSelectedAppt(selectedAppt?._id === a._id ? null : a)}>
                      <div className={`timeline-dot ${isCurrent ? 'current' : ''}`}
                        style={{ background: STATUS_COLORS[a.status] || '#0369a1' }} />

                      <div style={{
                        padding:'14px 18px', borderRadius:14,
                        background: selectedAppt?._id === a._id ? 'rgba(3,105,161,.06)' : isCurrent ? 'rgba(3,105,161,.04)' : 'rgba(255,252,247,.6)',
                        border:`1.5px solid ${selectedAppt?._id===a._id ? '#0369a1' : isCurrent ? 'rgba(3,105,161,.3)' : 'rgba(180,140,90,.1)'}`,
                        transition:'all .22s',
                      }}>
                        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:5 }}>
                          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                            <span style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:11, color:'#937860' }}>{a.time}</span>
                            <span style={{ fontSize:11, color:'#937860' }}>· {a.department || 'A201'} · Age {a.age}</span>
                          </div>
                          <span style={{
                            padding:'3px 10px', borderRadius:999, fontSize:11, fontWeight:800,
                            background: STATUS_BG[a.status], color: STATUS_COLORS[a.status],
                          }}>{a.status}</span>
                        </div>
                        <div style={{ fontWeight:700, fontSize:15, color:'#18120a', marginBottom:3 }}>{a.name}</div>
                        <div style={{ fontSize:13, color:'#5a4228', fontStyle:'italic' }}>{a.problem}</div>
                        {isCurrent && (
                          <div style={{ marginTop:8, padding:'5px 12px', borderRadius:8, background:'rgba(3,105,161,.12)', color:'#0369a1', fontSize:11, fontWeight:800, width:'fit-content' }}>● CURRENT SLOT</div>
                        )}

                        {/* Expanded detail */}
                        {selectedAppt?._id === a._id && (
                          <div className="anim-fadeUp" style={{ marginTop:14, paddingTop:14, borderTop:'1px solid rgba(3,105,161,.12)' }}>
                            <div style={{ display:'flex', gap:8 }}>
                              {STATUS_FLOW[a.status] && (
                                <button onClick={e => { e.stopPropagation(); updateStatus(a._id, STATUS_FLOW[a.status]); }} disabled={updating===a._id}
                                  style={{
                                    padding:'7px 16px', borderRadius:10, border:'none', cursor:'pointer',
                                    background:`linear-gradient(135deg, ${STATUS_COLORS[a.status]}, ${STATUS_COLORS[a.status]}bb)`,
                                    color:'#fff', fontWeight:700, fontSize:13,
                                    boxShadow:`0 4px 12px ${STATUS_COLORS[a.status]}44`,
                                    transition:'all .2s',
                                  }}>
                                  {updating===a._id ? '⏳' : `→ ${STATUS_FLOW[a.status]}`}
                                </button>
                              )}
                              <div style={{ padding:'7px 12px', borderRadius:10, background:'rgba(180,140,90,.1)', fontSize:12, color:'#5a4228' }}>
                                🩸 {a.bloodGroup} · 📱 {a.mobile || 'N/A'}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right sidebar */}
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

              {/* Next Up Today */}
              <div className="glass anim-slideLeft">
                <div style={{ padding:'18px 22px', borderBottom:'1px solid rgba(180,140,90,.09)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:19, fontWeight:700, color:'#18120a' }}>Next Up Today</h3>
                  {todayAppts.length > 0 && <span style={{ fontSize:11, color:'#937860', fontWeight:600 }}>{todayAppts.filter(a=>a.status!=='Completed').length} remaining</span>}
                </div>
                <div style={{ padding:'14px 16px', display:'flex', flexDirection:'column', gap:8, maxHeight:220, overflowY:'auto' }}>
                  {todayAppts.length === 0 ? (
                    <p style={{ color:'#937860', fontSize:13, textAlign:'center', padding:'16px 0' }}>No upcoming appointments</p>
                  ) : todayAppts.map((a, i) => {
                    const isCritical = a.problem?.toLowerCase().includes('chest') || a.problem?.toLowerCase().includes('critical') || a.problem?.toLowerCase().includes('emergency');
                    return (
                    <div key={a._id} className={`next-card ${currentSlot?._id===a._id?'current-card':''}`}
                      style={{ animationDelay:`${i*.08}s`, opacity: a.status==='Completed' ? 0.5 : 1,
                        border: isCritical ? '1.5px solid rgba(220,38,38,.3)' : undefined,
                        background: isCritical ? 'rgba(220,38,38,.04)' : undefined }}
                      onClick={() => setSelectedAppt(a)}>
                      <div style={{
                        width:36, height:36, borderRadius:10, flexShrink:0,
                        background: isCritical ? 'linear-gradient(135deg,#dc2626,#f87171)' : `linear-gradient(135deg, ${STATUS_COLORS[a.status]||'#0369a1'}, ${STATUS_COLORS[a.status]||'#0369a1'}bb)`,
                        display:'flex', alignItems:'center', justifyContent:'center',
                        color:'#fff', fontWeight:800, fontSize:14,
                      }}>{a.name?.[0]}</div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontWeight:700, fontSize:14, color:'#18120a', display:'flex', alignItems:'center', gap:5 }}>
                          {a.name} {isCritical && <span style={{ fontSize:10, color:'#dc2626', fontWeight:800 }}>⚠ URGENT</span>}
                        </div>
                        <div style={{ fontSize:11, color:'#937860' }}>{a.time} · {a.problem?.slice(0,28)}{a.problem?.length>28?'…':''}</div>
                      </div>
                      <span style={{ padding:'3px 9px', borderRadius:999, fontSize:10, fontWeight:800, background:STATUS_BG[a.status], color:STATUS_COLORS[a.status], whiteSpace:'nowrap' }}>{a.status}</span>
                    </div>
                  );})}
                </div>
              </div>

              {/* Appointment Types breakdown */}
              <div className="glass anim-slideLeft" style={{ animationDelay:'.1s' }}>
                <div style={{ padding:'18px 22px', borderBottom:'1px solid rgba(180,140,90,.09)' }}>
                  <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:19, fontWeight:700, color:'#18120a' }}>Appointment Types</h3>
                </div>
                <div style={{ padding:'14px 22px 20px', display:'flex', flexDirection:'column', gap:10 }}>
                  {Object.entries(
                    todayAppts.reduce((acc, a) => {
                      const type = a.status === 'Completed' ? 'Completed' : a.status === 'In Process' ? 'In Process' : 'Assigned';
                      acc[type] = (acc[type]||0) + 1; return acc;
                    }, {})
                  ).map(([type, count], i) => (
                    <div key={type} style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <span style={{ flex:1, fontSize:13, fontWeight:600, color:'#18120a' }}>{type}</span>
                      <div style={{ flex:2, height:6, background:'rgba(180,140,90,.12)', borderRadius:3, overflow:'hidden' }}>
                        <div style={{
                          height:'100%', width:`${(count/Math.max(todayAppts.length,1))*100}%`,
                          background: STATUS_COLORS[type] || '#0369a1',
                          borderRadius:3, transition:'width 1s ease',
                        }} />
                      </div>
                      <span style={{ fontSize:13, fontWeight:800, color:STATUS_COLORS[type]||'#0369a1', minWidth:16, textAlign:'right' }}>{count}</span>
                    </div>
                  ))}
                  {todayAppts.length === 0 && <p style={{ color:'#937860', fontSize:13, textAlign:'center', padding:'8px 0' }}>No data yet</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── PATIENTS TAB ── */}
        {tab === 'patients' && (
          <div className="glass anim-popIn">
            <div style={{ padding:'16px 24px', borderBottom:'1px solid rgba(180,140,90,.09)', display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
              {[{k:'all',l:'All'},{k:'Assigned',l:'🔵 Assigned'},{k:'In Process',l:'🟡 In Process'},{k:'Completed',l:'✅ Completed'}].map(f => (
                <button key={f.k} onClick={()=>setFilter(f.k)} style={{
                  padding:'7px 14px', borderRadius:10, border:'1.5px solid', cursor:'pointer', fontSize:13, fontWeight:600, transition:'all .15s',
                  borderColor: filter===f.k ? '#0369a1' : 'rgba(180,140,90,.2)',
                  background: filter===f.k ? '#0369a1' : 'transparent',
                  color: filter===f.k ? '#fff' : '#5a4228',
                }}>{f.l}</button>
              ))}
            </div>
            {filtered.length === 0 ? (
              <div style={{ textAlign:'center', padding:60 }}>
                <div style={{ fontSize:48, marginBottom:12 }}>🩺</div>
                <p style={{ color:'#937860' }}>No patients found.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>ID</th><th>Patient</th><th>Problem</th><th>Date</th><th>Time</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {filtered.map((a,i) => (
                      <tr key={a._id} className="anim-fadeUp" style={{ animationDelay:`${i*.04}s` }}>
                        <td><span style={{ fontFamily:'"JetBrains Mono",monospace', fontSize:12, color:'#0369a1', fontWeight:600 }}>{a.appointmentId}</span></td>
                        <td>
                          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                            <div style={{ width:34, height:34, borderRadius:'50%', background:'linear-gradient(135deg,#0369a1,#38bdf8)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:800, fontSize:14, flexShrink:0 }}>{a.name?.[0]}</div>
                            <div><div style={{ fontWeight:700 }}>{a.name}</div><div style={{ fontSize:11, color:'#937860' }}>Age {a.age}</div></div>
                          </div>
                        </td>
                        <td style={{ maxWidth:200, fontSize:13, color:'#5a4228' }}>{a.problem?.slice(0,40)}{a.problem?.length>40?'…':''}</td>
                        <td style={{ fontSize:13 }}>{a.date}</td>
                        <td style={{ fontSize:13 }}>{a.time}</td>
                        <td>
                          <span style={{ padding:'4px 11px', borderRadius:999, fontSize:12, fontWeight:700, background:STATUS_BG[a.status], color:STATUS_COLORS[a.status] }}>
                            ● {a.status}
                          </span>
                        </td>
                        <td>
                          {STATUS_FLOW[a.status] ? (
                            <button onClick={()=>updateStatus(a._id,STATUS_FLOW[a.status])} disabled={updating===a._id}
                              style={{ padding:'6px 14px', borderRadius:9, border:'none', cursor:'pointer', fontSize:12, fontWeight:700,
                                background: STATUS_BG[STATUS_FLOW[a.status]], color:STATUS_COLORS[STATUS_FLOW[a.status]], transition:'all .15s' }}>
                              {updating===a._id ? '…' : `→ ${STATUS_FLOW[a.status]}`}
                            </button>
                          ) : <span style={{ color:'#059669', fontSize:13 }}>✅ Done</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── CALENDAR TAB ── */}
        {tab === 'calendar' && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:20, alignItems:'start' }} className="anim-popIn">
            <div className="glass" style={{ padding:32 }}>
              <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:22, fontWeight:700, color:'#18120a', marginBottom:20 }}>Appointment Calendar</h3>
              <MiniCalendar appointments={appointments} />
              <div style={{ marginTop:20, padding:'14px 18px', background:'rgba(3,105,161,.05)', borderRadius:12, border:'1px solid rgba(3,105,161,.12)' }}>
                <p style={{ fontSize:12, color:'#0369a1', fontWeight:600 }}>● Blue dot = appointment day &nbsp;&nbsp; 🟩 Green = today</p>
              </div>
            </div>
            <div className="glass" style={{ padding:24 }}>
              <h3 style={{ fontFamily:'"Cormorant Garamond",serif', fontSize:20, fontWeight:700, color:'#18120a', marginBottom:16 }}>All Appointments</h3>
              <div style={{ display:'flex', flexDirection:'column', gap:10, maxHeight:500, overflowY:'auto' }}>
                {appointments.length === 0 ? <p style={{ color:'#937860', fontSize:13 }}>No appointments yet.</p> :
                  appointments.slice().sort((a,b)=>a.date?.localeCompare(b.date)).map((a,i) => (
                    <div key={a._id} className="anim-fadeUp" style={{ animationDelay:`${i*.04}s`, padding:'12px 14px', borderRadius:12, border:'1px solid rgba(180,140,90,.1)', background:'rgba(255,252,247,.6)', display:'flex', alignItems:'center', gap:10 }}>
                      <div style={{ width:32, height:32, borderRadius:9, background:'linear-gradient(135deg,#0369a1,#38bdf8)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:800, fontSize:13, flexShrink:0 }}>{a.name?.[0]}</div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontWeight:700, fontSize:13 }}>{a.name}</div>
                        <div style={{ fontSize:11, color:'#937860' }}>{a.date} · {a.time}</div>
                      </div>
                      <span style={{ padding:'2px 8px', borderRadius:999, fontSize:10, fontWeight:800, background:STATUS_BG[a.status], color:STATUS_COLORS[a.status] }}>{a.status}</span>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
