import React from 'react';
import { StyleSheet, View } from 'react-native';
import { radius, useAppTheme } from '@/theme/tokens';

interface ProgressBarProps {
  value: number; // 0 to 100
  color?: string;
  trackColor?: string;
  height?: number;
}

export function ProgressBar({
  value,
  color,
  trackColor,
  height = 8,
}: ProgressBarProps) {
  const { colors, isDark } = useAppTheme();
  const clamped = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));

  return (
    <View
      style={[
        styles.track,
        {
          height,
          borderRadius: radius.pill,
          backgroundColor:
            trackColor ||
            (isDark ? 'rgba(255, 255, 255, 0.10)' : '#E2E8F0'),
        },
      ]}
    >
      <View
        style={[
          styles.fill,
          {
            width: `${clamped}%`,
            backgroundColor: color || colors.accentPrimary,
            borderRadius: radius.pill,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
