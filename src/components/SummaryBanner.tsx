import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme/theme';

interface SummaryBannerProps {
  completedToday: number;
  totalHabits: number;
  bestActiveStreak: number;
}

export function SummaryBanner({
  completedToday,
  totalHabits,
  bestActiveStreak,
}: SummaryBannerProps) {
  const percent = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;
  const allDone = totalHabits > 0 && completedToday === totalHabits;

  return (
    <View style={[styles.card, theme.shadow.card]}>
      <View style={styles.topRow}>
        <View style={styles.textBlock}>
          <Text style={styles.label}>Today&apos;s Progress</Text>
          <Text style={styles.headline}>
            {allDone
              ? 'All habits complete!'
              : `${completedToday} of ${totalHabits} done today`}
          </Text>
        </View>

        <View style={[styles.streakPill, allDone && styles.streakPillDone]}>
          <Ionicons
            name="flame"
            size={16}
            color={allDone ? theme.colors.success : theme.colors.streak}
          />
          <Text style={[styles.streakText, allDone && styles.streakTextDone]}>
            {bestActiveStreak}d best
          </Text>
        </View>
      </View>

      <View style={styles.progressTrack} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: percent }}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${percent}%`,
              backgroundColor: allDone ? theme.colors.success : theme.colors.primary,
            },
          ]}
        />
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>{percent}% completed</Text>
        <Text style={styles.footerText}>Saved locally on device</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  textBlock: {
    flex: 1,
    minWidth: 0,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  headline: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.streakSoft,
  },
  streakPillDone: {
    backgroundColor: theme.colors.successSoft,
  },
  streakText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.streak,
  },
  streakTextDone: {
    color: theme.colors.success,
  },
  progressTrack: {
    height: 8,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceMuted,
    overflow: 'hidden',
    marginTop: theme.spacing.md,
  },
  progressFill: {
    height: '100%',
    borderRadius: theme.radius.pill,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  footerText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.textMuted,
  },
});
