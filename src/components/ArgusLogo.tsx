import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { ARGUS_BRAND } from '@/theme/brand';
import { fonts, fontSize, useAppTheme } from '@/theme/tokens';

export type ArgusLogoVariant =
  | 'squircle'
  | 'horizontal'
  | 'stacked'
  | 'mark'
  | 'mono';

interface ArgusLogoProps {
  size?: number;
  variant?: ArgusLogoVariant;
  showWordmark?: boolean;
  subtitle?: string;
  forceDark?: boolean;
}

/**
 * Emblema oficial do Argus (Identidade Visual — Obsidian Squircle):
 * Squircle #080C14 com ápice alado "A" em branco puro e núcleo diamante ciano (#38BDF8).
 * Suporta todas as assinaturas oficiais do Brandbook (squircle, horizontal, stacked, mark, mono).
 */
export function ArgusLogo({
  size = 64,
  variant = 'squircle',
  showWordmark = false,
  subtitle,
  forceDark,
}: ArgusLogoProps) {
  const { colors, isDark } = useAppTheme();
  const darkSurface = typeof forceDark === 'boolean' ? forceDark : isDark;
  const cornerRadius = Math.round(
    size * ARGUS_BRAND.geometry.squircleRadiusRatio
  );

  const isHorizontal = variant === 'horizontal';
  const shouldRenderWordmark =
    showWordmark || variant === 'horizontal' || variant === 'stacked';

  const renderSymbol = () => {
    if (variant === 'mark' || variant === 'mono') {
      const apexFill = darkSurface ? '#FFFFFF' : ARGUS_BRAND.colors.obsidian;
      const diamondFill =
        variant === 'mono'
          ? apexFill
          : darkSurface
            ? ARGUS_BRAND.colors.cyan
            : ARGUS_BRAND.colors.cyanEditorial;
      const diamondOpacity = variant === 'mono' ? 0.65 : 1;

      return (
        <Svg
          width={size}
          height={size}
          viewBox={ARGUS_BRAND.geometry.markViewBox}
        >
          <Path d={ARGUS_BRAND.geometry.apexPath} fill={apexFill} />
          <Path
            d={ARGUS_BRAND.geometry.diamondPath}
            fill={diamondFill}
            fillOpacity={diamondOpacity}
          />
        </Svg>
      );
    }

    return (
      <View
        style={[
          styles.medallion,
          {
            width: size,
            height: size,
            borderRadius: cornerRadius,
            backgroundColor: ARGUS_BRAND.colors.obsidian,
            borderColor: ARGUS_BRAND.colors.slateBorder,
          },
        ]}
      >
        <Svg width={size} height={size} viewBox={ARGUS_BRAND.geometry.viewBox}>
          <Rect
            x="2"
            y="2"
            width="96"
            height="96"
            rx="24"
            fill={ARGUS_BRAND.colors.obsidian}
            stroke={ARGUS_BRAND.colors.slateBorder}
            strokeWidth="2.5"
          />
          <Path d={ARGUS_BRAND.geometry.apexPath} fill="#FFFFFF" />
          <Path
            d={ARGUS_BRAND.geometry.diamondPath}
            fill={ARGUS_BRAND.colors.cyan}
          />
        </Svg>
      </View>
    );
  };

  if (isHorizontal) {
    return (
      <View style={styles.horizontalWrapper}>
        {renderSymbol()}
        <View style={styles.horizontalTextBox}>
          <Text
            style={[
              styles.wordmarkHorizontal,
              {
                fontSize: Math.max(17, Math.round(size * 0.52)),
                color: darkSurface ? '#FFFFFF' : colors.textPrimary,
              },
            ]}
          >
            {ARGUS_BRAND.name}
          </Text>
          {subtitle ? (
            <Text
              numberOfLines={1}
              style={[
                styles.subtitleHorizontal,
                {
                  color: darkSurface
                    ? ARGUS_BRAND.colors.cyan
                    : colors.accentPrimary,
                },
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      {renderSymbol()}

      {shouldRenderWordmark && (
        <View style={styles.wordmarkBox}>
          <Text
            style={[
              styles.wordmark,
              { color: darkSurface ? '#FFFFFF' : colors.textPrimary },
            ]}
          >
            {ARGUS_BRAND.name}
          </Text>
          {subtitle ? (
            <Text
              style={[
                styles.subtitle,
                {
                  color: darkSurface
                    ? ARGUS_BRAND.colors.cyan
                    : colors.accentPrimary,
                },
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
  horizontalWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  horizontalTextBox: {
    justifyContent: 'center',
  },
  medallion: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: ARGUS_BRAND.colors.obsidian,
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
  wordmarkHorizontal: {
    fontFamily: fonts.extrabold,
    fontWeight: '800',
    letterSpacing: -0.6,
    lineHeight: 22,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  subtitleHorizontal: {
    fontFamily: fonts.bold,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
});
