import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fonts, fontSize, useAppTheme } from '@/theme/tokens';
import { ProgressBar } from './ProgressBar';

interface StatBarProps {
  label: string;
  value: number;
  color?: string;
}

export function StatBar({ label, value, color }: StatBarProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.row}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {label}
        </Text>
        <Text style={[styles.value, { color: colors.textPrimary }]}>
          {value}
        </Text>
      </View>
      <ProgressBar
        value={value}
        color={color || colors.accentPrimary}
        height={6}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  value: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
});
