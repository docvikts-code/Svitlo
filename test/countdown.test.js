import test from 'node:test';
import assert from 'node:assert/strict';
import { nextTransition } from '../src/core.js';

const date = '2026-12-02';
test('countdown covers power, possible and definite outage transitions in minutes', () => {
  const slots = Array.from({ length: 48 }, (_, i) => i < 26 ? 0 : i === 26 ? 10 : i < 36 ? 1 : 0);
  const days = { [date]: { slots } };
  assert.deepEqual(nextTransition(days, date, 728), { minutes: 52, time: '13:00', tomorrow: false, state: 10 });
  assert.deepEqual(nextTransition(days, date, 790), { minutes: 20, time: '13:30', tomorrow: false, state: 1 });
  assert.deepEqual(nextTransition(days, date, 1079), { minutes: 1, time: '18:00', tomorrow: false, state: 0 });
});
test('countdown crosses midnight only when a published next day confirms the change', () => {
  const days = { [date]: { slots: Array(48).fill(0) }, '2026-12-03': { slots: Array(48).fill(1) } };
  assert.deepEqual(nextTransition(days, date, 1430), { minutes: 10, time: '00:00', tomorrow: true, state: 1 });
  delete days['2026-12-03'];
  assert.equal(nextTransition(days, date, 1430), null);
});
test('countdown never skips missing data or invents the end of a constant schedule', () => {
  const slots = Array(48).fill(0); slots[26] = null; slots[27] = 1;
  assert.equal(nextTransition({ [date]: { slots } }, date, 728), null);
  assert.equal(nextTransition({ [date]: { slots } }, date, 790), null);
  assert.equal(nextTransition({}, date, 100), null);
  assert.equal(nextTransition({ [date]: { slots: Array(48).fill(0) }, '2026-12-03': { slots: Array(48).fill(0) } }, date, 100), null);
});
