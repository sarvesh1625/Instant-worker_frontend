import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout, { AdminAuthGuard, adminAxios } from './AdminLayout';
import { T } from './adminTheme';
import { Title, Card, Empty, errMsg } from './adminUi';

const KIND = [
  { k: 'worker', label: 'Workers', color: T.cyan },
  { k: 'poster', label: 'Posters', color: T.purple },
  { k: 'company', label: 'Companies', color: T.warning },
];
const PERIODS = [['daily', 'Daily (30 days)'], ['weekly', 'Weekly (12 weeks)'], ['monthly', 'Monthly (12 months)']];

function Stat({ icon, color, bg, label, value, sub, onClick }) {
  return (
    <Card style={{ padding: '16px 18px', cursor: onClick ? 'pointer' : 'default' }}>
      <div onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <i className={`ti ${icon}`} style={{ fontSize: 20, color }} aria-hidden="true"></i>
        </div>
        <div style={{ minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: 24, fontWeight: 800, color: T.text, lineHeight: 1.1 }}>{value ?? '—'}</p>
          <p style={{ margin: '2px 0 0', fontSize: 11.5, color: T.textSecondary, fontWeight: 600 }}>{label}</p>
          {sub && <p style={{ margin: '2px 0 0', fontSize: 10.5, color: T.textTertiary }}>{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

function Bars({ rows, color = T.accent, empty }) {
  const max = Math.max(1, ...rows.map(r => r.n));
  if (!rows.length) return <Empty>{empty}</Empty>;
  return rows.map(r => (
    <div key={r.name} style={{ marginBottom: 9 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: T.textSecondary, marginBottom: 3 }}>
        <span style={{ textTransform: 'capitalize' }}>{r.name}</span><b style={{ color: T.text }}>{r.n}</b>
      </div>
      <div style={{ height: 6, background: T.surfaceElevated, borderRadius: 3 }}>
        <div style={{ width: `${(r.n / max) * 100}%`, height: '100%', background: color, borderRadius: 3 }} />
      </div>
    </div>
  ));
}

function SignupChart({ data }) {
  const totals = data.map(d => d.worker + d.poster + d.company);
  const max = Math.max(1, ...totals);
  const sum = totals.reduce((a, b) => a + b, 0);
  return (
    <div>
      <p style={{ margin: '0 0 10px', fontSize: 12.5, color: T.textSecondary }}><b style={{ color: T.text, fontSize: 18 }}>{sum}</b> new sign-ups in this period</p>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: data.length > 20 ? 3 : 7, height: 150, borderBottom: `1px solid ${T.border}` }}>
        {data.map((d, i) => (
          <div key={d.label} title={`${d.label}: ${d.worker} workers, ${d.poster} posters, ${d.company} companies`}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%' }}>
            {KIND.slice().reverse().map(x => (
              <div key={x.k} style={{ height: `${(d[x.k] / max) * 100}%`, background: x.color }} />
            ))}
            {totals[i] === 0 && <div style={{ height: 2, background: T.border }} />}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: T.textTertiary, marginTop: 6 }}>
        <span>{data[0]?.label}</span><span>highest in one bar: {max}</span><span>{data[data.length - 1]?.label}</span>
      </div>
      <div style={{ display: 'flex', gap: 14, marginTop: 8, flexWrap: 'wrap' }}>
        {KIND.map(x => <span key={x.k} style={{ fontSize: 11.5, color: T.textSecondary }}><span style={{ color: x.color }}>■</span> {x.label}</span>)}
      </div>
    </div>
  );
}

function Content() {
  const navigate = useNavigate();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [period, setPeriod] = useState('daily');

  useEffect(() => {
    adminAxios.get('/api/admin/platform-stats').then(r => setD(r.data)).catch(e => setErr(errMsg(e)));
  }, []);

  if (err) return <p style={{ color: '#F87171' }}>{err}</p>;
  if (!d) return <p style={{ color: T.textTertiary }}>Loading...</p>;
  const u = d.users, v = d.verification, jb = d.jobs.byStatus;
  const S = d.byStatus;

  return (
    <div>
      <Title title="Analytics" sub="How many people are on Instant Worker, and how fast it is growing" />

      <h3 style={{ color: T.text, fontSize: 14, margin: '0 0 10px' }}>People on the platform</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,190px),1fr))', gap: 12, marginBottom: 24 }}>
        <Stat icon="ti-users" color={T.accent} bg={T.accentBg} label="Total users" value={u.total} sub={`${d.newUsers.today} today · ${d.newUsers.week} in 7 days · ${d.newUsers.month} in 30 days`} onClick={() => navigate('/admin/users')} />
        <Stat icon="ti-hammer" color={T.cyan} bg={T.cyanBg} label="Workers" value={u.workers} onClick={() => navigate('/admin/workers')} />
        <Stat icon="ti-user-search" color={T.purple} bg={T.purpleBg} label="Posters (individual)" value={u.posters} onClick={() => navigate('/admin/users')} />
        <Stat icon="ti-building" color={T.warning} bg={T.warningBg} label="Companies" value={u.companies} sub={`${v.pending} waiting for check`} onClick={() => navigate('/admin/companies')} />
        <Stat icon="ti-user-off" color={T.danger} bg={T.dangerBg} label="Suspended / banned" value={(S.suspended || 0) + (S.banned || 0)} sub={`${S.suspended || 0} suspended · ${S.banned || 0} banned`} />
        <Stat icon="ti-shield" color={T.textSecondary} bg="rgba(148,163,184,.14)" label="Admins" value={u.admins} />
      </div>

      <Card style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <h3 style={{ color: T.text, fontSize: 14, margin: 0 }}>New sign-ups</h3>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {PERIODS.map(([k, l]) => (
              <button key={k} onClick={() => setPeriod(k)} style={{
                padding: '6px 14px', borderRadius: 999, fontSize: 12, fontWeight: 600, fontFamily: T.font, cursor: 'pointer',
                border: period === k ? `1px solid ${T.accent}` : `1px solid ${T.border}`,
                background: period === k ? T.accent : 'transparent', color: period === k ? '#fff' : T.textTertiary,
              }}>{l}</button>
            ))}
          </div>
        </div>
        <SignupChart data={d.signups[period]} />
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,290px),1fr))', gap: 14, marginBottom: 24 }}>
        <Card><h3 style={{ color: T.text, fontSize: 14, margin: '0 0 12px' }}>Users by city (top 10)</h3><Bars rows={d.topCities} empty="No city data yet" /></Card>
        <Card><h3 style={{ color: T.text, fontSize: 14, margin: '0 0 12px' }}>Workers by skill (top 10)</h3><Bars rows={d.topSkills} color={T.cyan} empty="No skill data yet" /></Card>
        <Card>
          <h3 style={{ color: T.text, fontSize: 14, margin: '0 0 12px' }}>Jobs ({d.jobs.total} in total)</h3>
          <Bars rows={Object.entries(jb).map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n)} color={T.success} empty="No jobs yet" />
        </Card>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ color: T.text, fontSize: 14, margin: 0 }}>Company checks</h3>
            <button onClick={() => navigate('/admin/companies')} style={{ background: 'none', border: 'none', color: T.accent, fontSize: 12.5, fontWeight: 700, cursor: 'pointer', fontFamily: T.font }}>Open list ›</button>
          </div>
          <Bars rows={[
            { name: 'waiting', n: v.pending }, { name: 'approved', n: v.approved },
            { name: 'rejected', n: v.rejected }, { name: 'no ID sent', n: v.not_submitted },
          ]} color={T.warning} empty="No companies yet" />
          {v.overdue > 0 && <p style={{ margin: '8px 0 0', fontSize: 12.5, color: '#F87171', fontWeight: 700 }}>{v.overdue} past the 5-day limit</p>}
        </Card>
      </div>
    </div>
  );
}

export default function AdminAnalytics() {
  return <AdminAuthGuard><AdminLayout><Content /></AdminLayout></AdminAuthGuard>;
}