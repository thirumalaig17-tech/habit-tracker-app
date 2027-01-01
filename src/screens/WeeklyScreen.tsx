import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useHabits } from '../context/HabitsContext';
import { getSoftColor, theme } from '../theme/theme';
import { getLastNDays, getShortDayLabel, getDayNumber } from '../utils/dates';
import {
  formatStreakLabel,
  getCurrentStreak,
  getWeeklyCompletedCount,
  getWeeklyStatus,
} from '../utils/streaks';

export function WeeklyScreen() {
  const { habits, todayKey, toggleHabitDate } = useHabits();

  const weekHeaders = useMemo(() => {
    return getLastNDays(todayKey, 7).map((dateKey) => ({
      dateKey,
      dayLabel: getShortDayLabel(dateKey),
      dayNumber: getDayNumber(dateKey),
      isToday: dateKey === todayKey,
    }));
  }, [todayKey]);

  const weeklyStats = useMemo(() => {
    const totalPossible = habits.length * 7;
    const totalCompleted = habits.reduce(
      (sum, habit) => sum + getWeeklyCompletedCount(habit.completedDates, todayKey),
      0
    );
    const completionRate =
      totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;
    return { totalCompleted, totalPossible, completionRate };
  }, [habits, todayKey]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Last 7 Days</Text>
        <Text style={styles.title}>Weekly View</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.summaryCard, theme.shadow.card]}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{weeklyStats.completionRate}%</Text>
            <Text style={styles.statLabel}>Weekly Rate</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statBox}>
            <Text style={styles.statValue}>
              {weeklyStats.totalCompleted}/{weeklyStats.totalPossible}
            </Text>
            <Text style={styles.statLabel}>Check-ins</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{habits.length}</Text>
            <Text style={styles.statLabel}>Habits</Text>
          </View>
        </View>

        {habits.length === 0 ? (
          <View style={[styles.emptyCard, theme.shadow.card]}>
            <Ionicons name="calendar-outline" size={40} color={theme.colors.textMuted} />
            <Text style={styles.emptyTitle}>No weekly data yet</Text>
            <Text style={styles.emptySubtitle}>
              Add habits on the Today tab to see your 7-day completion tracker here.
            </Text>
          </View>
        ) : (
          <View style={[styles.gridCard, theme.shadow.card]}>
            <View style={styles.dayHeaderRow}>
              <Text style={styles.dayHeaderHint}>Tap any day to mark done or missed</Text>
              <View style={styles.daysHeaderCells}>
                {weekHeaders.map((day) => (
                  <View
                    key={day.dateKey}
                    style={[
                      styles.headerDayPill,
                      day.isToday && styles.headerDayPillToday,
                    ]}
                  >
                    <Text
                      style={[
                        styles.headerDayLabel,
                        day.isToday && styles.headerDayLabelToday,
                      ]}
                    >
                      {day.dayLabel}
                    </Text>
                    <Text
                      style={[
                        styles.headerDayNumber,
                        day.isToday && styles.headerDayLabelToday,
                      ]}
                    >
                      {day.dayNumber}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {habits.map((habit, index) => {
              const days = getWeeklyStatus(habit.completedDates, todayKey);
              const doneCount = days.filter((d) => d.completed).length;
              const currentStreak = getCurrentStreak(habit.completedDates, todayKey);
              const softBg = getSoftColor(habit.color);

              return (
                <View
                  key={habit.id}
                  style={[
                    styles.habitRow,
                    index < habits.length - 1 && styles.habitRowBorder,
                  ]}
                >
                  <View style={styles.habitMetaRow}>
                    <View style={styles.nameWithDot}>
                      <View
                        style={[styles.colorDot, { backgroundColor: habit.color }]}
                      />
                      <Text
                        style={styles.habitName}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        {habit.name}
                      </Text>
                    </View>

                    <View style={styles.metaBadges}>
                      <View style={[styles.ratioPill, { backgroundColor: softBg }]}>
                        <Text style={[styles.ratioText, { color: habit.color }]}>
                          {doneCount}/7
                        </Text>
                      </View>
                      <View style={styles.streakMini}>
                        <Ionicons
                          name={currentStreak > 0 ? 'flame' : 'flame-outline'}
                          size={13}
                          color={
                            currentStreak > 0
                              ? theme.colors.streak
                              : theme.colors.textMuted
                          }
                        />
                        <Text
                          style={[
                            styles.streakMiniText,
                            currentStreak > 0 && { color: theme.colors.streak },
                          ]}
                        >
                          {formatStreakLabel(currentStreak)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.cellsRow}>
                    {days.map((day) => (
                      <Pressable
                        key={day.dateKey}
                        style={[
                          styles.dayCell,
                          day.completed
                            ? { backgroundColor: habit.color, borderColor: habit.color }
                            : {
                                backgroundColor: theme.colors.surfaceMuted,
                                borderColor: day.isToday
                                  ? habit.color
                                  : theme.colors.border,
                              },
                          day.isToday && styles.dayCellToday,
                        ]}
                        onPress={() => toggleHabitDate(habit.id, day.dateKey)}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: day.completed }}
                        accessibilityLabel={`Weekly ${habit.name} ${day.dayLabel} ${day.dayNumber}: ${
                          day.completed ? 'done' : 'not done'
                        }`}
                      >
                        {day.completed ? (
                          <Ionicons
                            name="checkmark"
                            size={16}
                            color={theme.colors.white}
                          />
                        ) : (
                          <View style={styles.emptyDash} />
                        )}
                      </Pressable>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendSwatch, { backgroundColor: theme.colors.primary }]}>
              <Ionicons name="checkmark" size={11} color={theme.colors.white} />
            </View>
            <Text style={styles.legendText}>Done</Text>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[
                styles.legendSwatch,
                {
                  backgroundColor: theme.colors.surfaceMuted,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <View style={styles.emptyDashSmall} />
            </View>
            <Text style={styles.legendText}>Not done / Missed</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: 2,
  },
  title: {
    ...theme.typography.title,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.text,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: theme.colors.border,
  },
  gridCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  dayHeaderRow: {
    marginBottom: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  dayHeaderHint: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.sm,
  },
  daysHeaderCells: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  headerDayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: theme.radius.sm,
  },
  headerDayPillToday: {
    backgroundColor: theme.colors.primarySoft,
  },
  headerDayLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textMuted,
  },
  headerDayNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: 2,
  },
  headerDayLabelToday: {
    color: theme.colors.primary,
  },
  habitRow: {
    paddingVertical: theme.spacing.md,
  },
  habitRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  habitMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  nameWithDot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    flex: 1,
    minWidth: 0,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  habitName: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.text,
    flexShrink: 1,
  },
  metaBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    flexShrink: 0,
  },
  ratioPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.pill,
  },
  ratioText: {
    fontSize: 12,
    fontWeight: '700',
  },
  streakMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  streakMiniText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.textMuted,
  },
  cellsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayCell: {
    flex: 1,
    height: 36,
    borderRadius: theme.radius.sm,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCellToday: {
    borderWidth: 2,
  },
  emptyDash: {
    width: 10,
    height: 2,
    borderRadius: 1,
    backgroundColor: theme.colors.textMuted,
    opacity: 0.45,
  },
  emptyDashSmall: {
    width: 8,
    height: 2,
    borderRadius: 1,
    backgroundColor: theme.colors.textMuted,
    opacity: 0.6,
  },
  emptyCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    paddingVertical: 40,
    paddingHorizontal: theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: theme.spacing.md,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.xl,
    marginTop: theme.spacing.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendSwatch: {
    width: 18,
    height: 18,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
});
