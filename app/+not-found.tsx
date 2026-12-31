import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Compass } from 'lucide-react-native';
import { ArgusLogo } from '@/components/ArgusLogo';
import { Button } from '@/components/ui/Button';
import {
  extractOAuthTokenFromUrl,
  isOAuthCallbackUrl,
} from '@/lib/oauthDeepLink';
import { useAuthStore } from '@/store/useAuthStore';
import { fonts, fontSize, useAppTheme } from '@/theme/tokens';

export default function NotFoundScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const currentUrl = Linking.useURL();
  const handleOAuthToken = useAuthStore((s) => s.handleOAuthToken);
  const handledRef = useRef(false);
  const [rescuing, setRescuing] = useState(false);

  useEffect(() => {
    let active = true;
    const rescueIfOAuth = async () => {
      const candidate =
        currentUrl || (await Linking.getInitialURL().catch(() => null));
      if (!candidate || !isOAuthCallbackUrl(candidate) || handledRef.current) {
        return;
      }
      handledRef.current = true;
      setRescuing(true);
      const token = extractOAuthTokenFromUrl(candidate);
      if (token) {
        try {
          await handleOAuthToken(token);
          if (!active) return;
          const completed = useAuthStore.getState().onboardingCompleted;
          router.replace(completed ? '/(tabs)' : '/onboarding');
          return;
        } catch {}
      }
      if (active) {
        router.replace(
          useAuthStore.getState().isAuthenticated ? '/(tabs)' : '/(auth)/login'
        );
      }
    };
    rescueIfOAuth();
    return () => {
      active = false;
    };
  }, [currentUrl, handleOAuthToken, router]);

  if (rescuing) {
    return (
      <View style={[styles.root, { backgroundColor: '#080C14' }]}>
        <StatusBar style="light" />
        <ArgusLogo size={60} variant="squircle" showWordmark forceDark />
        <ActivityIndicator size="large" color="#38BDF8" />
        <Text style={styles.rescueText}>Redirecionando sua sessão…</Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bgCanvas }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ArgusLogo size={56} variant="squircle" />
      <Text style={[styles.title, { color: colors.textPrimary }]}>
        Tela não encontrada
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        O endereço acessado não existe ou foi atualizado. Volte para o painel
        principal para continuar estudando.
      </Text>
      <View style={styles.btnWrap}>
        <Button
          title="Voltar para o Início"
          onPress={() => router.replace('/')}
          icon={<Compass size={16} color="#FFFFFF" />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 14,
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xl,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 320,
  },
  rescueText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: '#94A3B8',
    textAlign: 'center',
  },
  btnWrap: {
    width: '100%',
    maxWidth: 260,
    marginTop: 8,
  },
});
