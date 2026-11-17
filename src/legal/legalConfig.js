// ═══════════════════════════════════════════════════════════════════════════
//  Business details used by the Terms and Privacy Policy.
//  Leave a value empty ('') and the document shows a "[… — to be added]" note instead.
// ═══════════════════════════════════════════════════════════════════════════
export const LEGAL = {
  // Bump `version` whenever the Terms or Privacy Policy change in a way users must accept again.
  version: '2026-11-17',
  effectiveDate: '17 November 2026',
  lastUpdated: '17 November 2026',
  website: 'https://instantworker.in',

  // ── Who you are ──
  legalName: 'Tokala Sarveswara Rao (sole proprietor), trading as Instant Worker',
  address: 'Main Road, Medivada, Ravikamatham, Visakhapatnam – 531025, Andhra Pradesh, India',
  supportEmail: 'support247instantworker@gmail.com',
  privacyEmail: 'support247instantworker@gmail.com',
  grievanceOfficer: 'Tokala Sarveswara Rao, Founder',

  // ── Subscription rules (NOT used while the Subscription is switched off; kept for later) ──
  refundDays: 7,
  noticeDays: 30,
  gstText: 'include',
  switchOffRule: 'we will stop further renewals and refund the unused portion of the period already paid',

  // ── How long you keep data. These are PROMISES to users:
  //    the app does not delete data automatically yet, so you must really do this (or change the numbers). ──
  deleteDays: 30,
  messagesRetention: '12 months after the job ends',
  recordsRetention: '3 years',
  idRetention: '90 days',
  logsRetention: '90 days',
};