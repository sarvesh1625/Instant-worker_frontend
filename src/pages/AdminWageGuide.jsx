import { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/theme.css';

// Admin: usual daily pay per skill (and city). Shown to posters as a hint while they type the wage.
// Leave City empty for "all cities". A city row wins over the all-cities row.
export default function AdminWageGuide() {
  const [rows, setRows]     = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [msg, setMsg]         = useState({ type: '', text: '' });

  useEffect(() => {
    (async () => {
      try {
        const [g, s] = await Promise.all([axios.get('/api/admin/wage-guide'), axios.get('/api/skills')]);
        setRows(g.data.rows || []);
        setSkills(s.data.skills || []);
      } catch (err) {
        setMsg({ type: 'err', text: err.response?.data?.message || 'Could not load the wage guide' });
      } finally { setLoading(false); }
    })();
  }, []);

  const setRow = (i, k, v) => setRows(rs => rs.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const addRow = () => setRows(rs => [...rs, { skill: '', city: '', min: '', max: '' }]);
  const delRow = (i) => setRows(rs => rs.filter((_, j) => j !== i));

  const save = async () => {
    setSaving(true); setMsg({ type: '', text: '' });
    try {
      const { data } = await axios.put('/api/admin/wage-guide', { rows });
      setRows(data.rows || []);
      setMsg({ type: 'ok', text: 'Saved. Posters will see these ranges now.' });
    } catch (err) {
      setMsg({ type: 'err', text: err.response?.data?.message || 'Could not save' });
    } finally { setSaving(false); }
  };

  const cell = { padding: '6px 6px' };
  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '22px 18px 30px' }}>
      <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 800, color: 'var(--text)' }}>Wage guide</h1>
      <p style={{ margin: '0 0 18px', fontSize: 13, color: 'var(--text-secondary)' }}>
        Usual daily pay per skill. Posters see it under the wage box. It is only a hint and never blocks a job.
        Leave City empty to apply to every city; a row with a city is used first.
      </p>

      {msg.text && (
        <div style={{ marginBottom: 14, padding: '10px 14px', borderRadius: 10, fontSize: 13, fontWeight: 600,
          background: msg.type === 'ok' ? 'var(--primary-light)' : 'var(--danger-bg)', color: msg.type === 'ok' ? 'var(--primary-dark)' : 'var(--danger)' }}>
          {msg.text}
        </div>
      )}

      {loading ? <p className="il-muted">Loading...</p> : (
        <div className="il-card il-card-pad" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 560 }}>
            <thead>
              <tr style={{ textAlign: 'left', fontSize: 12, color: 'var(--text-secondary)' }}>
                <th style={cell}>Skill</th><th style={cell}>City (optional)</th><th style={cell}>Lowest ₹/day</th><th style={cell}>Highest ₹/day</th><th style={cell}></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td style={cell}>
                    <select className="il-select" value={r.skill} onChange={e => setRow(i, 'skill', e.target.value)}>
                      <option value="">Select skill</option>
                      {[...new Set([...skills, r.skill].filter(Boolean))].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td style={cell}><input className="il-input" value={r.city} onChange={e => setRow(i, 'city', e.target.value)} placeholder="All cities" maxLength={40} /></td>
                  <td style={cell}><input className="il-input" type="number" min="1" value={r.min} onChange={e => setRow(i, 'min', e.target.value)} /></td>
                  <td style={cell}><input className="il-input" type="number" min="1" value={r.max} onChange={e => setRow(i, 'max', e.target.value)} /></td>
                  <td style={cell}><button type="button" className="il-btn il-btn-sm il-btn-danger-ghost" onClick={() => delRow(i)}>Remove</button></td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={5} style={{ ...cell, color: 'var(--text-tertiary)', fontSize: 13 }}>No rows yet. Add the first one.</td></tr>}
            </tbody>
          </table>
          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
            <button type="button" className="il-btn il-btn-outline" onClick={addRow}>+ Add row</button>
            <button type="button" className="il-btn il-btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </div>
      )}
    </div>
  );
}