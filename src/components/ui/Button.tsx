import React, { useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { haptics } from '@/services/haptics';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'success'
  | 'emerald';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  fullWidth?: boolean;
  compact?: boolean;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  style,
  fullWidth = true,
  compact = false,
}: ButtonProps) {
  const { colors } = useAppTheme();
  const isDisabled = disabled || loading;
  const [scaleAnim] = useState(() => new Animated.Value(1));

  const animateTo = (toValue: number) => {
    Animated.spring(scaleAnim, {
      toValue,
      useNativeDriver: true,
      speed: 32,
      bounciness: 5,
    }).start();
  };

  const handlePress = () => {
    if (isDisabled) return;
    haptics.tapLight();
    onPress();
  };

  const isEmerald = variant === 'success' || variant === 'emerald';
  const isGradient = variant === 'primary' || isEmerald;
  const textColor =
    variant === 'secondary'
      ? colors.textPrimary
      : variant === 'ghost'
        ? colors.textSecondary
        : variant === 'danger'
          ? colors.accentRed
          : '#FFFFFF';

  const content = loading ? (
    <ActivityIndicator size="small" color={textColor} />
  ) : (
    <>
      {icon}
      <Text
        style={[
          styles.label,
          compact && styles.labelCompact,
          { color: textColor },
        ]}
      >
        {title}
      </Text>
    </>
  );

  if (isGradient) {
    return (
      <Animated.View
        style={[
          fullWidth && styles.fullWidth,
          { transform: [{ scale: scaleAnim }] },
          style,
        ]}
      >
        <Pressable
          onPress={handlePress}
          onPressIn={() => !isDisabled && animateTo(0.97)}
          onPressOut={() => animateTo(1)}
          disabled={isDisabled}
          accessibilityRole="button"
          accessibilityLabel={title}
          accessibilityState={{ disabled: isDisabled, busy: loading }}
          style={({ pressed }) => [
            fullWidth && styles.fullWidth,
            styles.shadowBrand,
            pressed && !isDisabled && { opacity: 0.92 },
            isDisabled && styles.disabled,
          ]}
        >
          <LinearGradient
            colors={isEmerald ? colors.gradientEmerald : colors.gradientPrimary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0.5 }}
            style={[styles.base, compact && styles.compact]}
          >
            {content}
          </LinearGradient>
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      style={[
        fullWidth && styles.fullWidth,
        { transform: [{ scale: scaleAnim }] },
        style,
      ]}
    >
      <Pressable
        onPress={handlePress}
        onPressIn={() => !isDisabled && animateTo(0.97)}
        onPressOut={() => animateTo(1)}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        style={({ pressed }) => [
          styles.base,
          compact && styles.compact,
          fullWidth && styles.fullWidth,
          variant === 'secondary' && {
            backgroundColor: colors.bgSurface,
            borderWidth: 1,
            borderColor: colors.borderStrong,
          },
          variant === 'ghost' && {
            backgroundColor: 'transparent',
          },
          variant === 'danger' && {
            backgroundColor: colors.accentRedSoft,
            borderWidth: 1,
            borderColor: 'rgba(225, 29, 72, 0.35)',
          },
          pressed && !isDisabled && { opacity: 0.9 },
          isDisabled && styles.disabled,
        ]}
      >
        <View style={styles.innerRow}>{content}</View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: radius.md,
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  compact: {
    minHeight: 40,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  fullWidth: {
    width: '100%',
  },
  shadowBrand: {
    shadowColor: '#2563EB',
    shadowOpacity: 0.24,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.978 }],
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: fontSize.base,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  labelCompact: {
    fontSize: fontSize.sm,
  },
});
