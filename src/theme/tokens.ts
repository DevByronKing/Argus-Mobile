import { Platform } from 'react-native';
import type { GuardianAnimalId } from '@/lib/types';
import { useThemeStore, type ThemeMode } from '@/store/useThemeStore';

/**
 * ============================================================================
 * DESIGN TOKENS DO ARGUS — PARIDADE COM ARGUS WEB (tokens.css + globals.css)
 * ============================================================================
 * - Modo Claro Editorial (Papel Frio #F8FAFC + Cards #FFFFFF + Índigo/Royal Blue + Esmeralda)
 * - Modo Escuro Cyber-Academic (Obsidian #080C14 + Surface #0F172A + Cards #131E35)
 * - Tipografia Oficial: Plus Jakarta Sans (400, 500, 600, 700, 800) + Mono Tabular
 */

export interface ThemeColors {
  bg: string;
  bgCanvas: string;
  bgSurface: string;
  bgElevated: string;
  bgCard: string;
  bgCardHover: string;
  bgInput: string;
  bgDock: string;
  border: string;
  borderSubtle: string;
  borderStrong: string;
  borderActive: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnBrand: string;

  // Brand Signature (DNA da Logo Obsidian + Diamante Ciano)
  brandObsidian: string;
  brandCyan: string;

  // Brand & Semantic Accents (Argus Web)
  accentPrimary: string;
  accentPrimarySoft: string;
  accentIndigo: string;
  accentIndigoSoft: string;
  accentBlue: string;
  accentBlueSoft: string;
  accentCyan: string;
  accentCyanSoft: string;
  accentGreen: string;
  accentGreenSoft: string;
  accentAmber: string;
  accentAmberSoft: string;
  accentRed: string;
  accentRedSoft: string;

  // Gradients
  gradientPrimary: readonly [string, string, string];
  gradientDockActive: readonly [string, string];
  gradientEmerald: readonly [string, string];
  gradientCyanBlue: readonly [string, string];
  gradientPassport: readonly [string, string, string];

  white: string;
  black: string;
}

export const lightColors: ThemeColors = {
  bg: '#F8FAFC',
  bgCanvas: '#F8FAFC',
  bgSurface: '#FFFFFF',
  bgElevated: '#F1F5F9',
  bgCard: '#FFFFFF',
  bgCardHover: '#F1F5F9',
  bgInput: '#FFFFFF',
  bgDock: 'rgba(255, 255, 255, 0.96)',
  border: '#E2E8F0',
  borderSubtle: '#E2E8F0',
  borderStrong: '#CBD5E1',
  borderActive: '#2563EB',
  textPrimary: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#64748B',
  textOnBrand: '#FFFFFF',

  brandObsidian: '#080C14',
  brandCyan: '#38BDF8',

  accentPrimary: '#2563EB',
  accentPrimarySoft: '#EFF6FF',
  accentIndigo: '#4338CA',
  accentIndigoSoft: '#EEF2FF',
  accentBlue: '#1D4ED8',
  accentBlueSoft: '#DBEAFE',
  accentCyan: '#0284C7',
  accentCyanSoft: '#E0F2FE',
  accentGreen: '#059669',
  accentGreenSoft: '#ECFDF5',
  accentAmber: '#D97706',
  accentAmberSoft: '#FEF3C7',
  accentRed: '#E11D48',
  accentRedSoft: '#FFE4E6',

  gradientPrimary: ['#2563EB', '#1D4ED8', '#0284C7'],
  gradientDockActive: ['#2563EB', '#1D4ED8'],
  gradientEmerald: ['#059669', '#10B981'],
  gradientCyanBlue: ['#2563EB', '#06B6D4'],
  gradientPassport: ['#020617', '#0E1428', '#0F172A'],

  white: '#FFFFFF',
  black: '#000000',
};

export const darkColors: ThemeColors = {
  bg: '#080C14',
  bgCanvas: '#080C14',
  bgSurface: '#0F172A',
  bgElevated: '#1E293B',
  bgCard: '#131E35',
  bgCardHover: '#1A2847',
  bgInput: '#0F172A',
  bgDock: 'rgba(8, 13, 26, 0.96)',
  border: 'rgba(255, 255, 255, 0.09)',
  borderSubtle: 'rgba(255, 255, 255, 0.09)',
  borderStrong: 'rgba(255, 255, 255, 0.16)',
  borderActive: '#3B82F6',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textOnBrand: '#FFFFFF',

  brandObsidian: '#080C14',
  brandCyan: '#38BDF8',

  accentPrimary: '#3B82F6',
  accentPrimarySoft: 'rgba(59, 130, 246, 0.16)',
  accentIndigo: '#818CF8',
  accentIndigoSoft: 'rgba(129, 140, 248, 0.16)',
  accentBlue: '#60A5FA',
  accentBlueSoft: 'rgba(59, 130, 246, 0.16)',
  accentCyan: '#22D3EE',
  accentCyanSoft: 'rgba(6, 182, 212, 0.16)',
  accentGreen: '#34D399',
  accentGreenSoft: 'rgba(16, 185, 129, 0.16)',
  accentAmber: '#FBBF24',
  accentAmberSoft: 'rgba(245, 158, 11, 0.16)',
  accentRed: '#FB7185',
  accentRedSoft: 'rgba(244, 63, 94, 0.16)',

  gradientPrimary: ['#2563EB', '#1D4ED8', '#0284C7'],
  gradientDockActive: ['#2563EB', '#1D4ED8'],
  gradientEmerald: ['#059669', '#10B981'],
  gradientCyanBlue: ['#3B82F6', '#06B6D4'],
  gradientPassport: ['#020617', '#0E1428', '#131E35'],

  white: '#FFFFFF',
  black: '#000000',
};

/** Fallback estático caso acessado fora de hook React */
export const colors = lightColors;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }),
} as const;

export const radius = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
} as const;

export const fontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 16,
  lg: 18,
  xl: 21,
  xxl: 26,
  xxxl: 32,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

/**
 * Gradientes oficiais dos 7 Guardiões Cognitivos (espelhando guardianAnimals.ts do Argus Web)
 */
export const GUARDIAN_GRADIENTS: Record<
  GuardianAnimalId,
  readonly [string, string, string]
> = {
  coruja: ['#1E3A8A', '#1D4ED8', '#0F172A'],
  lobo: ['#9A3412', '#D97706', '#0F172A'],
  gaviao: ['#065F46', '#0D9488', '#155E75'],
  leao: ['#92400E', '#D97706', '#7F1D1D'],
  raposa: ['#9D174D', '#DB2777', '#0F172A'],
  onca: ['#78350F', '#B45309', '#1C1917'],
  fenix: ['#B45309', '#D97706', '#78350F'],
};

export function getThemeColors(mode: ThemeMode): ThemeColors {
  return mode === 'dark' ? darkColors : lightColors;
}

export function useAppTheme() {
  const mode = useThemeStore((s) => s.mode);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const isDark = mode === 'dark';

  return {
    mode,
    isDark,
    colors: isDark ? darkColors : lightColors,
    toggleTheme,
    setTheme,
  };
}
