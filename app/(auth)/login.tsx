import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowRight,
  Lock,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { ArgusLogo } from '@/components/ArgusLogo';
import { GoogleAIEngineBadge } from '@/components/GoogleAIEngineBadge';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { GoogleLogo } from '@/components/ui/GoogleLogo';
import { InputField } from '@/components/ui/InputField';
import { haptics } from '@/services/haptics';
import { getSupabaseOAuthUrl } from '@/services/supabaseSync';
import { useAuthStore } from '@/store/useAuthStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

export default function LoginScreen() {
  const router = useRouter();
  const { colors, isDark, toggleTheme } = useAppTheme();
  const login = useAuthStore((s) => s.login);
  const enterDemoMode = useAuthStore((s) => s.enterDemoMode);
  const handleOAuthToken = useAuthStore((s) => s.handleOAuthToken);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const routeAfterEntry = () => {
    const completed = useAuthStore.getState().onboardingCompleted;
    router.replace(completed ? '/(tabs)' : '/onboarding');
  };

  const handleLogin = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Informe seu e-mail e senha para entrar.');
      haptics.notifyWarning();
      return;
    }

    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
      haptics.notifySuccess();
      routeAfterEntry();
    } catch (err: any) {
      haptics.notifyError();
      setError(err?.message || 'Credenciais inválidas ou erro de rede.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    try {
      const oauthUrl = await getSupabaseOAuthUrl('argus-app://auth/callback');
      if (!oauthUrl) {
        setError(
          'Login com Google requer EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY no .env.local. Entre com E-mail e Senha ou use o Modo Visitante.'
        );
        return;
      }

      const result = await WebBrowser.openAuthSessionAsync(
        oauthUrl,
        'argus-app://auth/callback'
      );
      if (result.type === 'success' && result.url) {
        const match = result.url.match(/[#?&](?:access_token|token)=([^&]+)/);
        if (match?.[1]) {
          await handleOAuthToken(decodeURIComponent(match[1]));
          haptics.notifySuccess();
          routeAfterEntry();
        }
      }
    } catch {
      setError('Não foi possível abrir a autenticação Google.');
    }
  };

  const handleDemo = () => {
    haptics.tapMedium();
    enterDemoMode();
    routeAfterEntry();
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <View style={styles.topRow}>
          <Badge label="Acelerador de Precisão • Bancas 2026" tone="brand" hasDot />
          <Pressable
            onPress={() => {
              haptics.tapLight();
              toggleTheme();
            }}
            style={[
              styles.themeBtn,
              {
                backgroundColor: colors.bgSurface,
                borderColor: colors.borderStrong,
              },
            ]}
          >
            {isDark ? (
              <Sun size={16} color="#FBBF24" />
            ) : (
              <Moon size={16} color="#2563EB" />
            )}
          </Pressable>
        </View>

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.hero}>
              <ArgusLogo size={64} showWordmark subtitle="Acelerador Cognitivo" />
              <GoogleAIEngineBadge variant="hero" style={{ marginTop: 14 }} />
            </View>

            <Card elevated hero style={styles.card}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                Entrar no Ecossistema Argus
              </Text>
              <Text style={[styles.cardSub, { color: colors.textMuted }]}>
                Inteligência artificial aplicada a estudos de alta performance para concursos públicos.
              </Text>

              {error ? (
                <View
                  style={[
                    styles.errorBox,
                    {
                      backgroundColor: colors.accentRedSoft,
                      borderColor: 'rgba(225, 29, 72, 0.35)',
                    },
                  ]}
                >
                  <Text style={[styles.errorText, { color: colors.accentRed }]}>
                    {error}
                  </Text>
                </View>
              ) : null}

              <View style={styles.form}>
                <InputField
                  label="E-mail"
                  placeholder="voce@email.com"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                />

                <InputField
                  label="Senha"
                  placeholder="Sua senha"
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />

                <Pressable
                  onPress={() => router.push('/(auth)/forgot-password')}
                  style={styles.forgotLink}
                >
                  <Text
                    style={[styles.forgotText, { color: colors.accentPrimary }]}
                  >
                    Esqueci minha senha
                  </Text>
                </Pressable>

                <Button
                  title="Entrar na Plataforma"
                  onPress={handleLogin}
                  loading={loading}
                  icon={<Lock size={17} color="#FFFFFF" />}
                />

                <Button
                  title="Continuar com Google"
                  variant="secondary"
                  onPress={handleGoogleLogin}
                  icon={<GoogleLogo size={18} />}
                />
              </View>
            </Card>

            <View style={styles.footerActions}>
              <Button
                title="Fazer Diagnóstico Grátis (Modo Visitante)"
                variant="ghost"
                onPress={handleDemo}
                icon={<Sparkles size={16} color={colors.accentGreen} />}
              />

              <Pressable
                onPress={() => router.push('/(auth)/register')}
                style={styles.registerRow}
              >
                <Text
                  style={[
                    styles.registerPrompt,
                    { color: colors.textSecondary },
                  ]}
                >
                  Ainda não tem conta?
                </Text>
                <Text
                  style={[styles.registerLink, { color: colors.accentPrimary }]}
                >
                  Criar conta
                </Text>
                <ArrowRight size={15} color={colors.accentPrimary} />
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  themeBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    gap: 12,
  },
  hero: {
    alignItems: 'center',
    gap: 6,
  },
  headline: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 22,
    letterSpacing: -0.3,
    paddingHorizontal: 8,
  },
  card: {
    gap: 9,
    padding: 16,
  },
  cardTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.lg,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  cardSub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 10,
  },
  errorText: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
  },
  form: {
    gap: 10,
    marginTop: 2,
  },
  forgotLink: {
    alignSelf: 'flex-end',
  },
  forgotText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  footerActions: {
    gap: 4,
    alignItems: 'center',
  },
  registerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  registerPrompt: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
  },
  registerLink: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
});
