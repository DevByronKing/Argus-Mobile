import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { fonts, fontSize, useAppTheme } from '@/theme/tokens';

interface ArgusLogoProps {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
  forceDark?: boolean;
}

/**
 * Emblema oficial do Argus (Opção #10 — Obsidian Squircle):
 * Squircle #080C14 com ápice alado "A" em branco puro e núcleo diamante ciano (#38BDF8).
 */
export function ArgusLogo({
  size = 64,
  showWordmark = false,
  subtitle,
  forceDark,
}: ArgusLogoProps) {
  const { colors, isDark } = useAppTheme();
  const darkSurface = typeof forceDark === 'boolean' ? forceDark : isDark;
  const cornerRadius = Math.round(size * 0.24);

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.medallion,
          {
            width: size,
            height: size,
            borderRadius: cornerRadius,
            backgroundColor: '#080C14',
            borderColor: '#334155',
          },
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Rect
            x="2"
            y="2"
            width="96"
            height="96"
            rx="24"
            fill="#080C14"
            stroke="#334155"
            strokeWidth="2.5"
          />
          <Path
            d="M50 18 L83 76 L56.2 63.2 L59.8 56.5 L61.5 59.5 L69 63.5 L50 31 L31 63.5 L38.5 59.5 L40.2 56.5 L43.8 63.2 L17 76 Z"
            fill="#FFFFFF"
          />
          <Path
            d="M50 38.5 L58 53 L50 67.5 L42 53 Z"
            fill="#38BDF8"
          />
        </Svg>
      </View>

      {showWordmark && (
        <View style={styles.wordmarkBox}>
          <Text
            style={[
              styles.wordmark,
              { color: darkSurface ? '#FFFFFF' : colors.textPrimary },
            ]}
          >
            Argus
          </Text>
          {subtitle ? (
            <Text
              style={[
                styles.subtitle,
                { color: darkSurface ? '#38BDF8' : colors.accentPrimary },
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
    overflow: 'hidden',
    shadowColor: '#080C14',
    shadowOpacity: 0.3,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  wordmarkBox: {
    marginTop: 10,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  wordmark: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xxl,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
});
