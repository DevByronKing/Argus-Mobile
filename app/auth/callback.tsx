import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArgusLogo } from '@/components/ArgusLogo';
import { extractOAuthTokenFromUrl } from '@/lib/oauthDeepLink';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { fonts, fontSize } from '@/theme/tokens';

export default function OAuthCallbackScreen() {
  const router = useRouter();
  const handleOAuthToken = useAuthStore((s) => s.handleOAuthToken);
  const currentUrl = Linking.useURL();
  const processedRef = useRef(false);
  const [statusText, setStatusText] = useState('Concluindo seu acesso seguro…');

  useEffect(() => {
    let active = true;

    const finishNavigation = () => {
      if (!active) return;
      const completed = useAuthStore.getState().onboardingCompleted;
      router.replace(completed ? '/(tabs)' : '/onboarding');
    };

    const tryProcessUrl = async (url?: string | null) => {
      if (!url || processedRef.current) return false;
      const token = extractOAuthTokenFromUrl(url);
      if (!token) return false;
      processedRef.current = true;
      try {
        await handleOAuthToken(token);
        haptics.notifySuccess();
        finishNavigation();
        return true;
      } catch {
        if (!active) return true;
        setStatusText('Não foi possível validar sua sessão. Voltando…');
        setTimeout(() => {
          if (active) router.replace('/(auth)/login');
        }, 900);
        return true;
      }
    };

    (async () => {
      if (await tryProcessUrl(currentUrl)) return;
      const initial = await Linking.getInitialURL().catch(() => null);
      if (await tryProcessUrl(initial)) return;

      // Caso o handler global (_layout.tsx) já tenha autenticado a sessão
      setTimeout(() => {
        if (!active || processedRef.current) return;
        const auth = useAuthStore.getState();
        if (auth.isAuthenticated) {
          processedRef.current = true;
          finishNavigation();
        } else {
          setStatusText('Retornando para a tela de login…');
          setTimeout(() => {
            if (active && !processedRef.current) {
              router.replace('/(auth)/login');
            }
          }, 700);
        }
      }, 1500);
    })();

    const sub = Linking.addEventListener('url', (event) => {
      tryProcessUrl(event.url);
    });

    return () => {
      active = false;
      sub.remove();
    };
  }, [currentUrl, handleOAuthToken, router]);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ArgusLogo size={64} variant="squircle" showWordmark forceDark />
      <ActivityIndicator size="large" color="#38BDF8" style={styles.spinner} />
      <Text style={styles.caption}>{statusText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#080C14',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 18,
  },
  spinner: {
    marginTop: 8,
  },
  caption: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: '#94A3B8',
    textAlign: 'center',
  },
});
