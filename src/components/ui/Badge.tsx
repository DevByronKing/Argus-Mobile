import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { fonts, radius, useAppTheme } from '@/theme/tokens';

export type BadgeTone =
  | 'brand'
  | 'purple'
  | 'blue'
  | 'cyan'
  | 'green'
  | 'red'
  | 'amber'
  | 'neutral'
  | 'onDark';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  hasDot?: boolean;
  dotShape?: 'diamond' | 'circle';
  style?: StyleProp<ViewStyle>;
}

export function Badge({
  label,
  tone = 'neutral',
  hasDot = false,
  dotShape = 'diamond',
  style,
}: BadgeProps) {
  const { isDark } = useAppTheme();

  const palette = (() => {
    if (tone === 'onDark') {
      return {
        bg: 'rgba(56, 189, 248, 0.14)',
        border: 'rgba(56, 189, 248, 0.34)',
        text: '#FFFFFF',
        dot: '#38BDF8',
      };
    }
    if (tone === 'brand' || tone === 'purple') {
      return isDark
        ? {
            bg: 'rgba(99, 102, 241, 0.18)',
            border: 'rgba(129, 140, 248, 0.35)',
            text: '#A5B4FC',
            dot: '#818CF8',
          }
        : {
            bg: '#EEF2FF',
            border: '#C7D2FE',
            text: '#4338CA',
            dot: '#4F46E5',
          };
    }
    if (tone === 'blue') {
      return isDark
        ? {
            bg: 'rgba(37, 99, 235, 0.2)',
            border: 'rgba(96, 165, 250, 0.35)',
            text: '#93C5FD',
            dot: '#38BDF8',
          }
        : {
            bg: '#EFF6FF',
            border: '#BFDBFE',
            text: '#1D4ED8',
            dot: '#2563EB',
          };
    }
    if (tone === 'cyan') {
      return isDark
        ? {
            bg: 'rgba(56, 189, 248, 0.16)',
            border: 'rgba(56, 189, 248, 0.36)',
            text: '#7DD3FC',
            dot: '#38BDF8',
          }
        : {
            bg: '#ECFEFF',
            border: '#A5F3FC',
            text: '#0E7490',
            dot: '#0284C7',
          };
    }
    if (tone === 'green') {
      return isDark
        ? {
            bg: 'rgba(16, 185, 129, 0.16)',
            border: 'rgba(52, 211, 153, 0.35)',
            text: '#6EE7B7',
            dot: '#34D399',
          }
        : {
            bg: '#ECFDF5',
            border: '#A7F3D0',
            text: '#047857',
            dot: '#10B981',
          };
    }
    if (tone === 'red') {
      return isDark
        ? {
            bg: 'rgba(244, 63, 94, 0.16)',
            border: 'rgba(251, 113, 133, 0.35)',
            text: '#FDA4AF',
            dot: '#FB7185',
          }
        : {
            bg: '#FFF1F2',
            border: '#FECDD3',
            text: '#BE123C',
            dot: '#E11D48',
          };
    }
    if (tone === 'amber') {
      return isDark
        ? {
            bg: 'rgba(245, 158, 11, 0.16)',
            border: 'rgba(251, 191, 36, 0.35)',
            text: '#FCD34D',
            dot: '#FBBF24',
          }
        : {
            bg: '#FFFBEB',
            border: '#FDE68A',
            text: '#B45309',
            dot: '#D97706',
          };
    }
    return isDark
      ? {
          bg: '#1E293B',
          border: 'rgba(255, 255, 255, 0.1)',
          text: '#CBD5E1',
          dot: '#94A3B8',
        }
      : {
          bg: '#F1F5F9',
          border: '#E2E8F0',
          text: '#334155',
          dot: '#64748B',
        };
  })();

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
        style,
      ]}
    >
      {hasDot && (
        <View
          style={[
            dotShape === 'diamond' ? styles.diamond : styles.dot,
            { backgroundColor: palette.dot },
          ]}
        />
      )}
      <Text style={[styles.text, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  diamond: {
    width: 5.5,
    height: 5.5,
    borderRadius: 1,
    transform: [{ rotate: '45deg' }],
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontFamily: fonts.bold,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.45,
  },
});
