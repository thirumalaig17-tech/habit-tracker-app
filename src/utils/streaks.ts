import { DayStatus } from '../types/habit';
import {
  addDays,
  getDayNumber,
  getLastNDays,
  getShortDayLabel,
  getSingleDayLetter,
  normalizeCompletedDates,
} from './dates';

/**
 * Calculates the active streak of consecutive completed days.
 *
 * Rules:
 * - If today is completed, count backwards starting from today.
 * - If today is not yet completed, keep yesterday's streak alive until midnight.
 * - If neither today nor yesterday is completed, a day was missed so the streak resets to 0.
 */
export function getCurrentStreak(completedDates: string[], todayKey: string): number {
  const completedSet = new Set(normalizeCompletedDates(completedDates));
  const yesterdayKey = addDays(todayKey, -1);

  let cursor: string;
  if (completedSet.has(todayKey)) {
    cursor = todayKey;
  } else if (completedSet.has(yesterdayKey)) {
    cursor = yesterdayKey;
  } else {
    return 0;
  }

  let streak = 0;
  while (completedSet.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

/**
 * Calculates the longest consecutive run ever recorded for a habit.
 */
export function getLongestStreak(completedDates: string[]): number {
  const sorted = normalizeCompletedDates(completedDates);
  if (sorted.length === 0) {
    return 0;
  }

  let longest = 1;
  let running = 1;

  for (let i = 1; i < sorted.length; i += 1) {
    if (addDays(sorted[i - 1], 1) === sorted[i]) {
      running += 1;
      if (running > longest) {
        longest = running;
      }
    } else {
      running = 1;
    }
  }

  return longest;
}

/**
 * Builds the rolling 7-day status array ending on `todayKey` (oldest -> newest).
 */
export function getWeeklyStatus(completedDates: string[], todayKey: string): DayStatus[] {
  const completedSet = new Set(normalizeCompletedDates(completedDates));
  const lastSeven = getLastNDays(todayKey, 7);

  return lastSeven.map((dateKey) => ({
    dateKey,
    dayLabel: getShortDayLabel(dateKey),
    dayLetter: getSingleDayLetter(dateKey),
    dayNumber: getDayNumber(dateKey),
    isToday: dateKey === todayKey,
    completed: completedSet.has(dateKey),
  }));
}

export function getWeeklyCompletedCount(completedDates: string[], todayKey: string): number {
  return getWeeklyStatus(completedDates, todayKey).filter((day) => day.completed).length;
}

export function toggleDateInList(completedDates: string[], dateKey: string): string[] {
  const set = new Set(normalizeCompletedDates(completedDates));
  if (set.has(dateKey)) {
    set.delete(dateKey);
  } else {
    set.add(dateKey);
  }
  return Array.from(set).sort();
}

export function formatStreakLabel(streak: number): string {
  return streak === 1 ? '1 day' : `${streak} days`;
}
