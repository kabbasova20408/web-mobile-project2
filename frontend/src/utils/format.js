// Money is integer qəpik in the API; AZN = qəpik / 100.
export const money = (q) => `${((q ?? 0) / 100).toFixed(2)} AZN`;
export const toQepik = (azn) => Math.round(parseFloat(azn) * 100);
export const toAznInput = (q) => (q / 100).toFixed(2);
export const isMoneyInput = (s) => /^\d+(\.\d{1,2})?$/.test(String(s).trim());

export const discountPct = (original, price) => (original > 0 ? Math.round(((original - price) / original) * 1000) / 10 : 0);

const TZ = 'Asia/Baku';
const dateFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, dateStyle: 'medium' });
const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, timeStyle: 'short', hourCycle: 'h23' });
export const fmtDate = (iso) => dateFmt.format(new Date(iso));
export const fmtTime = (iso) => timeFmt.format(new Date(iso));
export const fmtDateTime = (iso) => `${fmtDate(iso)}, ${fmtTime(iso)}`;
export const fmtWindow = (s, e) => (!s || !e ? '—' : `${fmtDate(s)} · ${fmtTime(s)}–${fmtTime(e)}`);

export function toInputValue(iso) {
  if (!iso) return '';
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(new Date(iso)).map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
export const fromInputValue = (v) => (v ? new Date(`${v}:00+04:00`).toISOString() : '');

export const STATUS_LABEL = {
  pending: 'Requested', confirmed: 'Approved', in_progress: 'Ready for pickup',
  completed: 'Collected', rejected: 'Rejected', withdrawn: 'Withdrawn', cancelled: 'Cancelled',
};
export const TERMINAL = ['rejected', 'withdrawn', 'cancelled', 'completed'];

export function listingState(l) {
  if (l.status === 'archived') return { key: 'archived', label: 'Archived', ok: false };
  if (l.status === 'inactive') return { key: 'inactive', label: 'Inactive', ok: false };
  if (l.expired) return { key: 'expired', label: 'Expired', ok: false };
  if (l.availableQuantity <= 0) return { key: 'soldout', label: 'Sold out', ok: false };
  if (l.requestable === false) return { key: 'unavailable', label: 'Unavailable', ok: false };
  return { key: 'available', label: `${l.availableQuantity} left`, ok: true };
}

const REASONS = {
  LISTING_INACTIVE: 'This listing is not active.',
  AVAILABILITY_INACTIVE: 'This pickup window is not active.',
  AVAILABILITY_EXPIRED: 'The pickup window has already ended.',
  INSUFFICIENT_CAPACITY: 'Not enough packages are left.',
  SCHEDULE_CONFLICT: 'This conflicts with another schedule.',
};
export const reasonText = (code) => REASONS[code] ?? 'This request cannot be booked.';

export function errorText(e) {
  if (!e) return '';
  if (e.code === 'INSUFFICIENT_CAPACITY' && e.details?.availableQuantity !== undefined) {
    return `Not enough packages left (requested ${e.details.requestedQuantity}, available ${e.details.availableQuantity}).`;
  }
  if (e.code === 'VALIDATION_ERROR' && e.details) return `Invalid input: ${Object.keys(e.details).join(', ')}.`;
  if (REASONS[e.code]) return REASONS[e.code];
  return e.message || 'Something went wrong.';
}
