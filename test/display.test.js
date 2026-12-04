import test from 'node:test';
import assert from 'node:assert/strict';
import { dayOverview, periodDetails } from '../src/display.js';
const date = '2026-12-04';
const slots = () => Array.from({ length: 48 }, (_, i) => i === 28 || i === 36 ? 10 : i >= 30 && i < 36 ? 1 : 0);

test('reference day keeps definite, possible and missing durations separate', () => {
  const summary = dayOverview(slots());
  assert.equal(summary.offMinutes, 180); assert.equal(summary.maybeMinutes, 60); assert.equal(summary.missingMinutes, 0);
  assert.deepEqual(summary.off, [{ start: 900, end: 1080, value: 1 }]);
  assert.deepEqual(summary.maybe, [{ start: 840, end: 870, value: 10 }, { start: 1080, end: 1110, value: 10 }]);
});
test('status progress and next interval follow real half-hour boundaries', () => {
  const days = { [date]: { slots: slots() } };
  const detail = periodDetails(days, date, 615);
  assert.equal(detail.minutes, 225); assert.equal(detail.time, '14:00');
  assert.ok(Math.abs(detail.progress - 615 / 840) < 1e-9);
  assert.deepEqual(detail.next, { start: 840, end: 870, value: 10, label: '14:00–14:30' });
  const possible = periodDetails(days, date, 855);
  assert.equal(possible.progress, .5); assert.equal(possible.minutes, 15);
  assert.deepEqual(possible.next, { start: 870, end: 900, value: 0, label: '14:30–15:00' });
});
test('unknown slots never establish progress or count as confirmed light', () => {
  const partial = slots(); partial[20] = null;
  assert.equal(periodDetails({ [date]: { slots: partial } }, date, 590), null);
  assert.equal(periodDetails({ [date]: { slots: partial } }, date, 615), null);
  assert.equal(dayOverview(partial).missingMinutes, 30);
  assert.equal(dayOverview([]).missingMinutes, 1440);
  assert.equal(periodDetails({}, date, 615), null);
});
test('next-interval labels cross midnight without swapping calendar dates', () => {
  const tomorrow = Array.from({ length: 48 }, (_, i) => i < 4 ? 1 : 0);
  const days = { [date]: { slots: Array(48).fill(0) }, '2026-12-05': { slots: tomorrow } };
  const detail = periodDetails(days, date, 1430);
  assert.equal(detail.minutes, 10);
  assert.deepEqual(detail.next, { start: 1440, end: 1560, value: 1, label: 'завтра 00:00–02:00' });
  delete days['2026-12-05']; assert.equal(periodDetails(days, date, 1430), null);
});
