'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/shared/Navbar';
import dynamic from 'next/dynamic';
const Particles = dynamic(() => import('@/components/shared/Particles'), { ssr: false });
import api, { getUser } from '@/lib/api';

const CATEGORIES = ['General Enquiry','Medical Records','Billing & Insurance','Prescription Refill','Lab Results','Second Opinion','Other'];

export default function RaiseQuery() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', mobile: '', category: '', description: '' });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'patient') { router.push('/auth'); return; }
    setForm(f => ({ ...f, name: u.name }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('attachment', file);
      const { data } = await api.post('/queries', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSuccess(data.query);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit query');
    } finally { setLoading(false); }
  };

  if (success) return (
    <div data-role="patient" style={{ minHeight: '100vh', position: 'relative' }}>
      <Particles role="patient" />
      <Navbar />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 560, margin: '60px auto', padding: '0 24px' }}>
        <div className="glass animate-cardPop" style={{ padding: 48, textAlign: 'center' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🎫</div>
          <h2 style={{ fontFamily: '"Playfair Display",serif', fontSize: 28, fontWeight: 700, color: '#0369a1', marginBottom: 12 }}>Query Submitted!</h2>
          <div style={{ background: 'rgba(3,105,161,.08)', borderRadius: 14, padding: 20, marginBottom: 24 }}>
            <p style={{ fontSize: 12, color: '#8c7355', marginBottom: 4 }}>TRACKING ID</p>
            <p style={{ fontSize: 22, fontWeight: 800, color: '#0369a1', fontFamily: '"DM Mono",monospace' }}>{success.trackingId}</p>
          </div>
          <span className="badge badge-pending" style={{ fontSize: 14, marginBottom: 20, display: 'inline-flex' }}>● Pending Review</span>
          <p style={{ color: '#5c4a2a', marginBottom: 24, lineHeight: 1.6 }}>Our team will review your query and respond within 24-48 hours.</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn-primary" onClick={() => router.push('/patient/history')}>Track Query</button>
            <button className="btn-ghost" onClick={() => { setSuccess(null); setForm(f => ({ ...f, category: '', description: '' })); setFile(null); }}>New Query</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div data-role="patient" style={{ minHeight: '100vh', position: 'relative' }}>
      <Particles role="patient" />
      <Navbar />
      <main style={{ position: 'relative', zIndex: 1, maxWidth: 720, margin: '0 auto', padding: '40px 24px' }}>
        <div className="animate-fadeUp" style={{ marginBottom: 32 }}>
          <p style={{ color: '#8c7355', fontSize: 14 }}>💬 Patient Portal</p>
          <h1 style={{ fontFamily: '"Playfair Display",serif', fontSize: 34, fontWeight: 700, color: '#1a1008' }}>Raise a Query</h1>
          <p style={{ color: '#5c4a2a', marginTop: 6 }}>Submit your question and receive a tracking ID to follow up.</p>
        </div>

        <form className="glass animate-cardPop" style={{ padding: 36 }} onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div>
              <label className="inp-label">Full Name *</label>
              <input className="inp" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div>
              <label className="inp-label">Mobile Number *</label>
              <input className="inp" type="tel" placeholder="+91 XXXXX XXXXX" value={form.mobile} onChange={e => setForm(f => ({ ...f, mobile: e.target.value }))} required />
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="inp-label">Query Category *</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                {CATEGORIES.map(cat => (
                  <button type="button" key={cat} onClick={() => setForm(f => ({ ...f, category: cat }))} style={{
                    padding: '8px 14px', borderRadius: 10, border: '1.5px solid', fontSize: 13, fontWeight: 500, cursor: 'pointer',
                    borderColor: form.category === cat ? '#0369a1' : 'rgba(180,140,90,.2)',
                    background: form.category === cat ? '#0369a1' : 'transparent',
                    color: form.category === cat ? '#fff' : '#5c4a2a',
                    transition: 'all .15s',
                  }}>{cat}</button>
                ))}
              </div>
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="inp-label">Description *</label>
              <textarea className="inp" rows={5} placeholder="Describe your query in detail…" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required style={{ resize: 'vertical' }} />
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label className="inp-label">Attachment (Optional)</label>
              <div style={{
                border: '2px dashed rgba(180,140,90,.25)', borderRadius: 12, padding: 20, textAlign: 'center', cursor: 'pointer',
                background: file ? 'rgba(13,124,110,.05)' : 'rgba(180,140,90,.04)',
                transition: 'all .2s',
              }} onClick={() => document.getElementById('fileInput').click()}>
                <input id="fileInput" type="file" style={{ display: 'none' }} accept="image/*,.pdf,.doc,.docx" onChange={e => setFile(e.target.files[0])} />
                {file ? (
                  <div>
                    <div style={{ fontSize: 24, marginBottom: 4 }}>📎</div>
                    <p style={{ color: '#0d7c6e', fontWeight: 600, fontSize: 14 }}>{file.name}</p>
                    <p style={{ color: '#8c7355', fontSize: 12 }}>{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: 32, marginBottom: 6 }}>📄</div>
                    <p style={{ color: '#5c4a2a', fontWeight: 500, fontSize: 14 }}>Click to upload a file</p>
                    <p style={{ color: '#8c7355', fontSize: 12 }}>Images, PDF, Word documents supported</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {error && <div style={{ marginTop: 16, padding: '10px 14px', background: 'rgba(192,57,43,.09)', border: '1px solid rgba(192,57,43,.2)', borderRadius: 10, color: '#c0392b', fontSize: 13 }}>⚠️ {error}</div>}

          <button type="submit" className="btn-primary" disabled={loading || !form.category} style={{ width: '100%', justifyContent: 'center', marginTop: 24, padding: '14px', background: 'linear-gradient(135deg,#0369a1,#0891b2)', boxShadow: '0 4px 16px rgba(3,105,161,.32)' }}>
            {loading ? '⏳ Submitting…' : '🎫 Submit Query'}
          </button>
        </form>
      </main>
    </div>
  );
}
