import { Habit, HabitDraft, HabitValidationErrors } from '../types/habit';
import { VALID_HABIT_COLOR_SET } from '../theme/theme';

export const MAX_HABIT_NAME_LENGTH = 40;
export const MAX_UNIT_LENGTH = 20;
export const MAX_DAILY_TARGET = 999;

export function normalizeHabitName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function cleanDisplayName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function cleanUnit(unit: string): string {
  const trimmed = unit.trim().replace(/\s+/g, ' ');
  return trimmed.length > 0 ? trimmed : 'times';
}

export function validateHabitDraft(
  draft: HabitDraft,
  existingHabits: Habit[],
  editingHabitId?: string | null
): HabitValidationErrors {
  const errors: HabitValidationErrors = {};

  const trimmedName = cleanDisplayName(draft.name);
  if (trimmedName.length === 0) {
    errors.name = 'Please enter a habit name.';
  } else if (trimmedName.length > MAX_HABIT_NAME_LENGTH) {
    errors.name = `Habit name must be ${MAX_HABIT_NAME_LENGTH} characters or fewer.`;
  } else {
    const normalizedCandidate = normalizeHabitName(trimmedName);
    const duplicate = existingHabits.some(
      (habit) =>
        habit.id !== editingHabitId &&
        normalizeHabitName(habit.name) === normalizedCandidate
    );
    if (duplicate) {
      errors.name = 'A habit with this name already exists.';
    }
  }

  const trimmedTarget = draft.dailyTarget.trim();
  if (trimmedTarget.length === 0) {
    errors.dailyTarget = 'Please enter a daily target.';
  } else if (!/^\d+$/.test(trimmedTarget)) {
    errors.dailyTarget = 'Daily target must be a whole number.';
  } else {
    const numericTarget = Number(trimmedTarget);
    if (numericTarget < 1) {
      errors.dailyTarget = 'Daily target must be at least 1.';
    } else if (numericTarget > MAX_DAILY_TARGET) {
      errors.dailyTarget = `Daily target must be ${MAX_DAILY_TARGET} or fewer.`;
    }
  }

  if (draft.unit.trim().length > MAX_UNIT_LENGTH) {
    errors.unit = `Unit must be ${MAX_UNIT_LENGTH} characters or fewer.`;
  }

  if (!VALID_HABIT_COLOR_SET.has(draft.color.trim().toUpperCase())) {
    errors.color = 'Please select a colour for this habit.';
  }

  return errors;
}

export function hasValidationErrors(errors: HabitValidationErrors): boolean {
  return Object.values(errors).some(Boolean);
}

export function formatDailyTarget(dailyTarget: number, unit: string): string {
  const label = unit.trim() || 'times';
  if (dailyTarget === 1 && label === 'times') {
    return '1 time / day';
  }
  if (dailyTarget === 1 && label.endsWith('s') && label.length > 2) {
    return `1 ${label.slice(0, -1)} / day`;
  }
  return `${dailyTarget} ${label} / day`;
}
