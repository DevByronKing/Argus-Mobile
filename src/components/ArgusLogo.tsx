import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { fonts, fontSize, useAppTheme } from '@/theme/tokens';

interface ArgusLogoProps {
  size?: number;
  showWordmark?: boolean;
  subtitle?: string;
  forceDark?: boolean;
}

/**
 * Emblema geométrico oficial do Argus:
 * Monólito angular formando o vértice "A" + íris/lente central de precisão em azul-royal e ciano.
 */
export function ArgusLogo({
  size = 64,
  showWordmark = false,
  subtitle,
  forceDark = false,
}: ArgusLogoProps) {
  const { colors, isDark } = useAppTheme();
  const darkSurface = forceDark || isDark;
  const cornerRadius = Math.round(size * 0.28);

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.medallion,
          {
            width: size,
            height: size,
            borderRadius: cornerRadius,
            backgroundColor: '#0B1120',
            borderColor: darkSurface
              ? 'rgba(56, 189, 248, 0.38)'
              : 'rgba(37, 99, 235, 0.28)',
          },
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Defs>
            <SvgLinearGradient id="argusMarkBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#0F172A" />
              <Stop offset="100%" stopColor="#070B16" />
            </SvgLinearGradient>
            <SvgLinearGradient id="argusApex" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor="#38BDF8" />
              <Stop offset="55%" stopColor="#2563EB" />
              <Stop offset="100%" stopColor="#1D4ED8" />
            </SvgLinearGradient>
          </Defs>

          <Rect x="2" y="2" width="60" height="60" rx="16" fill="url(#argusMarkBg)" />

          {/* Anel externo de precisão */}
          <Circle
            cx="32"
            cy="32"
            r="22"
            fill="none"
            stroke="rgba(56, 189, 248, 0.20)"
            strokeWidth="1.5"
          />

          {/* Vértice geométrico "A" */}
          <Path
            d="M32 13L49 49H41.8L32 27.6L22.2 49H15L32 13Z"
            fill="url(#argusApex)"
          />

          {/* Travessa horizontal de precisão / íris central */}
          <Circle cx="32" cy="39.5" r="4.2" fill="#22D3EE" />
          <Circle cx="32" cy="39.5" r="1.8" fill="#0B1120" />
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
                { color: darkSurface ? '#93C5FD' : colors.accentPrimary },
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
    shadowColor: '#2563EB',
    shadowOpacity: 0.28,
    shadowRadius: 16,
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
