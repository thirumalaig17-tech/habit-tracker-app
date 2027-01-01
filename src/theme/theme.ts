export interface HabitColorOption {
  name: string;
  hex: string;
  soft: string;
}

export const HABIT_COLORS: HabitColorOption[] = [
  { name: 'Blue', hex: '#2563EB', soft: '#EFF6FF' },
  { name: 'Emerald', hex: '#16A34A', soft: '#F0FDF4' },
  { name: 'Violet', hex: '#7C3AED', soft: '#F5F3FF' },
  { name: 'Amber', hex: '#D97706', soft: '#FFFBEB' },
  { name: 'Rose', hex: '#E11D48', soft: '#FFF1F2' },
  { name: 'Teal', hex: '#0D9488', soft: '#F0FDFA' },
  { name: 'Indigo', hex: '#4F46E5', soft: '#EEF2FF' },
  { name: 'Orange', hex: '#EA580C', soft: '#FFF7ED' },
];

export const VALID_HABIT_COLOR_SET = new Set(
  HABIT_COLORS.map((item) => item.hex.toUpperCase())
);

export const UNIT_SUGGESTIONS = ['times', 'glasses', 'mins', 'pages', 'km', 'steps'];

export function getSoftColor(hex: string): string {
  const match = HABIT_COLORS.find((item) => item.hex.toUpperCase() === hex.toUpperCase());
  return match ? match.soft : '#EFF6FF';
}

export const theme = {
  colors: {
    background: '#F4F6FA',
    surface: '#FFFFFF',
    surfaceMuted: '#EEF2F7',
    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    border: '#E2E8F0',
    primary: '#2563EB',
    primarySoft: '#EFF6FF',
    success: '#16A34A',
    successSoft: '#F0FDF4',
    streak: '#EA580C',
    streakSoft: '#FFF7ED',
    danger: '#DC2626',
    dangerSoft: '#FEF2F2',
    overlay: 'rgba(15, 23, 42, 0.48)',
    white: '#FFFFFF',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    pill: 999,
  },
  typography: {
    title: {
      fontSize: 26,
      fontWeight: '700' as const,
      color: '#0F172A',
      letterSpacing: -0.4,
    },
    sectionTitle: {
      fontSize: 17,
      fontWeight: '700' as const,
      color: '#0F172A',
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '700' as const,
      color: '#0F172A',
    },
    body: {
      fontSize: 14,
      fontWeight: '400' as const,
      color: '#475569',
    },
    caption: {
      fontSize: 12,
      fontWeight: '500' as const,
      color: '#64748B',
    },
  },
  shadow: {
    card: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    modal: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.16,
      shadowRadius: 24,
      elevation: 10,
    },
  },
};
