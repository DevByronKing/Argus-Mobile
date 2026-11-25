import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { fonts, fontSize, useAppTheme } from '@/theme/tokens';

const OFFICIAL_IRIS = require('../../assets/argus-iris-circle.webp');

interface ArgusLogoProps {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
  forceDark?: boolean;
}

export function ArgusLogo({
  size = 64,
  showWordmark = false,
  subtitle,
  forceDark = false,
}: ArgusLogoProps) {
  const { colors, isDark } = useAppTheme();
  const darkSurface = forceDark || isDark;

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.medallion,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: '#0B1120',
            borderColor: darkSurface
              ? 'rgba(56, 189, 248, 0.35)'
              : 'rgba(37, 99, 235, 0.28)',
          },
        ]}
      >
        <Image
          source={OFFICIAL_IRIS}
          style={{
            width: size * 0.92,
            height: size * 0.92,
            borderRadius: (size * 0.92) / 2,
          }}
          resizeMode="contain"
        />
      </View>

      {showWordmark && (
        <View style={styles.wordmarkBox}>
          <Text
            style={[
              styles.wordmark,
              { color: darkSurface ? '#FFFFFF' : colors.textPrimary },
            ]}
          >
            Argus{' '}
            <Text
              style={{
                color: darkSurface ? '#38BDF8' : '#2563EB',
              }}
            >
              AI
            </Text>
          </Text>
          {subtitle ? (
            <Text
              style={[
                styles.subtitle,
                { color: darkSurface ? '#94A3B8' : colors.textMuted },
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  medallion: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  wordmarkBox: {
    marginTop: 12,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  wordmark: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xxl,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  subtitle: {
    marginTop: 4,
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    textAlign: 'center',
    lineHeight: 19,
  },
});
