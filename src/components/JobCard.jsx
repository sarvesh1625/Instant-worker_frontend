import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import SpeakButton from './SpeakButton';
import { useLang } from '../context/LangContext';

// Team-apply texts (English / Hindi / Telugu). {n} is replaced with a number.
const TEAM_TXT = {
  link:         { en: 'Apply with a team', hi: 'टीम के साथ आवेदन करें', te: 'టీమ్‌తో దరఖాస్తు చేయండి' },
  title:        { en: 'Apply with a team', hi: 'टीम के साथ आवेदन', te: 'టీమ్‌తో దరఖాస్తు' },
  size:         { en: 'How many people in your team, including you? (2 to {n})', hi: 'आपको मिलाकर टीम में कितने लोग? (2 से {n})', te: 'మీతో కలిపి టీమ్‌లో ఎంతమంది? (2 నుండి {n})' },
  leaderNote:   { en: 'You are the team leader. Add the other {n} people.', hi: 'आप टीम लीडर हैं। बाकी {n} लोगों को जोड़ें।', te: 'మీరు టీమ్ లీడర్. మిగతా {n} మందిని జోడించండి.' },
  member:       { en: 'Member {n}', hi: 'सदस्य {n}', te: 'సభ్యుడు {n}' },
  namePh:       { en: 'Name', hi: 'नाम', te: 'పేరు' },
  phonePh:      { en: 'Phone (optional)', hi: 'फ़ोन (ज़रूरी नहीं)', te: 'ఫోన్ (ఐచ్ఛికం)' },
  skillPh:      { en: 'Work (optional)', hi: 'काम (ज़रूरी नहीं)', te: 'పని (ఐచ్ఛికం)' },
  consent:      { en: 'I have their permission to share these details', hi: 'इनकी जानकारी साझा करने की मुझे इनसे अनुमति है', te: 'ఈ వివరాలను పంచుకోవడానికి వారి అనుమతి నాకు ఉంది' },
  phoneNote:    { en: 'Phone numbers are shown to the poster only after they accept your team.', hi: 'फ़ोन नंबर सिर्फ़ तब दिखेंगे जब मालिक आपकी टीम को स्वीकार करेगा।', te: 'యజమాని మీ టీమ్‌ను అంగీకరించిన తర్వాత మాత్రమే ఫోన్ నంబర్లు కనిపిస్తాయి.' },
  needNames:    { en: 'Enter a name for every member', hi: 'हर सदस्य का नाम लिखें', te: 'ప్రతి సభ్యుని పేరు రాయండి' },
  badPhone:     { en: 'Check the phone number', hi: 'फ़ोन नंबर जाँचें', te: 'ఫోన్ నంబర్ సరిచూడండి' },
  send:         { en: 'Apply', hi: 'आवेदन करें', te: 'దరఖాస్తు చేయండి' },
  cancel:       { en: 'Cancel', hi: 'रद्द करें', te: 'రద్దు' },
  sending:      { en: 'Sending...', hi: 'भेज रहे हैं...', te: 'పంపుతోంది...' },
  failed:       { en: 'Could not apply', hi: 'आवेदन नहीं हो सका', te: 'దరఖాస్తు కాలేదు' },
};
const crewOf = (a) => Math.max(1, Number(a?.crewSize) || 1);
const INPUT = { width:'100%', boxSizing:'border-box', border:'1.5px solid #e5e7eb', borderRadius:8, padding:'8px 10px', fontSize:14, marginTop:6 };

/**
 * Reusable JobCard with speak button.
 * Used in Dashboard feed and BrowseJobs.
 */
