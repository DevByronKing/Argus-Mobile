import React, { useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { haptics } from '@/services/haptics';
import { radius, useAppTheme } from '@/theme/tokens';

export type CardVariant = 'default' | 'subtle' | 'passport';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
  active?: boolean;
  hero?: boolean;
  variant?: CardVariant;
  gradientColors?: readonly [string, string, ...string[]];
  onPress?: () => void;
}

export function Card({
  children,
  style,
  elevated = false,
  active = false,
  hero = false,
  variant = 'default',
  gradientColors,
  onPress,
}: CardProps) {
  const { colors, isDark } = useAppTheme();
  const [scaleAnim] = useState(() => new Animated.Value(1));

  const animateTo = (toValue: number) => {
    Animated.spring(scaleAnim, {
      toValue,
      useNativeDriver: true,
      speed: 32,
      bounciness: 5,
    }).start();
  };

  if (variant === 'passport' || gradientColors) {
    const grad = gradientColors || colors.gradientPassport;
    const inner = (
      <LinearGradient
        colors={grad}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.base,
          hero && styles.hero,
          styles.passportBorder,
          styles.passportShadow,
          style,
        ]}
      >
        {children}
      </LinearGradient>
    );

    if (onPress) {
      return (
        <Animated.View style={[style, { backgroundColor: 'transparent', borderWidth: 0, padding: 0, shadowOpacity: 0, elevation: 0 }, { transform: [{ scale: scaleAnim }] }]}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              haptics.tapLight();
              onPress();
            }}
            onPressIn={() => animateTo(0.978)}
            onPressOut={() => animateTo(1)}
            style={({ pressed }) => [pressed && { opacity: 0.94 }]}
          >
            {inner}
          </Pressable>
        </Animated.View>
      );
    }
    return inner;
  }

  const bg = active
    ? isDark
      ? 'rgba(37, 99, 235, 0.14)'
      : '#EFF6FF'
    : variant === 'subtle'
      ? colors.bgElevated
      : elevated
        ? colors.bgSurface
        : colors.bgCard;

  const borderColor = active ? colors.borderActive : colors.borderSubtle;

  const cardStyles: StyleProp<ViewStyle> = [
    styles.base,
    {
      backgroundColor: bg,
      borderColor,
    },
    isDark ? styles.shadowDark : styles.shadowLight,
    hero && styles.hero,
    style,
  ];

  if (onPress) {
    const outerLayout = StyleSheet.flatten(style);
    const outerFrameStyle: ViewStyle = outerLayout
      ? {
          ...(outerLayout.width !== undefined ? { width: outerLayout.width } : {}),
          ...(outerLayout.minWidth !== undefined ? { minWidth: outerLayout.minWidth } : {}),
          ...(outerLayout.maxWidth !== undefined ? { maxWidth: outerLayout.maxWidth } : {}),
          ...(outerLayout.flex !== undefined ? { flex: outerLayout.flex } : {}),
          ...(outerLayout.flexGrow !== undefined ? { flexGrow: outerLayout.flexGrow } : {}),
          ...(outerLayout.flexShrink !== undefined ? { flexShrink: outerLayout.flexShrink } : {}),
          ...(outerLayout.flexBasis !== undefined ? { flexBasis: outerLayout.flexBasis } : {}),
          ...(outerLayout.alignSelf !== undefined ? { alignSelf: outerLayout.alignSelf } : {}),
          ...(outerLayout.margin !== undefined ? { margin: outerLayout.margin } : {}),
          ...(outerLayout.marginTop !== undefined ? { marginTop: outerLayout.marginTop } : {}),
          ...(outerLayout.marginBottom !== undefined ? { marginBottom: outerLayout.marginBottom } : {}),
          ...(outerLayout.marginHorizontal !== undefined ? { marginHorizontal: outerLayout.marginHorizontal } : {}),
          ...(outerLayout.marginVertical !== undefined ? { marginVertical: outerLayout.marginVertical } : {}),
        }
      : {};

    return (
      <Animated.View
        style={[
          outerFrameStyle,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            haptics.tapLight();
            onPress();
          }}
          onPressIn={() => animateTo(0.978)}
          onPressOut={() => animateTo(1)}
          style={({ pressed }) => [
            cardStyles,
            outerFrameStyle.width !== undefined ? { width: '100%' } : null,
            pressed && { opacity: 0.93 },
          ]}
        >
          {children}
        </Pressable>
      </Animated.View>
    );
  }

  return <View style={cardStyles}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 16,
  },
  hero: {
    borderRadius: radius.xxl,
    padding: 20,
  },
  passportBorder: {
    borderColor: 'rgba(99, 102, 241, 0.35)',
  },
  passportShadow: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  shadowLight: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  shadowDark: {
    shadowColor: '#000000',
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
});
