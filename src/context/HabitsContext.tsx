import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { Habit, HabitDraft } from '../types/habit';
import { getTodayKey } from '../utils/dates';
import { toggleDateInList } from '../utils/streaks';
import { cleanDisplayName, cleanUnit } from '../utils/validation';
import { loadHabitsFromStorage, saveHabitsToStorage } from '../storage/habitStorage';

interface HabitsContextValue {
  habits: Habit[];
  todayKey: string;
  isLoading: boolean;
  storageError: string | null;
  addHabit: (draft: HabitDraft) => Promise<Habit>;
  updateHabit: (habitId: string, draft: HabitDraft) => Promise<void>;
  deleteHabit: (habitId: string) => Promise<void>;
  toggleHabitDate: (habitId: string, dateKey: string) => Promise<void>;
  toggleHabitToday: (habitId: string) => Promise<void>;
}

const HabitsContext = createContext<HabitsContextValue | undefined>(undefined);

function generateHabitId(): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `habit-${Date.now()}-${randomPart}`;
}

export function HabitsProvider({ children }: { children: React.ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [todayKey, setTodayKey] = useState<string>(() => getTodayKey());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [storageError, setStorageError] = useState<string | null>(null);
  const habitsRef = useRef<Habit[]>([]);
  habitsRef.current = habits;

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const loaded = await loadHabitsFromStorage();
        if (active) {
          setHabits(loaded);
          habitsRef.current = loaded;
          setStorageError(null);
        }
      } catch {
        if (active) {
          setStorageError('Could not load saved habits from local storage.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Refresh todayKey whenever the app returns to foreground (handles midnight rollover)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        const latestKey = getTodayKey();
        setTodayKey((prev) => (prev === latestKey ? prev : latestKey));
      }
    });
    return () => subscription.remove();
  }, []);

  const persistNext = useCallback(async (nextHabits: Habit[]) => {
    setHabits(nextHabits);
    habitsRef.current = nextHabits;
    try {
      await saveHabitsToStorage(nextHabits);
      setStorageError(null);
    } catch {
      setStorageError('Could not save changes to local storage.');
    }
  }, []);

  const addHabit = useCallback(
    async (draft: HabitDraft): Promise<Habit> => {
      const newHabit: Habit = {
        id: generateHabitId(),
        name: cleanDisplayName(draft.name),
        dailyTarget: Number(draft.dailyTarget.trim()),
        unit: cleanUnit(draft.unit),
        color: draft.color.toUpperCase(),
        completedDates: [],
        createdAt: new Date().toISOString(),
      };
      const next = [newHabit, ...habitsRef.current];
      await persistNext(next);
      return newHabit;
    },
    [persistNext]
  );

  const updateHabit = useCallback(
    async (habitId: string, draft: HabitDraft): Promise<void> => {
      const next = habitsRef.current.map((habit) => {
        if (habit.id !== habitId) {
          return habit;
        }
        return {
          ...habit,
          name: cleanDisplayName(draft.name),
          dailyTarget: Number(draft.dailyTarget.trim()),
          unit: cleanUnit(draft.unit),
          color: draft.color.toUpperCase(),
        };
      });
      await persistNext(next);
    },
    [persistNext]
  );

  const deleteHabit = useCallback(
    async (habitId: string): Promise<void> => {
      const next = habitsRef.current.filter((habit) => habit.id !== habitId);
      await persistNext(next);
    },
    [persistNext]
  );

  const toggleHabitDate = useCallback(
    async (habitId: string, dateKey: string): Promise<void> => {
      const next = habitsRef.current.map((habit) => {
        if (habit.id !== habitId) {
          return habit;
        }
        return {
          ...habit,
          completedDates: toggleDateInList(habit.completedDates, dateKey),
        };
      });
      await persistNext(next);
    },
    [persistNext]
  );

  const toggleHabitToday = useCallback(
    async (habitId: string): Promise<void> => {
      await toggleHabitDate(habitId, todayKey);
    },
    [todayKey, toggleHabitDate]
  );

  const value = useMemo<HabitsContextValue>(
    () => ({
      habits,
      todayKey,
      isLoading,
      storageError,
      addHabit,
      updateHabit,
      deleteHabit,
      toggleHabitDate,
      toggleHabitToday,
    }),
    [
      habits,
      todayKey,
      isLoading,
      storageError,
      addHabit,
      updateHabit,
      deleteHabit,
      toggleHabitDate,
      toggleHabitToday,
    ]
  );

  return <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>;
}

export function useHabits(): HabitsContextValue {
  const ctx = useContext(HabitsContext);
  if (!ctx) {
    throw new Error('useHabits must be used inside a HabitsProvider');
  }
  return ctx;
}
