import AsyncStorage from '@react-native-async-storage/async-storage';
import { Habit, StoredHabitsPayload } from '../types/habit';
import { HABIT_COLORS, VALID_HABIT_COLOR_SET } from '../theme/theme';
import { addDays, getTodayKey, normalizeCompletedDates } from '../utils/dates';

export const HABITS_STORAGE_KEY = '@habit_tracker_v1/habits';
export const STORAGE_SCHEMA_VERSION = 1;

export function createStarterHabits(todayKey: string = getTodayKey()): Habit[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: 'starter-drink-water',
      name: 'Drink Water',
      dailyTarget: 8,
      unit: 'glasses',
      color: HABIT_COLORS[0].hex, // Blue
      // 5 consecutive days ending today (active 5-day streak)
      completedDates: [
        addDays(todayKey, -4),
        addDays(todayKey, -3),
        addDays(todayKey, -2),
        addDays(todayKey, -1),
        todayKey,
      ],
      createdAt: nowIso,
    },
    {
      id: 'starter-morning-walk',
      name: 'Morning Walk',
      dailyTarget: 30,
      unit: 'mins',
      color: HABIT_COLORS[1].hex, // Emerald
      // 3 consecutive days ending yesterday (ready to check off today)
      completedDates: [
        addDays(todayKey, -3),
        addDays(todayKey, -2),
        addDays(todayKey, -1),
      ],
      createdAt: nowIso,
    },
    {
      id: 'starter-read-book',
      name: 'Read Book',
      dailyTarget: 20,
      unit: 'pages',
      color: HABIT_COLORS[2].hex, // Violet
      // Missed yesterday -> streak accurately reset to 0 days
      completedDates: [addDays(todayKey, -5), addDays(todayKey, -4), addDays(todayKey, -3)],
      createdAt: nowIso,
    },
  ];
}

function isValidHabit(value: unknown): value is Habit {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.name === 'string' &&
    candidate.name.trim().length > 0 &&
    typeof candidate.dailyTarget === 'number' &&
    Number.isFinite(candidate.dailyTarget) &&
    candidate.dailyTarget >= 1 &&
    typeof candidate.unit === 'string' &&
    typeof candidate.color === 'string' &&
    Array.isArray(candidate.completedDates) &&
    typeof candidate.createdAt === 'string'
  );
}

export function sanitizeStoredHabits(raw: unknown): Habit[] {
  let list: unknown[] = [];

  if (Array.isArray(raw)) {
    list = raw;
  } else if (raw && typeof raw === 'object') {
    const payload = raw as Record<string, unknown>;
    if (Array.isArray(payload.habits)) {
      list = payload.habits;
    }
  }

  const seenIds = new Set<string>();
  const sanitized: Habit[] = [];

  for (const item of list) {
    if (!isValidHabit(item)) {
      continue;
    }
    if (seenIds.has(item.id)) {
      continue;
    }
    seenIds.add(item.id);
    const color = VALID_HABIT_COLOR_SET.has(item.color.toUpperCase())
      ? item.color
      : HABIT_COLORS[0].hex;

    sanitized.push({
      id: item.id,
      name: item.name.trim(),
      dailyTarget: Math.round(item.dailyTarget),
      unit: item.unit.trim() || 'times',
      color,
      completedDates: normalizeCompletedDates(item.completedDates),
      createdAt: item.createdAt,
    });
  }

  return sanitized;
}

export async function loadHabitsFromStorage(): Promise<Habit[]> {
  const rawJson = await AsyncStorage.getItem(HABITS_STORAGE_KEY);

  // Seed starter habits ONLY on the very first launch (key does not exist yet).
  // If the user deletes all habits, an empty array is saved so they stay deleted.
  if (rawJson === null) {
    const starter = createStarterHabits();
    await saveHabitsToStorage(starter);
    return starter;
  }

  try {
    const parsed: unknown = JSON.parse(rawJson);
    return sanitizeStoredHabits(parsed);
  } catch {
    // Recover gracefully if stored payload is ever corrupted
    return [];
  }
}

export async function saveHabitsToStorage(habits: Habit[]): Promise<void> {
  const payload: StoredHabitsPayload = {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    habits,
  };
  await AsyncStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(payload));
}

export async function clearHabitsStorage(): Promise<void> {
  await AsyncStorage.removeItem(HABITS_STORAGE_KEY);
}
