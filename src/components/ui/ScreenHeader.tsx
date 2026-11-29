import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Moon, Sun } from 'lucide-react-native';
import { haptics } from '@/services/haptics';
import { fonts, fontSize, useAppTheme } from '@/theme/tokens';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBackPress?: () => void;
  rightSlot?: React.ReactNode;
  showThemeToggle?: boolean;
}

export function ScreenHeader({
  title,
  subtitle,
  showBack = false,
  onBackPress,
  rightSlot,
  showThemeToggle = true,
}: ScreenHeaderProps) {
  const router = useRouter();
  const { colors, isDark, toggleTheme } = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark
            ? 'rgba(9, 13, 22, 0.94)'
            : 'rgba(255, 255, 255, 0.95)',
          borderBottomColor: colors.borderSubtle,
        },
      ]}
    >
      <View style={styles.leftRow}>
        {(showBack || Boolean(onBackPress)) && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            onPress={() => {
              haptics.tapLight();
              if (onBackPress) {
                onBackPress();
              } else {
                router.back();
              }
            }}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: colors.bgElevated,
                borderColor: colors.borderStrong,
              },
              pressed && styles.iconBtnPressed,
            ]}
            hitSlop={8}
          >
            <ChevronLeft size={20} color={colors.textPrimary} />
          </Pressable>
        )}
        <View style={styles.titleBox}>
          <Text
            style={[styles.title, { color: colors.textPrimary }]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[styles.subtitle, { color: colors.textMuted }]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.rightRow}>
        {rightSlot}
        {showThemeToggle && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
            onPress={() => {
              haptics.tapLight();
              toggleTheme();
            }}
            hitSlop={8}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: colors.bgElevated,
                borderColor: colors.borderStrong,
              },
              pressed && styles.iconBtnPressed,
            ]}
          >
            {isDark ? (
              <Sun size={16} color="#FBBF24" />
            ) : (
              <Moon size={16} color="#2563EB" />
            )}
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderBottomWidth: 1,
    gap: 8,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.95 }],
  },
  titleBox: {
    flex: 1,
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.lg,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    marginTop: 1,
  },
});