export default function JobCard({ job, onApply, applied, accepted, full, role, distanceKm }) {
  const navigate = useNavigate();
  const { t, lang } = useLang();
  const tt = (k, n) => ((TEAM_TXT[k] && (TEAM_TXT[k][lang] || TEAM_TXT[k].en)) || k).replace('{n}', n == null ? '' : n);

  // Team apply (a team leader brings several workers; crewSize includes the leader)
  const [teamOpen, setTeamOpen] = useState(false);
  const [teamText, setTeamText] = useState('');
  const [members, setMembers] = useState([]);
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [teamDone, setTeamDone] = useState(false);
  const seatsLeft = (job.workersNeeded || 1) - (job.applicants || []).filter(a => a.status === 'accepted').reduce((n, a) => n + crewOf(a), 0);
  const n = Number(teamText);
  const sizeOk = n >= 2 && n <= seatsLeft;
  const rows = sizeOk ? Array.from({ length: n - 1 }, (_, i) => members[i] || { name:'', phone:'', skill:'' }) : [];
  const namesOk = rows.every(r => r.name.trim());
  const phonesOk = rows.every(r => !r.phone || /^[6-9]\d{9}$/.test(r.phone));
  const canSend = sizeOk && namesOk && phonesOk && consent && !sending;
  const setMember = (i, field, v) => setMembers(prev => {
    const next = Array.from({ length: Math.max(prev.length, i + 1) }, (_, k) => prev[k] || { name:'', phone:'', skill:'' });
    next[i] = { ...next[i], [field]: v };
    return next;
  });
  const sendTeam = async () => {
    setSending(true);
    try {
      await axios.post(`/api/jobs/${job._id}/apply`, {
        crewSize: n, consent: true,
        members: rows.map(r => ({ name: r.name.trim(), phone: r.phone, skill: r.skill.trim() })),
      });
      setTeamDone(true); setTeamOpen(false); setTeamText(''); setMembers([]); setConsent(false);
    } catch (err) {
      alert(err?.response?.data?.message || tt('failed'));
    } finally { setSending(false); }
  };

  const timeAgo = (d) => {
    const diff = Date.now() - new Date(d);
    if (diff < 3600000)  return t('minutesAgo', Math.floor(diff/60000));
    if (diff < 86400000) return t('hoursAgo', Math.floor(diff/3600000));
    return t('daysAgo', Math.floor(diff/86400000));
  };

  return (
    <div style={{ background:'#fff', borderRadius:14, border:'1.5px solid #e5e7eb', marginBottom:10, overflow:'hidden', opacity: (full && !accepted) ? 0.75 : 1 }}>

      {/* Top: skill badge + time */}
      <div style={{ background:'#eff6ff', padding:'6px 12px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <span style={{ background:'#dbeafe', color:'#1d4ed8', fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:20 }}>
          {job.skill}
        </span>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          {accepted && (
            <span style={{ background:'#dcfce7', color:'#16a34a', fontSize:10, fontWeight:700, padding:'2px 6px', borderRadius:12 }}>
              ✓ {t('accepted')}
            </span>
          )}
          {full && !accepted && (
            <span style={{ background:'#f3f4f6', color:'#6b7280', fontSize:10, fontWeight:700, padding:'2px 6px', borderRadius:12 }}>
              {t('jobFull')}
            </span>
          )}
          <span style={{ fontSize:10, color:'#6b7280' }}>
            <i className="ti ti-clock" style={{ fontSize:11, marginRight:2 }} aria-hidden="true"></i>
            {timeAgo(job.createdAt)}
          </span>
        </div>
      </div>

      <div style={{ padding:'10px 12px' }}>
        {/* Title + speak button side by side */}
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8, marginBottom:4 }}>
          <p style={{ margin:0, fontSize:14, fontWeight:700, color:'#111827', flex:1 }}>{job.title}</p>
          <SpeakButton job={job} id={job._id} compact />
        </div>

        <div style={{ display:'flex', gap:8, marginBottom:8, flexWrap:'wrap', alignItems:'center' }}>
          <span style={{ fontSize:12, color:'#6b7280', display:'flex', alignItems:'center', gap:3 }}>
            <i className="ti ti-map-pin" style={{ fontSize:13 }} aria-hidden="true"></i>
            {job.location?.city}{job.location?.area ? `, ${job.location.area}` : ''}
          </span>
          {typeof distanceKm === 'number' && (
            <span style={{ background:'#f0fdf4', color:'#16a34a', fontSize:10.5, fontWeight:700, padding:'2px 8px', borderRadius:20, display:'flex', alignItems:'center', gap:3 }}>
              <i className="ti ti-walk" style={{ fontSize:11 }} aria-hidden="true"></i>
              {distanceKm < 1 ? `${Math.round(distanceKm * 1000)}m ${t('kmAway').split(' ')[1] || 'away'}` : `${distanceKm}${t('kmAway')}`}
            </span>
          )}
          <span style={{ fontSize:14, fontWeight:700, color:'#16a34a' }}>₹{job.wage}/{t('perDay')}</span>
          {job.startDate && (
            <span style={{ fontSize:11, color:'#ca8a04', display:'flex', alignItems:'center', gap:3 }}>
              <i className="ti ti-calendar" style={{ fontSize:12 }} aria-hidden="true"></i>
              {new Date(job.startDate).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}
              {job.startTime ? ` ${job.startTime}` : ''}
            </span>
          )}
        </div>

        <div style={{ display:'flex', gap:8, alignItems:'center', justifyContent:'space-between' }}>
          <span style={{ fontSize:11, color:'#9ca3af' }}>{t('by')} {job.postedBy?.name} · {job.workersNeeded} {t('needed')}</span>
          <div style={{ display:'flex', gap:6 }}>
            {accepted && job.postedBy?.phone && (
              <a href={`tel:${job.postedBy.phone}`} style={{ background:'#dcfce7', color:'#16a34a', borderRadius:8, padding:'5px 10px', fontSize:12, fontWeight:600, textDecoration:'none', display:'flex', alignItems:'center', gap:3 }}>
                <i className="ti ti-phone" style={{ fontSize:13 }} aria-hidden="true"></i> {t('call')}
              </a>
            )}
            {accepted && (
              <button onClick={() => navigate(`/chat/${job.postedBy?._id}`)} style={{ background:'#dbeafe', color:'#1d4ed8', border:'none', borderRadius:8, padding:'5px 10px', fontSize:12, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:3 }}>
                <i className="ti ti-message-circle" style={{ fontSize:13 }} aria-hidden="true"></i> {t('chat')}
              </button>
            )}
            {role === 'worker' && !accepted && full && (
              <span style={{
                background:'#f3f4f6', color:'#9ca3af', border:'1.5px solid #e5e7eb',
                borderRadius:8, padding:'5px 12px', fontSize:12, fontWeight:600,
                display:'flex', alignItems:'center', gap:3,
              }}>
                <i className="ti ti-lock" style={{ fontSize:13 }} aria-hidden="true"></i>
                {t('jobFull')}
              </span>
            )}
            {role === 'worker' && !accepted && !full && (
              <button onClick={() => onApply(job._id)} disabled={applied || teamDone} style={{
                background: (applied || teamDone) ? '#f3f4f6' : '#1a56db',
                color: (applied || teamDone) ? '#6b7280' : '#fff',
                border: (applied || teamDone) ? '1.5px solid #e5e7eb' : 'none',
                borderRadius:8, padding:'5px 12px', fontSize:12, fontWeight:600,
                cursor: (applied || teamDone) ? 'default' : 'pointer',
                display:'flex', alignItems:'center', gap:3, minWidth:72, justifyContent:'center',
              }}>
                <i className={`ti ${(applied || teamDone) ? 'ti-clock' : 'ti-send'}`} style={{ fontSize:13 }} aria-hidden="true"></i>
                {(applied || teamDone) ? t('applied') : t('apply')}
              </button>
            )}
          </div>
        </div>

        {role === 'worker' && !accepted && !full && !applied && !teamDone && seatsLeft > 1 && (
          <button onClick={() => setTeamOpen(true)} style={{ marginTop:8, background:'none', border:'none', padding:0, color:'#1a56db', fontSize:12, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:4 }}>
            <i className="ti ti-users" style={{ fontSize:14 }} aria-hidden="true"></i> {tt('link')}
          </button>
        )}
      </div>

      {teamOpen && (
        <div onClick={() => !sending && setTeamOpen(false)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.45)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
          <div onClick={e => e.stopPropagation()} style={{ background:'#fff', borderRadius:14, padding:18, width:'100%', maxWidth:420, maxHeight:'92vh', overflowY:'auto' }}>
            <p style={{ margin:'0 0 6px', fontSize:16, fontWeight:800, color:'#111827' }}>{tt('title')}</p>
            <p style={{ margin:0, fontSize:12.5, color:'#6b7280' }}>{tt('size', seatsLeft)}</p>
            <input style={{ ...INPUT, textAlign:'center', fontSize:22, fontWeight:800 }} inputMode="numeric" maxLength={3} placeholder="0"
              value={teamText} onChange={e => setTeamText(e.target.value.replace(/[^0-9]/g, ''))} />
            {sizeOk && (
              <div>
                <p style={{ margin:'10px 0 0', fontSize:12.5, color:'#6b7280' }}>{tt('leaderNote', n - 1)}</p>
                {rows.map((r, i) => (
                  <div key={i} style={{ background:'#f9fafb', borderRadius:10, padding:10, marginTop:8 }}>
                    <span style={{ fontSize:12, fontWeight:800, color:'#111827' }}>{tt('member', i + 1)}</span>
                    <input style={INPUT} maxLength={40} placeholder={tt('namePh')} value={r.name} onChange={e => setMember(i, 'name', e.target.value)} />
                    <input style={INPUT} inputMode="numeric" maxLength={10} placeholder={tt('phonePh')} value={r.phone} onChange={e => setMember(i, 'phone', e.target.value.replace(/[^0-9]/g, ''))} />
                    <input style={INPUT} maxLength={30} placeholder={tt('skillPh')} value={r.skill} onChange={e => setMember(i, 'skill', e.target.value)} />
                  </div>
                ))}
                <label style={{ display:'flex', alignItems:'center', gap:10, marginTop:12, fontSize:12.5, fontWeight:600, color:'#111827', cursor:'pointer' }}>
                  <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} style={{ width:20, height:20 }} />
                  {tt('consent')}
                </label>
                <p style={{ margin:'8px 0 0', fontSize:11.5, color:'#6b7280' }}>{tt('phoneNote')}</p>
                {!namesOk && <p style={{ margin:'6px 0 0', fontSize:12, color:'#dc2626' }}>{tt('needNames')}</p>}
                {!phonesOk && <p style={{ margin:'6px 0 0', fontSize:12, color:'#dc2626' }}>{tt('badPhone')}</p>}
              </div>
            )}
            <div style={{ display:'flex', gap:8, marginTop:14 }}>
              <button onClick={() => setTeamOpen(false)} disabled={sending} style={{ flex:1, padding:'10px 0', borderRadius:10, border:'1.5px solid #e5e7eb', background:'#fff', fontWeight:700, cursor:'pointer' }}>{tt('cancel')}</button>
              <button onClick={sendTeam} disabled={!canSend} style={{ flex:1, padding:'10px 0', borderRadius:10, border:'none', background:'#1a56db', color:'#fff', fontWeight:700, cursor: canSend ? 'pointer' : 'default', opacity: canSend ? 1 : 0.55 }}>
                {sending ? tt('sending') : tt('send')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}