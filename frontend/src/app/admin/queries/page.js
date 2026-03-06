'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/shared/Navbar';
import dynamic from 'next/dynamic';
const Particles = dynamic(() => import('@/components/shared/Particles'), { ssr: false });
import api, { getUser } from '@/lib/api';

const STATUS_BADGE = { 'Pending': 'badge-pending', 'In Review': 'badge-inreview', 'Resolved': 'badge-resolved' };
const STATUS_OPTIONS = ['Pending', 'In Review', 'Resolved'];

export default function AdminQueries() {
  const router = useRouter();
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'admin') { router.push('/auth'); return; }
    fetchQueries();
  }, []);

  const fetchQueries = async () => {
    try {
      const { data } = await api.get('/queries/all');
      setQueries(data.queries || []);
    } catch {} finally { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      await api.patch(`/queries/${id}/status`, { status });
      setQueries(prev => prev.map(q => q._id === id ? { ...q, status } : q));
    } catch {} finally { setUpdating(null); }
  };

  const filtered = queries.filter(q => {
    const matchFilter = filter === 'all' || q.status === filter;
    const matchSearch = !search || q.name?.toLowerCase().includes(search.toLowerCase()) || q.trackingId?.toLowerCase().includes(search.toLowerCase()) || q.category?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const statusCounts = { Pending: 0, 'In Review': 0, Resolved: 0 };
  queries.forEach(q => { if (statusCounts[q.status] !== undefined) statusCounts[q.status]++; });

  return (
    <div data-role="admin" style={{ minHeight: '100vh', position: 'relative' }}>
      <Particles role="admin" />
      <Navbar />
      <main style={{ position: 'relative', zIndex: 1, maxWidth: 1200, margin: '0 auto', padding: '40px 24px' }}>
        <div className="animate-fadeUp" style={{ marginBottom: 28 }}>
          <p style={{ color: '#8c7355', fontSize: 14 }}>🏥 Admin Portal</p>
          <h1 style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: 34, fontWeight: 700, color: '#1a1008' }}>Patient Queries</h1>
        </div>

        {/* Status summary */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 28 }}>
          {[
            { key: 'Pending', color: '#8c7355', bg: 'rgba(140,115,85,.1)' },
            { key: 'In Review', color: '#7c3aed', bg: 'rgba(124,58,237,.1)' },
            { key: 'Resolved', color: '#0d7c6e', bg: 'rgba(13,124,110,.1)' },
          ].map(s => (
            <div key={s.key} className="animate-cardPop" style={{ padding: '14px 20px', borderRadius: 14, background: s.bg, border: `1px solid ${s.color}22`, cursor: 'pointer', transition: 'transform .15s' }}
              onClick={() => setFilter(filter === s.key ? 'all' : s.key)}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ fontSize: 24, fontWeight: 800, color: s.color, fontFamily: '"Cormorant Garamond",serif' }}>{statusCounts[s.key]}</div>
              <div style={{ fontSize: 12, color: s.color, fontWeight: 600 }}>{s.key}</div>
            </div>
          ))}
        </div>

        {/* Filter bar */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <input className="inp" placeholder="🔍 Search by name, ID, or category…" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
          <div style={{ display: 'flex', gap: 6 }}>
            {[{k:'all',l:'All'},{k:'Pending',l:'Pending'},{k:'In Review',l:'In Review'},{k:'Resolved',l:'Resolved'}].map(f => (
              <button key={f.k} onClick={() => setFilter(f.k)} style={{
                padding: '8px 14px', borderRadius: 10, border: '1.5px solid', cursor: 'pointer', fontSize: 13, fontWeight: 600, transition: 'all .15s',
                borderColor: filter === f.k ? '#0369a1' : 'rgba(180,140,90,.2)',
                background: filter === f.k ? '#0369a1' : 'transparent',
                color: filter === f.k ? '#fff' : '#5c4a2a',
              }}>{f.l}</button>
            ))}
          </div>
        </div>

        <div className="glass animate-cardPop" style={{ animationDelay: '.1s' }}>
          {loading ? <div style={{ textAlign:'center', padding:60, color:'#8c7355' }}>Loading queries…</div> : filtered.length === 0 ? (
            <div style={{ textAlign:'center', padding:60 }}><div style={{ fontSize:48, marginBottom:12 }}>💬</div><p style={{ color:'#8c7355' }}>No queries found.</p></div>
          ) : (
            <div>
              {filtered.map((q, i) => (
                <div key={q._id} className="animate-fadeUp" style={{ animationDelay: `${i * 0.04}s`, borderBottom: i < filtered.length - 1 ? '1px solid rgba(180,140,90,.08)' : 'none' }}>
                  <div style={{ padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer' }}
                    onClick={() => setExpandedId(expandedId === q._id ? null : q._id)}>
                    {/* Avatar */}
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,#0369a1,#0891b2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 16, flexShrink: 0 }}>
                      {q.name?.[0] || 'P'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, fontSize: 15 }}>{q.name}</span>
                        <span style={{ fontFamily:'"DM Mono",monospace', fontSize:12, color:'#0369a1', background:'rgba(3,105,161,.08)', padding:'2px 8px', borderRadius:6 }}>{q.trackingId}</span>
                        <span style={{ fontSize: 12, background: 'rgba(180,140,90,.1)', color: '#5c4a2a', padding: '2px 8px', borderRadius: 6 }}>{q.category}</span>
                      </div>
                      <p style={{ color: '#8c7355', fontSize: 13, marginTop: 3, overflow:'hidden', textOverflow:'ellipsis', whiteSpace: expandedId === q._id ? 'normal' : 'nowrap', maxWidth: 500 }}>{q.description}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                      <span className={`badge ${STATUS_BADGE[q.status]}`}>● {q.status}</span>
                      <span style={{ fontSize: 12, color: '#8c7355' }}>{new Date(q.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}</span>
                      <span style={{ color: '#8c7355', fontSize: 18, transition: 'transform .2s', transform: expandedId === q._id ? 'rotate(180deg)' : 'none' }}>⌄</span>
                    </div>
                  </div>

                  {expandedId === q._id && (
                    <div className="animate-fadeIn" style={{ padding: '0 24px 20px 80px' }}>
                      <div style={{ background: 'rgba(180,140,90,.05)', borderRadius: 12, padding: 20, marginBottom: 16 }}>
                        <p style={{ fontSize: 14, color: '#5c4a2a', lineHeight: 1.7 }}>{q.description}</p>
                        {q.attachment && (
                          <a href={`http://localhost:5000${q.attachment}`} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 10, color: '#0369a1', fontWeight: 600, fontSize: 13, textDecoration: 'none' }}>
                            📎 View Attachment
                          </a>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: 13, color: '#8c7355', fontWeight: 600 }}>Update Status:</span>
                        {STATUS_OPTIONS.map(s => (
                          <button key={s} onClick={() => updateStatus(q._id, s)} disabled={updating === q._id} style={{
                            padding: '6px 14px', borderRadius: 8, border: '1.5px solid', cursor: 'pointer', fontSize: 13, fontWeight: 600, transition: 'all .15s',
                            borderColor: q.status === s ? '#0369a1' : 'rgba(180,140,90,.2)',
                            background: q.status === s ? '#0369a1' : 'transparent',
                            color: q.status === s ? '#fff' : '#5c4a2a',
                          }}>{s}</button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
