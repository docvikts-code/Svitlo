import { addDays, hhmm, intervals, nextTransition } from './core.js';

const known = value => [0, 1, 10].includes(value) ? value : null;
export function dayOverview(slots) {
  const values = Array.from({ length: 48 }, (_, i) => known(slots?.[i]));
  const ranges = intervals(values);
  const select = value => ranges.filter(item => item.value === value);
  const sum = list => list.reduce((minutes, item) => minutes + item.end - item.start, 0);
  const off = select(1), maybe = select(10), missing = select(null);
  return { ranges, off, maybe, missing, offMinutes: sum(off), maybeMinutes: sum(maybe), missingMinutes: sum(missing) };
}

export function periodDetails(days, date, minute) {
  const change = nextTransition(days, date, minute);
  if (!change) return null;
  const values = Array.from({ length: 96 }, (_, i) =>
    known(days?.[i < 48 ? date : addDays(date, 1)]?.slots?.[i % 48]));
  const index = Math.floor(minute / 30);
  let start = index;
  while (start > 0 && values[start - 1] === values[index]) start--;
  const end = minute + change.minutes;
  let nextEnd = end / 30 + 1;
  while (nextEnd < 96 && values[nextEnd] === change.state) nextEnd++;
  const nextStart = end >= 1440 ? `завтра ${change.time}` : change.time;
  const nextEndMinute = nextEnd * 30;
  const endClock = hhmm(nextEndMinute % 1440 || 1440);
  const nextEndLabel = end < 1440 && nextEndMinute > 1440 ? `завтра ${endClock}` : endClock;
  return { ...change, start: start * 30, end,
    progress: Math.max(0, Math.min(1, (minute - start * 30) / (end - start * 30))),
    next: { start: end, end: nextEndMinute, value: change.state, label: `${nextStart}–${nextEndLabel}` } };
}
