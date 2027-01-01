import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Habit, HabitDraft, HabitValidationErrors } from '../types/habit';
import { HABIT_COLORS, theme, UNIT_SUGGESTIONS } from '../theme/theme';
import {
  hasValidationErrors,
  MAX_HABIT_NAME_LENGTH,
  validateHabitDraft,
} from '../utils/validation';

interface HabitFormModalProps {
  visible: boolean;
  editingHabit: Habit | null;
  existingHabits: Habit[];
  onClose: () => void;
  onSubmit: (draft: HabitDraft) => Promise<void>;
}

const DEFAULT_DRAFT: HabitDraft = {
  name: '',
  dailyTarget: '1',
  unit: 'times',
  color: HABIT_COLORS[0].hex,
};

export function HabitFormModal({
  visible,
  editingHabit,
  existingHabits,
  onClose,
  onSubmit,
}: HabitFormModalProps) {
  const [draft, setDraft] = useState<HabitDraft>(DEFAULT_DRAFT);
  const [errors, setErrors] = useState<HabitValidationErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      if (editingHabit) {
        setDraft({
          name: editingHabit.name,
          dailyTarget: String(editingHabit.dailyTarget),
          unit: editingHabit.unit,
          color: editingHabit.color,
        });
      } else {
        setDraft(DEFAULT_DRAFT);
      }
      setErrors({});
      setIsSaving(false);
    }
  }, [visible, editingHabit]);

  const handleSave = async () => {
    const nextErrors = validateHabitDraft(draft, existingHabits, editingHabit?.id ?? null);
    setErrors(nextErrors);

    if (hasValidationErrors(nextErrors)) {
      return;
    }

    setIsSaving(true);
    try {
      await onSubmit(draft);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <View style={[styles.dialog, theme.shadow.modal]}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {editingHabit ? 'Edit Habit' : 'Add New Habit'}
            </Text>
            <Pressable
              style={styles.closeBtn}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close habit form"
            >
              <Ionicons name="close" size={22} color={theme.colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Habit Name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Habit Name *</Text>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                value={draft.name}
                onChangeText={(text) => {
                  setDraft((prev) => ({ ...prev, name: text }));
                  if (errors.name) {
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                placeholder="e.g. Morning Stretch"
                placeholderTextColor={theme.colors.textMuted}
                maxLength={MAX_HABIT_NAME_LENGTH + 5}
                autoFocus
                accessibilityLabel="Habit name"
              />
              {errors.name ? (
                <Text style={styles.errorText} accessibilityRole="alert">
                  {errors.name}
                </Text>
              ) : null}
            </View>

            {/* Daily Target & Unit */}
            <View style={styles.row}>
              <View style={[styles.fieldGroup, styles.targetColumn]}>
                <Text style={styles.label}>Daily Target *</Text>
                <TextInput
                  style={[styles.input, errors.dailyTarget && styles.inputError]}
                  value={draft.dailyTarget}
                  onChangeText={(text) => {
                    setDraft((prev) => ({ ...prev, dailyTarget: text }));
                    if (errors.dailyTarget) {
                      setErrors((prev) => ({ ...prev, dailyTarget: undefined }));
                    }
                  }}
                  placeholder="8"
                  placeholderTextColor={theme.colors.textMuted}
                  keyboardType="number-pad"
                  maxLength={4}
                  accessibilityLabel="Daily target"
                />
              </View>

              <View style={[styles.fieldGroup, styles.unitColumn]}>
                <Text style={styles.label}>Unit</Text>
                <TextInput
                  style={[styles.input, errors.unit && styles.inputError]}
                  value={draft.unit}
                  onChangeText={(text) => {
                    setDraft((prev) => ({ ...prev, unit: text }));
                    if (errors.unit) {
                      setErrors((prev) => ({ ...prev, unit: undefined }));
                    }
                  }}
                  placeholder="glasses"
                  placeholderTextColor={theme.colors.textMuted}
                  maxLength={22}
                  accessibilityLabel="Unit"
                />
              </View>
            </View>

            {errors.dailyTarget ? (
              <Text style={styles.errorText} accessibilityRole="alert">
                {errors.dailyTarget}
              </Text>
            ) : null}
            {errors.unit ? (
              <Text style={styles.errorText} accessibilityRole="alert">
                {errors.unit}
              </Text>
            ) : null}

            <View style={styles.unitChipsRow}>
              {UNIT_SUGGESTIONS.map((unit) => {
                const selected = draft.unit.trim().toLowerCase() === unit;
                return (
                  <Pressable
                    key={unit}
                    style={[
                      styles.unitChip,
                      selected && {
                        backgroundColor: draft.color,
                        borderColor: draft.color,
                      },
                    ]}
                    onPress={() => setDraft((prev) => ({ ...prev, unit }))}
                    accessibilityRole="button"
                    accessibilityLabel={`Use unit ${unit}`}
                  >
                    <Text
                      style={[
                        styles.unitChipText,
                        selected && styles.unitChipTextSelected,
                      ]}
                    >
                      {unit}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Colour Picker */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Colour</Text>
              <View style={styles.colorGrid}>
                {HABIT_COLORS.map((option) => {
                  const selected =
                    draft.color.toUpperCase() === option.hex.toUpperCase();
                  return (
                    <Pressable
                      key={option.hex}
                      style={[
                        styles.colorSwatch,
                        { backgroundColor: option.hex },
                        selected && styles.colorSwatchSelected,
                      ]}
                      onPress={() =>
                        setDraft((prev) => ({ ...prev, color: option.hex }))
                      }
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      accessibilityLabel={`${option.name} colour`}
                    >
                      {selected ? (
                        <Ionicons
                          name="checkmark"
                          size={18}
                          color={theme.colors.white}
                        />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
              {errors.color ? (
                <Text style={styles.errorText} accessibilityRole="alert">
                  {errors.color}
                </Text>
              ) : null}
            </View>
          </ScrollView>

          <View style={styles.actions}>
            <Pressable
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Cancel"
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>

            <Pressable
              style={[
                styles.button,
                styles.saveButton,
                { backgroundColor: draft.color },
                isSaving && styles.buttonDisabled,
              ]}
              onPress={handleSave}
              disabled={isSaving}
              accessibilityRole="button"
              accessibilityLabel={editingHabit ? 'Save Changes' : 'Create Habit'}
            >
              <Text style={styles.saveButtonText}>
                {editingHabit ? 'Save Changes' : 'Create Habit'}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '90%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldGroup: {
    marginBottom: theme.spacing.md,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 11,
    fontSize: 15,
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
  },
  inputError: {
    borderColor: theme.colors.danger,
    backgroundColor: theme.colors.dangerSoft,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.danger,
    marginTop: 4,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  targetColumn: {
    flex: 1,
    marginBottom: theme.spacing.sm,
  },
  unitColumn: {
    flex: 1.4,
    marginBottom: theme.spacing.sm,
  },
  unitChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: theme.spacing.lg,
  },
  unitChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceMuted,
  },
  unitChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  unitChipTextSelected: {
    color: theme.colors.white,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  colorSwatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorSwatchSelected: {
    borderColor: theme.colors.text,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  button: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.white,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
});
