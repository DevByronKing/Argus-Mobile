import React, { useMemo, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs, useRouter } from 'expo-router';
import {
  BrainCircuit,
  Compass,
  Crosshair,
  Scale,
  User,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { mistakeMatchesExam } from '@/lib/examScope';
import { haptics } from '@/services/haptics';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, radius, useAppTheme } from '@/theme/tokens';

const DOCK_ITEMS = [
  { name: 'index', label: 'Início', Icon: Compass },
  { name: 'train', label: 'Praticar', Icon: Crosshair },
  { name: 'study', label: 'Estudar', Icon: Scale },
  { name: 'copilot', label: 'Tutor IA', Icon: BrainCircuit },
  { name: 'profile', label: 'Perfil', Icon: User },
] as const;

function DockTabButton({
  label,
  Icon,
  isFocused,
  isDark,
  gradientDockActive,
  showBadge,
  pendingMistakes,
  onPress,
}: {
  label: string;
  Icon: typeof Compass;
  isFocused: boolean;
  isDark: boolean;
  gradientDockActive: readonly [string, string, ...string[]];
  showBadge: boolean;
  pendingMistakes: number;
  onPress: () => void;
}) {
  const [scaleAnim] = useState(() => new Animated.Value(1));

  const animateTo = (toValue: number) => {
    Animated.spring(scaleAnim, {
      toValue,
      useNativeDriver: true,
      speed: 28,
      bounciness: 6,
    }).start();
  };

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={isFocused ? { selected: true } : {}}
      onPress={onPress}
      onPressIn={() => animateTo(0.92)}
      onPressOut={() => animateTo(1)}
      style={styles.itemSlot}
    >
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        {isFocused ? (
          <LinearGradient
            colors={gradientDockActive}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.activePill}
          >
            <Icon size={19} color="#FFFFFF" />
            <Text
              style={styles.activeLabel}
              numberOfLines={1}
              maxFontSizeMultiplier={1.15}
            >
              {label}
            </Text>
            <View
              style={[
                styles.glowBar,
                { backgroundColor: isDark ? '#22D3EE' : '#FFFFFF' },
              ]}
            />
          </LinearGradient>
        ) : (
          <View style={styles.inactivePill}>
            <Icon size={19} color={isDark ? '#94A3B8' : '#475569'} />
            <Text
              style={[
                styles.inactiveLabel,
                { color: isDark ? '#94A3B8' : '#475569' },
              ]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.15}
            >
              {label}
            </Text>
          </View>
        )}
      </Animated.View>

      {showBadge ? (
        <View style={styles.floatingBadge}>
          <Text style={styles.floatingBadgeText}>
            {pendingMistakes > 9 ? '9+' : pendingMistakes}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function ArgusFloatingDock({ state, navigation }: any) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const mistakes = useStudyStore((s) => s.mistakes);
  const activeExam = useStudyStore((s) => s.activeExam);

  const pendingMistakes = useMemo(
    () =>
      mistakes.filter((m) => !m.isOvercome && mistakeMatchesExam(m, activeExam))
        .length,
    [mistakes, activeExam]
  );

  return (
    <View
      style={[
        styles.outerShell,
        {
          backgroundColor: colors.bgCanvas,
          paddingBottom: Math.max(insets.bottom, 8),
        },
      ]}
    >
      <View
        style={[
          styles.dockCapsule,
          {
            backgroundColor: colors.bgDock,
            borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : '#E2E8F0',
          },
          isDark ? styles.dockShadowDark : styles.dockShadowLight,
        ]}
      >
        {state.routes.map((route: any, index: number) => {
          const meta =
            DOCK_ITEMS.find((d) => d.name === route.name) || DOCK_ITEMS[0];
          const isFocused = state.index === index;
          const showBadge = route.name === 'train' && pendingMistakes > 0;

          const onPress = () => {
            haptics.tapLight();
            if (isFocused) return;

            if (navigation && typeof navigation.emit === 'function') {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (event?.defaultPrevented) return;
            }

            if (navigation && typeof navigation.navigate === 'function') {
              navigation.navigate(route.name);
            } else {
              const targetHref =
                route.name === 'index'
                  ? '/(tabs)'
                  : (`/(tabs)/${route.name}` as const);
              router.navigate(targetHref as any);
            }
          };

          return (
            <DockTabButton
              key={route.key}
              label={meta.label}
              Icon={meta.Icon}
              isFocused={isFocused}
              isDark={isDark}
              gradientDockActive={colors.gradientDockActive}
              showBadge={showBadge}
              pendingMistakes={pendingMistakes}
              onPress={onPress}
            />
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <ArgusFloatingDock {...props} />}
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        transitionSpec: {
          animation: 'timing',
          config: { duration: 200 },
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Início' }} />
      <Tabs.Screen name="train" options={{ title: 'Praticar' }} />
      <Tabs.Screen name="study" options={{ title: 'Estudar' }} />
      <Tabs.Screen name="copilot" options={{ title: 'Tutor IA' }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  outerShell: {
    paddingHorizontal: 12,
    paddingTop: 6,
  },
  dockCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderRadius: 22,
    borderWidth: 1,
  },
  dockShadowLight: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.09,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  dockShadowDark: {
    shadowColor: '#000000',
    shadowOpacity: 0.55,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  itemSlot: {
    flex: 1,
    position: 'relative',
    paddingHorizontal: 2,
  },
  activePill: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: radius.lg,
    gap: 2,
  },
  inactivePill: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: radius.lg,
    gap: 2,
  },
  activeLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  inactiveLabel: {
    fontFamily: fonts.bold,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  glowBar: {
    position: 'absolute',
    bottom: 2,
    width: 18,
    height: 2,
    borderRadius: 2,
  },
  floatingBadge: {
    position: 'absolute',
    top: -3,
    right: 6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    backgroundColor: '#F43F5E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingBadgeText: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
});
