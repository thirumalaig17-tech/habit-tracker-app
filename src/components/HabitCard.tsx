import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Habit } from '../types/habit';
import { getSoftColor, theme } from '../theme/theme';
import {
  formatStreakLabel,
  getCurrentStreak,
  getLongestStreak,
  getWeeklyStatus,
} from '../utils/streaks';
import { formatDailyTarget } from '../utils/validation';

interface HabitCardProps {
  habit: Habit;
  todayKey: string;
  onToggleToday: (habitId: string) => void;
  onToggleDate: (habitId: string, dateKey: string) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
}

export function HabitCard({
  habit,
  todayKey,
  onToggleToday,
  onToggleDate,
  onEdit,
  onDelete,
}: HabitCardProps) {
  const isDoneToday = habit.completedDates.includes(todayKey);
  const currentStreak = getCurrentStreak(habit.completedDates, todayKey);
  const longestStreak = getLongestStreak(habit.completedDates);
  const weeklyDays = getWeeklyStatus(habit.completedDates, todayKey);
  const softBg = getSoftColor(habit.color);

  return (
    <View style={[styles.card, theme.shadow.card]}>
      <View style={[styles.accentBar, { backgroundColor: habit.color }]} />

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Pressable
            style={[
              styles.checkButton,
              {
                borderColor: habit.color,
                backgroundColor: isDoneToday ? habit.color : theme.colors.surface,
              },
            ]}
            onPress={() => onToggleToday(habit.id)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isDoneToday }}
            accessibilityLabel={
              isDoneToday
                ? `Mark ${habit.name} as not done for today`
                : `Mark ${habit.name} as done for today`
            }
          >
            {isDoneToday ? (
              <Ionicons name="checkmark" size={20} color={theme.colors.white} />
            ) : null}
          </Pressable>

          <View style={styles.titleBlock}>
            <Text
              style={[styles.habitName, isDoneToday && styles.habitNameDone]}
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {habit.name}
            </Text>
            <Text style={styles.targetText}>
              Target: {formatDailyTarget(habit.dailyTarget, habit.unit)}
            </Text>
          </View>

          <View style={styles.actionGroup}>
            <Pressable
              style={styles.iconButton}
              onPress={() => onEdit(habit)}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${habit.name}`}
              hitSlop={6}
            >
              <Ionicons name="create-outline" size={19} color={theme.colors.textSecondary} />
            </Pressable>
            <Pressable
              style={[styles.iconButton, styles.deleteIconButton]}
              onPress={() => onDelete(habit)}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${habit.name}`}
              hitSlop={6}
            >
              <Ionicons name="trash-outline" size={19} color={theme.colors.danger} />
            </Pressable>
          </View>
        </View>

        <View style={styles.badgesRow}>
          <View
            style={[
              styles.streakBadge,
              {
                backgroundColor:
                  currentStreak > 0 ? theme.colors.streakSoft : theme.colors.surfaceMuted,
              },
            ]}
          >
            <Ionicons
              name={currentStreak > 0 ? 'flame' : 'flame-outline'}
              size={14}
              color={currentStreak > 0 ? theme.colors.streak : theme.colors.textMuted}
            />
            <Text
              style={[
                styles.streakBadgeText,
                { color: currentStreak > 0 ? theme.colors.streak : theme.colors.textMuted },
              ]}
            >
              Streak: {formatStreakLabel(currentStreak)}
            </Text>
          </View>

          <View style={[styles.bestBadge, { backgroundColor: softBg }]}>
            <Ionicons name="trophy-outline" size={13} color={habit.color} />
            <Text style={[styles.bestBadgeText, { color: habit.color }]}>
              Best: {formatStreakLabel(longestStreak)}
            </Text>
          </View>

          <Pressable
            style={[
              styles.statusPill,
              isDoneToday
                ? { backgroundColor: softBg, borderColor: habit.color }
                : { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
            ]}
            onPress={() => onToggleToday(habit.id)}
            accessibilityRole="button"
            accessibilityLabel={
              isDoneToday ? `${habit.name} completed today` : `Complete ${habit.name} today`
            }
          >
            <Text
              style={[
                styles.statusPillText,
                { color: isDoneToday ? habit.color : theme.colors.textSecondary },
              ]}
            >
              {isDoneToday ? 'Done' : 'Mark Done'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.weekStrip}>
          {weeklyDays.map((day) => (
            <Pressable
              key={day.dateKey}
              style={styles.dayItem}
              onPress={() => onToggleDate(habit.id, day.dateKey)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: day.completed }}
              accessibilityLabel={`${habit.name} on ${day.dayLabel} ${day.dayNumber}: ${
                day.completed ? 'done' : 'not done'
              }`}
            >
              <Text style={[styles.dayLetter, day.isToday && styles.dayLetterToday]}>
                {day.dayLetter}
              </Text>
              <View
                style={[
                  styles.dayDot,
                  day.completed
                    ? { backgroundColor: habit.color, borderColor: habit.color }
                    : {
                        backgroundColor: theme.colors.surfaceMuted,
                        borderColor: day.isToday ? habit.color : theme.colors.border,
                      },
                  day.isToday && styles.dayDotToday,
                ]}
              >
                {day.completed ? (
                  <Ionicons name="checkmark" size={12} color={theme.colors.white} />
                ) : null}
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  accentBar: {
    width: 6,
  },
  content: {
    flex: 1,
    padding: theme.spacing.md,
    minWidth: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  checkButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  habitName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  habitNameDone: {
    color: theme.colors.textSecondary,
  },
  targetText: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteIconButton: {
    backgroundColor: theme.colors.dangerSoft,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
  },
  streakBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  bestBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
  },
  bestBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusPill: {
    marginLeft: 'auto',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  weekStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  dayItem: {
    alignItems: 'center',
    flex: 1,
    gap: 4,
  },
  dayLetter: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textMuted,
  },
  dayLetterToday: {
    color: theme.colors.text,
    fontWeight: '800',
  },
  dayDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayDotToday: {
    borderWidth: 2,
  },
});
