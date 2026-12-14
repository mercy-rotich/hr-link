// One date rule across the app: business dates are "YYYY-MM-DD" (Africa/Nairobi),
// shown as "14 Dec 2026". Months (periods) are "YYYY-MM", shown as "December 2026".
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Kenyan public holidays used to count leave days (weekends are also excluded).
const PUBLIC_HOLIDAYS = new Set([
  "2026-01-01", "2026-04-03", "2026-04-06", "2026-05-01", "2026-06-01", "2026-10-10", "2026-10-20", "2026-12-12", "2026-12-25", "2026-12-26",
  "2027-01-01", "2027-03-26", "2027-03-29", "2027-05-01", "2027-06-01", "2027-10-10", "2027-10-20", "2027-12-12", "2027-12-25", "2027-12-26",
]);

function toUTC(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toISO(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function todayISO() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi" }).format(new Date());
}

export function currentPeriod() {
  return todayISO().slice(0, 7);
}

export function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function formatDateTime(iso: string | null | undefined) {
  if (!iso) return "—";
  const time = iso.length > 10 ? iso.slice(11, 16) : "";
  return time ? `${formatDate(iso)}, ${time}` : formatDate(iso);
}

export function formatPeriod(period: string) {
  const [y, m] = period.split("-").map(Number);
  return `${MONTHS_LONG[m - 1]} ${y}`;
}

export function formatPeriodShort(period: string) {
  const [y, m] = period.split("-").map(Number);
  return `${MONTHS[m - 1]} ${String(y).slice(2)}`;
}

export function addDays(iso: string, days: number) {
  const d = toUTC(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return toISO(d);
}

export function addMonths(period: string, months: number) {
  const [y, m] = period.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + months, 1));
  return toISO(d).slice(0, 7);
}

/** Counts leave days between two dates inclusive, skipping weekends and public holidays. */
export function workingDaysBetween(start: string, end: string) {
  let count = 0;
  for (let d = toUTC(start); d <= toUTC(end); d.setUTCDate(d.getUTCDate() + 1)) {
    const day = d.getUTCDay();
    if (day !== 0 && day !== 6 && !PUBLIC_HOLIDAYS.has(toISO(d))) count++;
  }
  return count;
}

export function yearsBetween(fromIso: string, toIso: string) {
  const a = toUTC(fromIso), b = toUTC(toIso);
  let years = b.getUTCFullYear() - a.getUTCFullYear();
  if (b.getUTCMonth() < a.getUTCMonth() || (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())) years--;
  return years;
}

/** Counts calendar days between two dates inclusive (used for maternity and paternity leave). */
export function calendarDaysBetween(start: string, end: string) {
  return Math.round((toUTC(end).getTime() - toUTC(start).getTime()) / 86_400_000) + 1;
}

/** Leave days for a request: calendar days or working days, depending on the leave type. */
export function leaveDays(start: string, end: string, calendar: boolean) {
  if (end < start) return 0;
  return calendar ? calendarDaysBetween(start, end) : workingDaysBetween(start, end);
}
