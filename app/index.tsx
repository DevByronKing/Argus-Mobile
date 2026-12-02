import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { ArgusLogo } from '@/components/ArgusLogo';
import { useAuthStore } from '@/store/useAuthStore';
import { ARGUS_BRAND } from '@/theme/brand';
import { fonts, useAppTheme } from '@/theme/tokens';

/**
 * SplashScreen oficial Argus:
 * - Fundo Obsidian (#080C14) / Papel Editorial (#F8FAFC) + Halo Radial Cobalt/Cyan
 * - Anel circular fino concêntrico SVG (#2563EB -> #38BDF8) com progresso animado
 * - Medalhão oficial Obsidian Squircle + Barra minimalista de 4px
 */
export default function SplashIndex() {
  const router = useRouter();
  const { isDark } = useAppTheme();
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const hasRehydrated = useAuthStore((s) => s.hasRehydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isDemoMode = useAuthStore((s) => s.isDemoMode);
  const onboardingCompleted = useAuthStore((s) => s.onboardingCompleted);

  const [progress, setProgress] = useState(8);
  const [minDelayDone, setMinDelayDone] = useState(false);

  const [fadeAnim] = useState(() => new Animated.Value(0));
  const [scaleAnim] = useState(() => new Animated.Value(0.92));

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 550,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();

    const durationMs = 1150;
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      setProgress(pct);
      if (elapsed >= durationMs) {
        clearInterval(interval);
        setMinDelayDone(true);
      }
    }, 35);

    return () => clearInterval(interval);
  }, [fadeAnim, scaleAnim]);

  useEffect(() => {
    if (!isHydrated || !hasRehydrated || !minDelayDone) return;

    // Funil de baixa fricção: novos usuários fazem o onboarding e recebem seu plano antes de criar conta
    if (!isAuthenticated && !isDemoMode) {
      router.replace(onboardingCompleted ? '/(auth)/login' : '/onboarding');
      return;
    }

    if (!onboardingCompleted) {
      router.replace('/onboarding');
      return;
    }

    router.replace('/(tabs)');
  }, [
    isHydrated,
    hasRehydrated,
    minDelayDone,
    isAuthenticated,
    isDemoMode,
    onboardingCompleted,
    router,
  ]);

  const ringRadius = 72;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference * (1 - progress / 100);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? ARGUS_BRAND.colors.obsidian : ARGUS_BRAND.colors.paper },
      ]}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Halo radial suave */}
      <View style={styles.haloWrap} pointerEvents="none">
        <Svg width={360} height={360} viewBox="0 0 360 360">
          <Defs>
            <RadialGradient id="splashHalo" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={ARGUS_BRAND.colors.cobalt} stopOpacity={isDark ? '0.24' : '0.16'} />
              <Stop offset="50%" stopColor={ARGUS_BRAND.colors.cyan} stopOpacity={isDark ? '0.10' : '0.06'} />
              <Stop offset="100%" stopColor={isDark ? ARGUS_BRAND.colors.obsidian : ARGUS_BRAND.colors.paper} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="360" height="360" fill="url(#splashHalo)" />
        </Svg>
      </View>

      <Animated.View
        style={[
          styles.centerBox,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={styles.ringContainer}>
          <Svg
            width={160}
            height={160}
            viewBox="0 0 160 160"
            style={styles.ringSvg}
          >
            <Defs>
              <SvgLinearGradient
                id="argusCleanRing"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <Stop offset="0%" stopColor={ARGUS_BRAND.colors.cobalt} />
                <Stop offset="100%" stopColor={ARGUS_BRAND.colors.cyan} />
              </SvgLinearGradient>
            </Defs>
            <Circle
              cx="80"
              cy="80"
              r={ringRadius}
              fill="none"
              stroke={isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)'}
              strokeWidth="2.5"
            />
            <Circle
              cx="80"
              cy="80"
              r={ringRadius}
              fill="none"
              stroke="url(#argusCleanRing)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 80 80)"
            />
          </Svg>

          <View
            style={[
              styles.medallionOuter,
              {
                backgroundColor: isDark ? ARGUS_BRAND.colors.obsidian : '#FFFFFF',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.10)' : '#E2E8F0',
              },
            ]}
          >
            <ArgusLogo size={98} forceDark={isDark} />
          </View>
        </View>

        <Text style={[styles.title, { color: isDark ? '#FFFFFF' : ARGUS_BRAND.colors.navy }]}>
          {ARGUS_BRAND.name}
        </Text>
        <Text
          style={[
            styles.titleSub,
            { color: isDark ? ARGUS_BRAND.colors.cyan : ARGUS_BRAND.colors.cobalt },
          ]}
        >
          {ARGUS_BRAND.shortTagline}
        </Text>

        <View
          style={[
            styles.barTrack,
            { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.08)' },
          ]}
        >
          <LinearGradient
            colors={[ARGUS_BRAND.colors.cobalt, ARGUS_BRAND.colors.cyan]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.barFill, { width: `${Math.max(progress, 8)}%` }]}
          />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080C14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  haloWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBox: {
    width: '100%',
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringContainer: {
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringSvg: {
    position: 'absolute',
    inset: 0,
  },
  medallionOuter: {
    width: 122,
    height: 122,
    borderRadius: 61,
    backgroundColor: '#080C14',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOpacity: 0.45,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  title: {
    width: '100%',
    marginTop: 20,
    fontFamily: fonts.extrabold,
    fontSize: 34,
    lineHeight: 44,
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: -0.4,
    includeFontPadding: true,
  },
  titleSub: {
    width: '100%',
    marginTop: 4,
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 20,
    color: '#38BDF8',
    textAlign: 'center',
    letterSpacing: 0.3,
    includeFontPadding: true,
  },
  barTrack: {
    marginTop: 18,
    width: 128,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
  },
});
