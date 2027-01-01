import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme/theme';

interface EmptyStateProps {
  onAddPress: () => void;
}

export function EmptyState({ onAddPress }: EmptyStateProps) {
  return (
    <View style={[styles.container, theme.shadow.card]}>
      <View style={styles.iconCircle}>
        <Ionicons name="checkmark-done-circle-outline" size={44} color={theme.colors.primary} />
      </View>
      <Text style={styles.title}>No habits yet</Text>
      <Text style={styles.subtitle}>
        Add your first daily habit to start tracking streaks and building consistency.
      </Text>
      <Pressable
        style={styles.button}
        onPress={onAddPress}
        accessibilityRole="button"
        accessibilityLabel="Add your first habit"
      >
        <Ionicons name="add" size={20} color={theme.colors.white} />
        <Text style={styles.buttonText}>Add Your First Habit</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    paddingVertical: 36,
    paddingHorizontal: theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    maxWidth: 280,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: 12,
    borderRadius: theme.radius.pill,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.white,
  },
});
