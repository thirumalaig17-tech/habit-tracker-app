import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { addDays, getLastNDays, normalizeCompletedDates } = require('../dist-tests/utils/dates.js');
const {
  getCurrentStreak,
  getLongestStreak,
  getWeeklyCompletedCount,
  getWeeklyStatus,
  toggleDateInList,
} = require('../dist-tests/utils/streaks.js');
const {
  hasValidationErrors,
  validateHabitDraft,
} = require('../dist-tests/utils/validation.js');

test('addDays handles month, year, and leap-year boundaries', () => {
  assert.equal(addDays('2024-02-28', 1), '2024-02-29');
  assert.equal(addDays('2024-02-29', 1), '2024-03-01');
  assert.equal(addDays('2025-02-28', 1), '2025-03-01');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-01-01', -1), '2026-12-31');
});

test('getCurrentStreak counts consecutive days ending today', () => {
  const dates = ['2027-01-01', '2026-12-31', '2026-12-30', '2026-12-29', '2026-12-28'];
  assert.equal(getCurrentStreak(dates, '2027-01-01'), 5);
});

test('getCurrentStreak keeps streak alive when yesterday is done and today is pending', () => {
  const dates = ['2026-12-29', '2026-12-30', '2026-12-31'];
  assert.equal(getCurrentStreak(dates, '2027-01-01'), 3);
});

test('getCurrentStreak resets to 0 after a missed day', () => {
  const dates = ['2026-12-28', '2026-12-29', '2026-12-30'];
  assert.equal(getCurrentStreak(dates, '2027-01-01'), 0);
});

test('getCurrentStreak stops at a missed gap when today is done', () => {
  const dates = ['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-31', '2027-01-01'];
  assert.equal(getCurrentStreak(dates, '2027-01-01'), 2);
});

test('getLongestStreak handles unsorted and duplicate entries', () => {
  const dates = [
    '2026-12-03',
    '2026-12-01',
    '2026-12-02',
    '2026-12-02',
    '2026-12-05',
    '2026-12-06',
    '2026-12-07',
    '2026-12-08',
    'invalid-date',
  ];
  assert.equal(getLongestStreak(dates), 4);
  assert.deepEqual(normalizeCompletedDates(['2026-12-02', '2026-12-01', '2026-12-02']), [
    '2026-12-01',
    '2026-12-02',
  ]);
});

test('getWeeklyStatus returns exactly 7 ordered days ending today', () => {
  const days = getLastNDays('2027-01-01', 7);
  assert.equal(days.length, 7);
  assert.equal(days[0], '2026-12-26');
  assert.equal(days[6], '2027-01-01');

  const status = getWeeklyStatus(['2026-12-26', '2026-12-31', '2027-01-01'], '2027-01-01');
  assert.equal(status.length, 7);
  assert.equal(status[0].completed, true);
  assert.equal(status[1].completed, false);
  assert.equal(status[5].completed, true);
  assert.equal(status[6].completed, true);
  assert.equal(status[6].isToday, true);
  assert.equal(getWeeklyCompletedCount(['2026-12-26', '2026-12-31', '2027-01-01'], '2027-01-01'), 3);
});

test('toggleDateInList adds and removes cleanly', () => {
  const added = toggleDateInList(['2026-12-31'], '2027-01-01');
  assert.deepEqual(added, ['2026-12-31', '2027-01-01']);
  const removed = toggleDateInList(added, '2026-12-31');
  assert.deepEqual(removed, ['2027-01-01']);
});

test('validateHabitDraft blocks empty and duplicate names and invalid targets', () => {
  const existing = [
    {
      id: 'h1',
      name: 'Drink Water',
      dailyTarget: 8,
      unit: 'glasses',
      color: '#2563EB',
      completedDates: [],
      createdAt: '2027-01-01T00:00:00.000Z',
    },
    {
      id: 'h2',
      name: 'Morning Walk',
      dailyTarget: 30,
      unit: 'mins',
      color: '#16A34A',
      completedDates: [],
      createdAt: '2027-01-01T00:00:00.000Z',
    },
  ];

  // Empty / whitespace name
  const emptyErr = validateHabitDraft(
    { name: '   ', dailyTarget: '5', unit: 'mins', color: '#2563EB' },
    existing
  );
  assert.equal(hasValidationErrors(emptyErr), true);
  assert.match(emptyErr.name ?? '', /enter a habit name/i);

  // Case-insensitive + extra-space duplicate name
  const dupErr = validateHabitDraft(
    { name: '  drink   WATER ', dailyTarget: '8', unit: 'glasses', color: '#2563EB' },
    existing
  );
  assert.equal(hasValidationErrors(dupErr), true);
  assert.match(dupErr.name ?? '', /already exists/i);

  // Editing same habit keeps its own name valid
  const selfEditErr = validateHabitDraft(
    { name: 'Drink Water', dailyTarget: '10', unit: 'glasses', color: '#7C3AED' },
    existing,
    'h1'
  );
  assert.equal(hasValidationErrors(selfEditErr), false);

  // Editing to match another habit is rejected
  const renameDupErr = validateHabitDraft(
    { name: 'morning walk', dailyTarget: '10', unit: 'glasses', color: '#7C3AED' },
    existing,
    'h1'
  );
  assert.match(renameDupErr.name ?? '', /already exists/i);

  // Invalid daily target
  const zeroErr = validateHabitDraft(
    { name: 'Stretch', dailyTarget: '0', unit: 'mins', color: '#2563EB' },
    existing
  );
  assert.match(zeroErr.dailyTarget ?? '', /at least 1/i);

  const nonIntErr = validateHabitDraft(
    { name: 'Stretch', dailyTarget: '2.5', unit: 'mins', color: '#2563EB' },
    existing
  );
  assert.match(nonIntErr.dailyTarget ?? '', /whole number/i);

  // Invalid colour
  const colorErr = validateHabitDraft(
    { name: 'Stretch', dailyTarget: '10', unit: 'mins', color: '#123456' },
    existing
  );
  assert.match(colorErr.color ?? '', /colour/i);
});
