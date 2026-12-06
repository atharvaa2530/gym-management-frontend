export function formatINR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function getDiscountedPrice(price, discount) {
  const p = Number(price || 0);
  const d = Number(discount || 0);
  return Math.round(p * (1 - d / 100));
}

export function daysBetween(startDateStr, endDateStr) {
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

export function addMonthsToDate(dateStr, months) {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  date.setMonth(date.getMonth() + Number(months || 1));
  return date.toISOString().slice(0, 10);
}

export function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function getCurrentTimeHHMM() {
  const now = new Date();
  return now.toTimeString().slice(0, 5);
}

export function computeStreakDays(attendanceRows, memberId) {
  const dates = Array.from(
    new Set(
      attendanceRows
        .filter((row) => row.member_id === memberId)
        .map((row) => row.visit_date)
    )
  ).sort((a, b) => (a > b ? -1 : 1));

  if (dates.length === 0) return 0;
  let streak = 1;
  for (let i = 0; i < dates.length - 1; i++) {
    const gap = Math.abs(daysBetween(dates[i + 1], dates[i]));
    if (gap <= 2) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}
