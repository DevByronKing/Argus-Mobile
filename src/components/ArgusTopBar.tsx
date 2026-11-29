import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, Flame, Moon, Sun, Target } from 'lucide-react-native';
import type { SubscriptionPlan } from '@/lib/types';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';
import { ArgusLogo } from './ArgusLogo';

interface ArgusTopBarProps {
  showExamContext?: boolean;
}

function getPlanBadgeMeta(
  plan: SubscriptionPlan,
  hasActivePlan: boolean,
  isDark: boolean
): { label: string; bg: string; border: string; text: string } {
  if (!hasActivePlan) {
    return {
      label: 'VISITANTE',
      bg: isDark ? '#1E293B' : '#F1F5F9',
      border: isDark ? '#334155' : '#CBD5E1',
      text: isDark ? '#CBD5E1' : '#334155',
    };
  }

  switch (plan) {
    case 'lancamento':
      return {
        label: 'PASSE R$ 97',
        bg: isDark ? 'rgba(249, 115, 22, 0.2)' : '#FFF7ED',
        border: isDark ? 'rgba(249, 115, 22, 0.45)' : '#FDBA74',
        text: isDark ? '#FDBA74' : '#C2410C',
      };
    case 'pro':
      return {
        label: 'PRO',
        bg: isDark ? 'rgba(59, 130, 246, 0.2)' : '#EFF6FF',
        border: isDark ? 'rgba(59, 130, 246, 0.4)' : '#BFDBFE',
        text: isDark ? '#93C5FD' : '#1D4ED8',
      };
    case 'elite':
      return {
        label: 'VIP ELITE',
        bg: isDark ? 'rgba(245, 158, 11, 0.2)' : '#FFFBEB',
        border: isDark ? 'rgba(245, 158, 11, 0.45)' : '#FCD34D',
        text: isDark ? '#FCD34D' : '#92400E',
      };
    case 'black':
      return {
        label: 'VITALÍCIO',
        bg: '#0F172A',
        border: 'rgba(245, 158, 11, 0.6)',
        text: '#FCD34D',
      };
    default:
      return {
        label: 'VISITANTE',
        bg: isDark ? '#1E293B' : '#F1F5F9',
        border: isDark ? '#334155' : '#CBD5E1',
        text: isDark ? '#CBD5E1' : '#334155',
      };
  }
}

/**
 * Barra superior idêntica à Navbar.tsx + GlobalExamContextBar.tsx do Argus Web.
 */
export function ArgusTopBar({ showExamContext = true }: ArgusTopBarProps) {
  const router = useRouter();
  const { colors, isDark, toggleTheme } = useAppTheme();

  const user = useAuthStore((s) => s.user);
  const subscriptionTier = useAuthStore((s) => s.subscriptionTier);
  const hasActivePlan = useAuthStore((s) => s.hasActivePlan);
  const activeExam = useStudyStore((s) => s.activeExam);
  const streakDays = useStudyStore((s) => s.metrics.streakDays);

  const isAdmin = Boolean(user?.isAdmin || user?.role === 'admin');
  const planMeta = isAdmin
    ? {
        label: 'ADMIN',
        bg: isDark ? 'rgba(16, 185, 129, 0.2)' : '#ECFDF5',
        border: isDark ? 'rgba(52, 211, 153, 0.45)' : '#6EE7B7',
        text: isDark ? '#6EE7B7' : '#047857',
      }
    : getPlanBadgeMeta(subscriptionTier, hasActivePlan, isDark);

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: isDark
            ? 'rgba(9, 13, 22, 0.94)'
            : 'rgba(255, 255, 255, 0.95)',
          borderBottomColor: colors.borderSubtle,
        },
      ]}
    >
      <View style={styles.mainRow}>
        {/* Marca Argus */}
        <View style={styles.brandRow}>
          <ArgusLogo size={34} />
          <Text style={[styles.brandText, { color: colors.textPrimary }]}>
            Argus
          </Text>
        </View>

        {/* Controles à direita: Ofensiva + Plano + Toggle Tema */}
        <View style={styles.actionsRow}>
          <View
            style={[
              styles.streakPill,
              {
                backgroundColor: isDark
                  ? 'rgba(245, 158, 11, 0.14)'
                  : '#FFFBEB',
                borderColor: isDark
                  ? 'rgba(245, 158, 11, 0.35)'
                  : '#FDE68A',
              },
            ]}
          >
            <Flame size={13} color={isDark ? '#FBBF24' : '#D97706'} />
            <Text
              style={[
                styles.streakText,
                { color: isDark ? '#FCD34D' : '#B45309' },
              ]}
              maxFontSizeMultiplier={1.2}
            >
              {streakDays}d
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Plano ${planMeta.label}, gerenciar assinatura`}
            hitSlop={6}
            onPress={() => {
              haptics.tapLight();
              router.push('/upgrade');
            }}
            style={({ pressed }) => [
              styles.planPill,
              {
                backgroundColor: planMeta.bg,
                borderColor: planMeta.border,
              },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text
              style={[styles.planText, { color: planMeta.text }]}
              maxFontSizeMultiplier={1.2}
            >
              {planMeta.label}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
            onPress={() => {
              haptics.tapLight();
              toggleTheme();
            }}
            hitSlop={8}
            style={({ pressed }) => [
              styles.themeBtn,
              {
                backgroundColor: colors.bgElevated,
                borderColor: colors.borderStrong,
              },
              pressed && { opacity: 0.78, transform: [{ scale: 0.95 }] },
            ]}
          >
            {isDark ? (
              <Sun size={16} color="#FBBF24" />
            ) : (
              <Moon size={16} color="#2563EB" />
            )}
          </Pressable>
        </View>
      </View>

      {showExamContext && (
        <Pressable
          onPress={() => {
            haptics.tapLight();
            router.push('/radar');
          }}
          style={[
            styles.contextBar,
            {
              backgroundColor: isDark
                ? 'rgba(37, 99, 235, 0.10)'
                : '#EFF6FF',
              borderColor: isDark
                ? 'rgba(59, 130, 246, 0.25)'
                : '#DBEAFE',
            },
          ]}
        >
          <View style={styles.contextLeft}>
            <Target size={13} color={isDark ? '#60A5FA' : '#2563EB'} />
            <Text
              style={[
                styles.contextLabel,
                { color: isDark ? '#93C5FD' : '#1E40AF' },
              ]}
              numberOfLines={1}
            >
              Edital em Foco:{' '}
              <Text style={styles.contextStrong}>{activeExam.title}</Text>
            </Text>
          </View>
          <View style={styles.contextRight}>
            <Text
              style={[
                styles.bancaTag,
                { color: isDark ? '#38BDF8' : '#1D4ED8' },
              ]}
            >
              {activeExam.banca}
            </Text>
            <ChevronRight size={14} color={isDark ? '#60A5FA' : '#2563EB'} />
          </View>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  brandText: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.lg,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  streakText: {
    fontFamily: fonts.extrabold,
    fontSize: 11,
    fontWeight: '800',
  },
  planPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  planText: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  themeBtn: {
    width: 40,
    height: 40,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contextBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  contextLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  contextLabel: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  contextStrong: {
    fontFamily: fonts.extrabold,
    fontWeight: '800',
  },
  contextRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  bancaTag: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
});
