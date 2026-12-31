import React, { useEffect, useRef, useState } from 'react';
import {
  AppState,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
  type AppStateStatus,
} from 'react-native';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import * as Linking from 'expo-linking';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Lock, Sparkles, X } from 'lucide-react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { ArgusLogo } from '@/components/ArgusLogo';
import { Button } from '@/components/ui/Button';
import { flashcardMatchesExam, mistakeMatchesExam } from '@/lib/examScope';
import { extractOAuthTokenFromUrl } from '@/lib/oauthDeepLink';
import { toLocalDateKey } from '@/lib/studyStreak';
import { appUpdatesService } from '@/services/appUpdates';
import { biometricsService } from '@/services/biometrics';
import { notificationsService } from '@/services/notifications';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

function syncScheduledNotifications() {
  const study = useStudyStore.getState();
  const prefs = study.notificationPrefs;
  if (!prefs?.enabled) return;
  const auth = useAuthStore.getState();
  const activeExam = study.activeExam;
  const today = toLocalDateKey();
  const dueFlashcardsCount = study.flashcards.filter(
    (c) =>
      flashcardMatchesExam(c, activeExam) &&
      new Date(c.nextReviewDate).getTime() <= Date.now()
  ).length;
  const pendingMistakesCount = study.mistakes.filter(
    (m) => !m.isOvercome && mistakeMatchesExam(m, activeExam)
  ).length;
  notificationsService
    .syncAllNotifications({
      prefs,
      studentName: auth.studentProfile.name,
      activeExam,
      dueFlashcardsCount,
      pendingMistakesCount,
      streakDays: study.metrics.streakDays || 0,
      studiedToday: study.metrics.lastActiveDate === today,
    })
    .catch(() => {});
}

interface UpdateReadyBannerProps {
  visible: boolean;
  applying: boolean;
  onApply: () => void;
  onDismiss: () => void;
}

