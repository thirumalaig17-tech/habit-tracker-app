const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function isValidDateKey(value: string): boolean {
  if (!DATE_KEY_PATTERN.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

/**
 * Formats a Date into a local YYYY-MM-DD key without UTC timezone drift.
 */
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getTodayKey(now: Date = new Date()): string {
  return toDateKey(now);
}

export function addDays(dateKey: string, delta: number): string {
  const base = parseDateKey(dateKey);
  const shifted = new Date(base.getFullYear(), base.getMonth(), base.getDate() + delta);
  return toDateKey(shifted);
}

/**
 * Returns `count` consecutive YYYY-MM-DD keys ending on `endDateKey` (oldest -> newest).
 */
export function getLastNDays(endDateKey: string, count = 7): string[] {
  const days: string[] = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    days.push(addDays(endDateKey, -offset));
  }
  return days;
}

export function getShortDayLabel(dateKey: string): string {
  return SHORT_DAYS[parseDateKey(dateKey).getDay()];
}

export function getSingleDayLetter(dateKey: string): string {
  return getShortDayLabel(dateKey).charAt(0);
}

export function getDayNumber(dateKey: string): number {
  return parseDateKey(dateKey).getDate();
}

export function formatDisplayDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  const dayName = SHORT_DAYS[date.getDay()];
  const monthName = SHORT_MONTHS[date.getMonth()];
  return `${dayName}, ${monthName} ${date.getDate()}`;
}

export function normalizeCompletedDates(dates: string[]): string[] {
  const unique = new Set<string>();
  for (const date of dates) {
    if (typeof date === 'string' && isValidDateKey(date)) {
      unique.add(date);
    }
  }
  return Array.from(unique).sort();
}
