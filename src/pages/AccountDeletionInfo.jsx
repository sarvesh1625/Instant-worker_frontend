import { useNavigate } from 'react-router-dom';

// Public page (no login needed) that Google Play asks for: how to delete an Instant Worker account and its data.
// Link to use in Play Console:  https://www.instantworker.in/account-deletion
const EMAIL = 'support247instantworker@gmail.com';

const page = { minHeight: '100vh', background: '#F8FAFC', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif', color: '#0F172A' };
const bar = { background: '#0EA371', color: '#fff', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 };
const wrap = { maxWidth: 760, margin: '0 auto', padding: '28px 20px 60px', lineHeight: 1.65 };
const h2 = { fontSize: 19, fontWeight: 800, margin: '30px 0 8px' };
const box = { background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: '16px 20px', margin: '12px 0' };

export default function AccountDeletionInfo() {
  const navigate = useNavigate();
  return (
    <div style={page}>
      <div style={bar}>
        <button onClick={() => navigate('/')} aria-label="Back" style={{ background: 'none', border: 'none', color: '#fff', fontSize: 22, cursor: 'pointer' }}>←</button>
        <strong style={{ fontSize: 18 }}>Delete your account</strong>
      </div>

      <div style={wrap}>
        <p style={{ fontSize: 16 }}>
          This page explains how to delete your <b>Instant Worker</b> account and the data linked to it.
          Instant Worker is run by Tokala Sarveswara Rao (sole proprietor), Visakhapatnam, Andhra Pradesh, India.
        </p>

        <h2 style={h2}>Option 1 — Delete it in the app</h2>
        <div style={box}>
          <ol style={{ margin: 0, paddingLeft: 20 }}>
            <li>Open the Instant Worker app (or <a href="https://www.instantworker.in" style={{ color: '#0EA371' }}>instantworker.in</a>) and log in.</li>
            <li>Open the menu.</li>
            <li>Tap <b>Delete my account</b>, type DELETE to confirm and send the request.</li>
          </ol>
          <p style={{ margin: '8px 0 0' }}>Our team reviews the request within <b>7 days</b>. Finish or close any active jobs and settle pending payments first.</p>
        </div>

        <h2 style={h2}>Option 2 — Ask us by email (if you cannot open the app)</h2>
        <div style={box}>
          <p style={{ margin: '0 0 8px' }}>Send an email to <a href={`mailto:${EMAIL}?subject=Delete%20my%20Instant%20Worker%20account`} style={{ color: '#0EA371', fontWeight: 700 }}>{EMAIL}</a> with:</p>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>the subject <b>Delete my Instant Worker account</b>,</li>
            <li>the mobile number of the account,</li>
            <li>your name as it appears in the app.</li>
          </ul>
          <p style={{ margin: '8px 0 0' }}>We may ask you to confirm that the number is yours before we delete anything.</p>
        </div>

        <h2 style={h2}>What happens to your data</h2>
        <div style={box}>
          <p style={{ margin: '0 0 8px' }}>Once your request is approved, your account is deleted, and in all cases within <b>30 days</b> of your request. This removes your profile, photo, skills, location, saved settings and push-notification token.</p>
          <p style={{ margin: '0 0 8px' }}>Some information is kept for a limited time, because the law or a dispute may need it:</p>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>Chat messages and voice messages: up to 12 months after the job ends.</li>
            <li>Records of jobs, work and payments: up to 3 years.</li>
            <li>Photo of an identity document you uploaded for verification: up to 90 days.</li>
            <li>Security and server logs: up to 90 days.</li>
          </ul>
          <p style={{ margin: '8px 0 0' }}>After that period, this information is deleted or made anonymous.</p>
        </div>

        <h2 style={h2}>Delete only some of your data</h2>
        <p>If you want us to delete only some data (for example, your messages) without deleting the account, email <a href={`mailto:${EMAIL}`} style={{ color: '#0EA371', fontWeight: 700 }}>{EMAIL}</a> and tell us what to remove.</p>

        <p style={{ marginTop: 34, fontSize: 14, color: '#64748B' }}>
          More details are in our <a href="/privacy" style={{ color: '#0EA371' }}>Privacy Policy</a>.
        </p>
      </div>
    </div>
  );
}