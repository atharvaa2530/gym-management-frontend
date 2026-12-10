export function downloadCSV(filename, rows) {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (value) => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadEventICS(eventItem, trainerName) {
  const dateCompact = String(eventItem.event_date || '2026-12-14').replace(/-/g, '');
  const timeCompact = String(eventItem.start_time || '09:00').replace(':', '') + '00';
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//FORGE HOUSE//CLUB EVENTS//EN',
    'BEGIN:VEVENT',
    `UID:forge-event-${eventItem.event_id}@forgehouse.club`,
    `DTSTART:${dateCompact}T${timeCompact}`,
    `SUMMARY:FORGE HOUSE - ${eventItem.title}`,
    `DESCRIPTION:${(eventItem.description || '').replace(/\n/g, ' ')} Coach: ${trainerName}`,
    `LOCATION:FORGE HOUSE - ${eventItem.floor_area || 'Main Floor'}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `forge-house-${eventItem.event_id}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function downloadPaymentReceipt({ payment, member, plan }) {
  const safeId = escapeHtml(payment.payment_id);
  const safeDate = escapeHtml(payment.pay_date);
  const safeMember = escapeHtml(member?.full_name || 'Demo Member');
  const safeMemberId = escapeHtml(payment.member_id);
  const safePlan = escapeHtml(plan?.plan_name || 'Membership');
  const safeMode = escapeHtml(payment.pay_mode);
  const safeStatus = escapeHtml(String(payment.status || '').toUpperCase());
  const safeAmount = escapeHtml(Number(payment.amount || 0).toLocaleString('en-IN'));

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>FORGE HOUSE Receipt #${safeId}</title>
<style>
  body { font-family: system-ui, sans-serif; background: #0E0F0D; color: #F4F1E8; padding: 40px; }
  .card { max-width: 560px; margin: 0 auto; border: 1px solid #333; border-radius: 20px; padding: 32px; background: #161814; }
  .badge { display: inline-block; background: #D4FF3F; color: #0E0F0D; font-weight: 700; font-size: 12px; padding: 4px 12px; border-radius: 999px; }
  h1 { margin: 16px 0 4px; letter-spacing: 1px; }
  table { width: 100%; border-collapse: collapse; margin-top: 24px; }
  td { padding: 10px 0; border-bottom: 1px solid #2A2C26; font-size: 14px; }
  td:last-child { text-align: right; font-weight: 600; }
</style>
</head>
<body>
  <div class="card">
    <span class="badge">FORGE HOUSE // RECEIPT</span>
    <h1>Payment #${safeId}</h1>
    <p style="color:#A6A296;margin:0;">Issued ${safeDate}</p>
    <table>
      <tr><td>Member</td><td>${safeMember} (#${safeMemberId})</td></tr>
      <tr><td>Plan</td><td>${safePlan}</td></tr>
      <tr><td>Mode</td><td>${safeMode}</td></tr>
      <tr><td>Status</td><td>${safeStatus}</td></tr>
      <tr><td>Total Paid</td><td style="color:#D4FF3F;">INR ${safeAmount}</td></tr>
    </table>
    <p style="margin-top:24px;font-size:12px;color:#A6A296;">Receipt generated locally by FORGE HOUSE client app. No real financial details stored.</p>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `forge-house-receipt-${payment.payment_id}.html`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