function UpdateReadyBanner({
  visible,
  applying,
  onApply,
  onDismiss,
}: UpdateReadyBannerProps) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();

  if (!visible) return null;

  return (
    <View
      style={[
        styles.updateBanner,
        {
          top: insets.top + 10,
          backgroundColor: colors.bgSurface,
          borderColor: colors.borderStrong,
        },
      ]}
    >
      <View
        style={[
          styles.updateBannerIcon,
          { backgroundColor: colors.accentPrimarySoft },
        ]}
      >
        <Sparkles size={16} color={colors.accentPrimary} />
      </View>
      <View style={styles.updateBannerCopy}>
        <Text
          style={[styles.updateBannerTitle, { color: colors.textPrimary }]}
          numberOfLines={1}
        >
          Nova atualização do Argus pronta
        </Text>
        <Text
          style={[styles.updateBannerSub, { color: colors.textSecondary }]}
          numberOfLines={1}
        >
          Toque para aplicar as últimas melhorias.
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Atualizar aplicativo agora"
        disabled={applying}
        onPress={onApply}
        style={[
          styles.updateBannerBtn,
          {
            backgroundColor: colors.accentPrimary,
            opacity: applying ? 0.65 : 1,
          },
        ]}
      >
        <Text style={styles.updateBannerBtnText}>
          {applying ? 'Aplicando...' : 'Atualizar'}
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Fechar aviso de atualização"
        hitSlop={8}
        onPress={onDismiss}
        style={styles.updateBannerClose}
      >
        <X size={16} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  const { colors, isDark } = useAppTheme();
  const systemColorScheme = useColorScheme();
  const isLockDark = systemColorScheme ? systemColorScheme === 'dark' : isDark;

  const hydrateSession = useAuthStore((s) => s.hydrateSession);
  const refreshSession = useAuthStore((s) => s.refreshSession);
  const handleOAuthToken = useAuthStore((s) => s.handleOAuthToken);
  const biometricLockEnabled = useStudyStore((s) => s.biometricLockEnabled);
  const recordDailyActivity = useStudyStore((s) => s.recordDailyActivity);

  const [isBiometricLocked, setIsBiometricLocked] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [applyingUpdate, setApplyingUpdate] = useState(false);
  const appStateRef = useRef<string | null | undefined>(AppState.currentState);
  const lastHandledTokenRef = useRef<string | null>(null);

  useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  const handleBiometricUnlock = async () => {
    const ok = await biometricsService.authenticate(
      'Desbloqueie seu Passaporte Cognitivo Argus'
    );
    if (ok) {
      setIsBiometricLocked(false);
    }
  };

  const handleApplyUpdate = async () => {
    if (applyingUpdate) return;
    setApplyingUpdate(true);
    try {
      await appUpdatesService.applyDownloadedUpdate();
    } finally {
      setApplyingUpdate(false);
    }
  };

  useEffect(() => {
    const runOtaCheck = () => {
      appUpdatesService
        .checkAndDownloadUpdate()
        .then((res) => {
          if (res.status === 'downloaded') {
            setUpdateReady(true);
          }
        })
        .catch(() => {});
    };

    hydrateSession();
    recordDailyActivity();
    syncScheduledNotifications();
    runOtaCheck();

    const sub = AppState.addEventListener(
      'change',
      (nextState: AppStateStatus) => {
        const prev = appStateRef.current;
        appStateRef.current = nextState;

        if (nextState === 'active') {
          refreshSession();
          recordDailyActivity();
          syncScheduledNotifications();
          runOtaCheck();
          if (
            Platform.OS !== 'web' &&
            prev === 'background' &&
            useStudyStore.getState().biometricLockEnabled
          ) {
            setIsBiometricLocked(true);
            biometricsService
              .authenticate('Desbloqueie seu Passaporte Cognitivo Argus')
              .then((ok) => {
                if (ok) setIsBiometricLocked(false);
              })
              .catch(() => {});
          }
        }
      }
    );

    const handleDeepLink = (url: string | null) => {
      if (!url) return;
      const token = extractOAuthTokenFromUrl(url);
      if (token && token !== lastHandledTokenRef.current) {
        lastHandledTokenRef.current = token;
        handleOAuthToken(token);
      }
    };

    Linking.getInitialURL().then(handleDeepLink).catch(() => {});
    const linkSub = Linking.addEventListener('url', (event) => {
      handleDeepLink(event.url);
    });

    return () => {
      sub.remove();
      linkSub.remove();
    };
  }, [hydrateSession, refreshSession, handleOAuthToken, recordDailyActivity]);

  const showBiometricLock = biometricLockEnabled && isBiometricLocked;

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bgCanvas },
          animation:
            Platform.OS === 'ios' ? 'ios_from_right' : 'fade_from_bottom',
          animationDuration: 220,
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            contentStyle: { backgroundColor: isLockDark ? '#080C14' : '#F8FAFC' },
          }}
        />
        <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
        <Stack.Screen name="auth/callback" options={{ animation: 'fade' }} />
        <Stack.Screen name="+not-found" options={{ animation: 'fade' }} />
        <Stack.Screen name="onboarding/index" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="simulator" />
        <Stack.Screen name="mock-exam" />
        <Stack.Screen name="flashcards" />
        <Stack.Screen name="mistakes" />
        <Stack.Screen name="discursive" />
        <Stack.Screen name="summaries" />
        <Stack.Screen name="psychometrics" />
        <Stack.Screen name="achievements" />
        <Stack.Screen name="radar" />
        <Stack.Screen name="analytics" />
        <Stack.Screen name="guided-plan" />
        <Stack.Screen name="exam-stages" />
        <Stack.Screen name="support" />
        <Stack.Screen name="upgrade" options={{ presentation: 'modal' }} />
      </Stack>

      <UpdateReadyBanner
        visible={updateReady && !showBiometricLock}
        applying={applyingUpdate}
        onApply={handleApplyUpdate}
        onDismiss={() => setUpdateReady(false)}
      />

      {showBiometricLock && (
        <View
          style={[
            styles.lockOverlay,
            { backgroundColor: isLockDark ? '#080C14' : '#F8FAFC' },
          ]}
        >
          <StatusBar style={isLockDark ? 'light' : 'dark'} />
          <ArgusLogo size={68} showWordmark forceDark={isLockDark} />
          <Text
            style={[
              styles.lockTitle,
              { color: isLockDark ? '#FFFFFF' : '#0F172A' },
            ]}
          >
            Passaporte Cognitivo Protegido
          </Text>
          <Text
            style={[
              styles.lockSub,
              { color: isLockDark ? '#94A3B8' : '#64748B' },
            ]}
          >
            Confirme sua identidade com Face ID ou biometria para retomar seus estudos.
          </Text>
          <View style={styles.lockBtnWrap}>
            <Button
              title="Desbloquear com Biometria"
              onPress={handleBiometricUnlock}
              icon={<Lock size={16} color="#FFFFFF" />}
            />
          </View>
        </View>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  updateBanner: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 998,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.lg,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
  updateBannerIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  updateBannerCopy: {
    flex: 1,
    gap: 1,
  },
  updateBannerTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  updateBannerSub: {
    fontFamily: fonts.regular,
    fontSize: 11,
  },
  updateBannerBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  updateBannerBtnText: {
    fontFamily: fonts.bold,
    color: '#FFFFFF',
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  updateBannerClose: {
    padding: 4,
  },
  lockOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: '#060913',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 14,
    zIndex: 999,
  },
  lockTitle: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: fontSize.xl,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 8,
  },
  lockSub: {
    fontFamily: fonts.regular,
    color: '#94A3B8',
    fontSize: fontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
  },
  lockBtnWrap: {
    width: '100%',
    maxWidth: 300,
    marginTop: 10,
  },
});
