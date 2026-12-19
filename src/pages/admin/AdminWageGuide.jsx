import { useState, useEffect } from 'react';
import AdminLayout, { AdminAuthGuard, adminAxios } from './AdminLayout';
import { T, inputStyle } from './adminTheme';

const MAIN = ['Mason', 'Painter', 'Electrician', 'Plumber', 'Carpenter'];
const lab = { display: 'block', margin: '0 0 5px', fontSize: 11.5, fontWeight: 700, color: T.textTertiary, textTransform: 'uppercase', letterSpacing: '.05em' };

// Admin: usual daily pay per skill (and city). Posters see it as the "Rate card" while posting a job.
// City empty = every city. A row with a city is used first for that city.
function WageGuideContent() {
  const [rows, setRows]       = useState([]);
  const [skills, setSkills]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [msg, setMsg]         = useState({ type: '', text: '' });

  useEffect(() => {
    (async () => {
      try {
        const [g, s] = await Promise.all([adminAxios.get('/api/admin/wage-guide'), adminAxios.get('/api/skills')]);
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
  const addMain = () => setRows(rs => {
    const have = new Set(rs.filter(r => !r.city).map(r => r.skill));
    const add = MAIN.filter(m => skills.includes(m) && !have.has(m)).map(m => ({ skill: m, city: '', min: '', max: '' }));
    return [...rs, ...add];
  });

  const save = async () => {
    setMsg({ type: '', text: '' });
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!r.skill) return setMsg({ type: 'err', text: `Row ${i + 1}: choose a skill` });
      if (!(Number(r.min) > 0) || !(Number(r.max) > 0)) return setMsg({ type: 'err', text: `Row ${i + 1}: enter the lowest and highest pay` });
      if (Number(r.max) < Number(r.min)) return setMsg({ type: 'err', text: `Row ${i + 1}: highest pay cannot be below the lowest` });
    }
    setSaving(true);
    try {
      const { data } = await adminAxios.put('/api/admin/wage-guide', { rows });
      setRows(data.rows || rows);
      setMsg({ type: 'ok', text: 'Saved. Posters see these ranges now.' });
    } catch (err) {
      setMsg({ type: 'err', text: err.response?.data?.message || 'Could not save' });
    } finally { setSaving(false); }
  };

  const btn = (primary) => ({
    padding: '10px 18px', borderRadius: T.radiusSm, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: T.font,
    border: primary ? 'none' : `1px solid ${T.borderStrong}`, background: primary ? T.accent : 'transparent', color: primary ? '#fff' : T.text,
  });

  return (
    <div style={{ maxWidth: 900 }}>
      <h1 style={{ margin: '0 0 4px', fontSize: 23, fontWeight: 800, color: T.text, letterSpacing: '-0.02em' }}>Wage guide</h1>
      <p style={{ margin: '0 0 20px', fontSize: 13.5, color: T.textTertiary, lineHeight: 1.5 }}>
        Usual daily pay per skill. Posters see it when they press and hold "Rate card" on the Post job screen.
        It is only a hint and never blocks a job. Leave City empty to apply to every city; a row with a city is used first.
      </p>

      {msg.text && (
        <div style={{
          marginBottom: 14, padding: '10px 14px', borderRadius: T.radiusSm, fontSize: 13, fontWeight: 600,
          background: msg.type === 'ok' ? T.successBg : T.dangerBg, color: msg.type === 'ok' ? T.success : T.danger,
        }}>{msg.text}</div>
      )}

      {loading ? <p style={{ color: T.textTertiary, fontSize: 13.5 }}>Loading...</p> : (
        <>
          {rows.length === 0 && (
            <div style={{ background: T.surface, border: `1px dashed ${T.borderStrong}`, borderRadius: T.radiusMd, padding: 22, marginBottom: 14, textAlign: 'center' }}>
              <p style={{ margin: '0 0 12px', fontSize: 13.5, color: T.textSecondary }}>No rates yet. Posters see "—" until you add some.</p>
              <button type="button" style={btn(true)} onClick={addMain}>Add the 5 main skills</button>
            </div>
          )}

          <div style={{ display: 'grid', gap: 10 }}>
            {rows.map((r, i) => (
              <div key={i} style={{
                background: T.surface, border: `1px solid ${T.border}`, borderRadius: T.radiusMd, padding: 14,
                display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', alignItems: 'end',
              }}>
                <div>
                  <label style={lab}>Skill</label>
                  <select value={r.skill} onChange={e => setRow(i, 'skill', e.target.value)} style={inputStyle}>
                    <option value="">Select skill</option>
                    {[...new Set([...skills, r.skill].filter(Boolean))].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lab}>City (optional)</label>
                  <input value={r.city} onChange={e => setRow(i, 'city', e.target.value)} placeholder="All cities" maxLength={40} style={inputStyle} />
                </div>
                <div>
                  <label style={lab}>Lowest ₹ / day</label>
                  <input type="number" min="1" value={r.min} onChange={e => setRow(i, 'min', e.target.value)} placeholder="700" style={inputStyle} />
                </div>
                <div>
                  <label style={lab}>Highest ₹ / day</label>
                  <input type="number" min="1" value={r.max} onChange={e => setRow(i, 'max', e.target.value)} placeholder="900" style={inputStyle} />
                </div>
                <button type="button" onClick={() => delRow(i)} style={{
                  padding: '11px 14px', borderRadius: T.radiusSm, border: '1px solid rgba(239,68,68,.25)', background: T.dangerBg,
                  color: '#FCA5A5', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', fontFamily: T.font,
                }}>Remove</button>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
            <button type="button" style={btn(false)} onClick={addRow}>+ Add row</button>
            {rows.length > 0 && <button type="button" style={btn(false)} onClick={addMain}>+ Add main skills</button>}
            <button type="button" style={{ ...btn(true), opacity: saving ? 0.7 : 1 }} onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </>
      )}
    </div>
  );
}

export default function AdminWageGuide() {
  return (
    <AdminAuthGuard>
      <AdminLayout>
        <WageGuideContent />
      </AdminLayout>
    </AdminAuthGuard>
  );
}