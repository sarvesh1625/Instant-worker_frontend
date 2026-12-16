import { useState, useEffect } from 'react';
import AdminLayout, { AdminAuthGuard, adminAxios } from './AdminLayout';
import { T, inputStyle } from './adminTheme';
import { Title, Card, Chip, Btn, Empty, fmt, fmtDate, errMsg } from './adminUi';

const FILTERS = ['pending', 'approved', 'rejected', 'not_submitted', 'all'];
const FILTER_LABEL = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected', not_submitted: 'No ID sent', all: 'All' };

function Row({ k, v }) {
  if (!v) return null;
  return (
    <p style={{ margin: '3px 0 0', fontSize: 12.5, color: T.textSecondary }}>
      <span style={{ color: T.textTertiary }}>{k}: </span><span style={{ color: T.text, fontWeight: 600 }}>{v}</span>
    </p>
  );
}

function Content() {
  const [filter, setFilter] = useState('pending');
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState({});
  const [rejectFor, setRejectFor] = useState(null);
  const [reason, setReason] = useState('');

  const load = () => {
    setLoading(true);
    adminAxios.get(`/api/admin/companies?status=${filter}`)
      .then(r => setList(r.data.companies || []))
      .catch(e => alert(errMsg(e)))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [filter]);   // eslint-disable-line

  const approve = async (id) => {
    setBusy(p => ({ ...p, [id]: true }));
    try { await adminAxios.patch(`/api/admin/companies/${id}/approve`); setList(l => l.filter(c => c._id !== id)); }
    catch (e) { alert(errMsg(e)); }
    finally { setBusy(p => ({ ...p, [id]: false })); }
  };

  const reject = async () => {
    if (!rejectFor) return;
    if (reason.trim().length < 3) return alert('Write a reason so the company knows what to fix');
    const id = rejectFor;
    setBusy(p => ({ ...p, [id]: true }));
    try {
      await adminAxios.patch(`/api/admin/companies/${id}/reject`, { reason });
      setList(l => l.filter(c => c._id !== id));
      setRejectFor(null); setReason('');
    } catch (e) { alert(errMsg(e)); }
    finally { setBusy(p => ({ ...p, [id]: false })); }
  };

  const overdueCount = list.filter(c => c.overdue).length;

  return (
    <div>
      <Title title="Companies" sub="Check the GST / Udyam / PAN a company sent. Each one is due within 5 days. Companies can post jobs before they are approved." />

      <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '8px 17px', borderRadius: 999, fontSize: 12.5, fontWeight: 600, fontFamily: T.font, cursor: 'pointer',
            border: filter === f ? `1px solid ${T.accent}` : `1px solid ${T.border}`,
            background: filter === f ? T.accent : 'transparent',
            color: filter === f ? '#fff' : T.textTertiary,
          }}>{FILTER_LABEL[f]}</button>
        ))}
      </div>

      {filter === 'pending' && overdueCount > 0 && (
        <p style={{ margin: '0 0 14px', fontSize: 13, color: '#F87171', fontWeight: 700 }}>{overdueCount} past the 5-day limit. Check these first.</p>
      )}

      {loading && <p style={{ color: T.textTertiary, fontSize: 13.5 }}>Loading...</p>}
      {!loading && list.length === 0 && <Empty>No companies here</Empty>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 14 }}>
        {list.map(u => {
          const c = u.company || {};
          const v = c.verification || {};
          return (
            <Card key={u._id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: T.text }}>{c.name || u.name}</p>
                  <p style={{ margin: '2px 0 0', fontSize: 11.5, color: T.textTertiary }}>{u.iwId || '—'} · {c.type || 'other'}</p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  {u.overdue && <Chip color="#F87171" bg={T.dangerBg}>Overdue</Chip>}
                  <Chip
                    color={v.status === 'approved' ? T.success : v.status === 'rejected' ? '#F87171' : v.status === 'pending' ? T.warning : T.textSecondary}
                    bg={v.status === 'approved' ? T.successBg : v.status === 'rejected' ? T.dangerBg : v.status === 'pending' ? T.warningBg : undefined}
                  >{FILTER_LABEL[v.status] || 'No ID sent'}</Chip>
                </div>
              </div>

              <div style={{ marginTop: 10 }}>
                <Row k="Contact" v={`${u.name || ''} · ${u.phone || ''}`} />
                <Row k="Place" v={[c.address, u.area, u.city].filter(Boolean).join(', ')} />
                <Row k="Hires for" v={(c.hiresFor || []).join(', ')} />
                <Row k="GST" v={c.gstin} />
                <Row k="Udyam" v={c.udyam} />
                <Row k="PAN" v={c.pan} />
                <Row k="Sent" v={v.submittedAt && fmt(v.submittedAt)} />
                <Row k="Due by" v={v.status === 'pending' && v.dueBy && fmtDate(v.dueBy)} />
                <Row k="Reviewed" v={v.reviewedAt && fmt(v.reviewedAt)} />
                <Row k="Rejected because" v={v.status === 'rejected' && v.rejectionReason} />
              </div>

              <p style={{ margin: '10px 0 0', fontSize: 11, color: T.textTertiary }}>
                Check the GST number on the government GST portal and the Udyam number on the Udyam portal before you approve.
              </p>

              {v.status === 'pending' && (
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <Btn disabled={busy[u._id]} onClick={() => approve(u._id)}>Approve</Btn>
                  <Btn kind="danger" disabled={busy[u._id]} onClick={() => { setRejectFor(u._id); setReason(''); }}>Reject</Btn>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {rejectFor && (
        <div onClick={() => setRejectFor(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: T.surfaceElevated, border: `1px solid ${T.borderStrong}`, borderRadius: T.radiusMd, padding: 20, width: '100%', maxWidth: 420 }}>
            <p style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 800, color: T.text }}>Reject this company</p>
            <p style={{ margin: '0 0 12px', fontSize: 12.5, color: T.textSecondary }}>The company will see this reason on its "My company" screen.</p>
            <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3} maxLength={300} placeholder="Example: GST number does not match the company name"
              style={{ ...inputStyle, resize: 'vertical' }} />
            <div style={{ display: 'flex', gap: 8, marginTop: 14, justifyContent: 'flex-end' }}>
              <Btn kind="ghost" onClick={() => setRejectFor(null)}>Back</Btn>
              <Btn kind="danger" disabled={busy[rejectFor]} onClick={reject}>Reject</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminCompanies() {
  return <AdminAuthGuard><AdminLayout><Content /></AdminLayout></AdminAuthGuard>;
}