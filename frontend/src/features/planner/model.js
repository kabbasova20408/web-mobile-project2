// Bonus 1: pure planning rules. A plan is { at: ISO time, minutes: estimated duration }.
const MINUTE = 60000;

export const isPlannable = (t, userId, now = Date.now()) =>
  t.consumerId === userId && ['confirmed', 'in_progress'].includes(t.status) &&
  Date.parse(t.listingSnapshot.endAt) > now;

export function planRows(reservations, plans) {
  const rows = reservations.map((t) => {
    const plan = plans[t.id];
    if (!plan) return { t, plan: null, outside: false, conflicts: [] };
    const start = Date.parse(plan.at);
    const end = start + plan.minutes * MINUTE;
    const { startAt, endAt } = t.listingSnapshot;
    return { t, plan, start, end, outside: start < Date.parse(startAt) || end > Date.parse(endAt), conflicts: [] };
  });
  // Only planned times can conflict; overlapping pickup windows alone do not.
  for (const a of rows) {
    for (const b of rows) {
      if (a !== b && a.plan && b.plan && a.start < b.end && b.start < a.end) a.conflicts.push(b.t.listingSnapshot.title);
    }
  }
  return rows.sort((a, b) => (a.start ?? Infinity) - (b.start ?? Infinity));
}
