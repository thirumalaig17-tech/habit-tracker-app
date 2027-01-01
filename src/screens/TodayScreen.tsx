import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useHabits } from '../context/HabitsContext';
import { Habit, HabitDraft } from '../types/habit';
import { theme } from '../theme/theme';
import { formatDisplayDate } from '../utils/dates';
import { getCurrentStreak } from '../utils/streaks';
import { SummaryBanner } from '../components/SummaryBanner';
import { HabitCard } from '../components/HabitCard';
import { HabitFormModal } from '../components/HabitFormModal';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal';
import { EmptyState } from '../components/EmptyState';

export function TodayScreen() {
  const {
    habits,
    todayKey,
    isLoading,
    storageError,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleHabitDate,
    toggleHabitToday,
  } = useHabits();

  const [formVisible, setFormVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null);

  const stats = useMemo(() => {
    const completedToday = habits.filter((h) => h.completedDates.includes(todayKey)).length;
    const bestActiveStreak = habits.reduce(
      (best, h) => Math.max(best, getCurrentStreak(h.completedDates, todayKey)),
      0
    );
    return { completedToday, bestActiveStreak };
  }, [habits, todayKey]);

  const openAddModal = () => {
    setEditingHabit(null);
    setFormVisible(true);
  };

  const openEditModal = (habit: Habit) => {
    setEditingHabit(habit);
    setFormVisible(true);
  };

  const handleSubmitForm = async (draft: HabitDraft) => {
    if (editingHabit) {
      await updateHabit(editingHabit.id, draft);
    } else {
      await addHabit(draft);
    }
  };

  const handleConfirmDelete = async (habitId: string) => {
    setHabitToDelete(null);
    await deleteHabit(habitId);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.dateLabel}>{formatDisplayDate(todayKey)}</Text>
          <Text style={styles.title}>Habit Tracker</Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={openAddModal}
          accessibilityRole="button"
          accessibilityLabel="Add habit"
        >
          <Ionicons name="add" size={22} color={theme.colors.white} />
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
      </View>

      {storageError ? (
        <View style={styles.errorBanner} accessibilityRole="alert">
          <Ionicons name="warning-outline" size={16} color={theme.colors.danger} />
          <Text style={styles.errorBannerText}>{storageError}</Text>
        </View>
      ) : null}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Loading saved habits...</Text>
          </View>
        ) : habits.length === 0 ? (
          <EmptyState onAddPress={openAddModal} />
        ) : (
          <>
            <SummaryBanner
              completedToday={stats.completedToday}
              totalHabits={habits.length}
              bestActiveStreak={stats.bestActiveStreak}
            />

            <Text style={styles.sectionTitle}>Daily Habits ({habits.length})</Text>

            {habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                todayKey={todayKey}
                onToggleToday={toggleHabitToday}
                onToggleDate={toggleHabitDate}
                onEdit={openEditModal}
                onDelete={setHabitToDelete}
              />
            ))}
          </>
        )}
      </ScrollView>

      <HabitFormModal
        visible={formVisible}
        editingHabit={editingHabit}
        existingHabits={habits}
        onClose={() => setFormVisible(false)}
        onSubmit={handleSubmitForm}
      />

      <ConfirmDeleteModal
        habit={habitToDelete}
        onCancel={() => setHabitToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    gap: theme.spacing.md,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  dateLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: 2,
  },
  title: {
    ...theme.typography.title,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: theme.radius.pill,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.white,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.dangerSoft,
    borderWidth: 1,
    borderColor: theme.colors.danger,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.danger,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  sectionTitle: {
    ...theme.typography.sectionTitle,
    marginBottom: theme.spacing.md,
  },
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    gap: theme.spacing.md,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.textMuted,
  },
});
