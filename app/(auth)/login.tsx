import React, { useRef, useState } from 'react';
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
  AlertCircle,
  ArrowRight,
  Lock,
  LogIn,
  Mail,
  Moon,
  ShieldCheck,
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
import { InputField, type TextInputRef } from '@/components/ui/InputField';
import { LEGAL_URLS } from '@/services/api';
import { haptics } from '@/services/haptics';
import {
  getSupabaseOAuthUrl,
  isSupabaseConfigured,
} from '@/services/supabaseSync';
import { useAuthStore } from '@/store/useAuthStore';
import { ARGUS_BRAND } from '@/theme/brand';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

WebBrowser.maybeCompleteAuthSession();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const router = useRouter();
  const { colors, isDark, toggleTheme } = useAppTheme();
  const login = useAuthStore((s) => s.login);
  const enterDemoMode = useAuthStore((s) => s.enterDemoMode);
  const handleOAuthToken = useAuthStore((s) => s.handleOAuthToken);

  const passwordRef = useRef<TextInputRef>(null);
  const googleEnabled = isSupabaseConfigured();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const routeAfterEntry = () => {
    const completed = useAuthStore.getState().onboardingCompleted;
    router.replace(completed ? '/(tabs)' : '/onboarding');
  };

  const handleLogin = async () => {
    if (loading || googleLoading) return;
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setError('Informe seu e-mail e senha para entrar.');
      haptics.notifyWarning();
      return;
    }

    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setError('Digite um endereço de e-mail válido.');
      haptics.notifyWarning();
      return;
    }

    setLoading(true);
    try {
      await login(normalizedEmail, password);
      haptics.notifySuccess();
      routeAfterEntry();
    } catch (err: any) {
      haptics.notifyError();
      setError(err?.message || 'Credenciais inválidas ou erro de conexão.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (loading || googleLoading) return;
    setError(null);
    setGoogleLoading(true);
    try {
      const oauthUrl = await getSupabaseOAuthUrl('argus-app://auth/callback');
      if (!oauthUrl) {
        setError('Autenticação Google indisponível no momento.');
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
      setError('Não foi possível concluir a autenticação com o Google.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleDemo = () => {
    if (loading || googleLoading) return;
    haptics.tapMedium();
    enterDemoMode();
    routeAfterEntry();
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <View style={styles.topRow}>
          <Badge label="Argus • Bancas 2026" tone="brand" hasDot />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'
            }
            hitSlop={8}
            onPress={() => {
              haptics.tapLight();
              toggleTheme();
            }}
            style={({ pressed }) => [
              styles.themeBtn,
              {
                backgroundColor: colors.bgSurface,
                borderColor: colors.borderStrong,
              },
              pressed && { opacity: 0.78, transform: [{ scale: 0.95 }] },
            ]}
          >
            {isDark ? (
              <Sun size={17} color="#FBBF24" />
            ) : (
              <Moon size={17} color="#2563EB" />
            )}
          </Pressable>
        </View>

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.hero}>
              <ArgusLogo
                size={56}
                variant="stacked"
                subtitle={ARGUS_BRAND.tagline}
              />
              <GoogleAIEngineBadge variant="compact" style={styles.aiBadge} />
            </View>

            <Card elevated hero style={styles.card}>
              <View style={styles.cardHead}>
                <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                  Acesse sua conta
                </Text>
                <Text style={[styles.cardSub, { color: colors.textMuted }]}>
                  Sincronize seu edital, simulados e flashcards com o Argus Web.
                </Text>
              </View>

              {error ? (
                <View
                  accessibilityRole="alert"
                  style={[
                    styles.errorBox,
                    {
                      backgroundColor: colors.accentRedSoft,
                      borderColor: 'rgba(225, 29, 72, 0.35)',
                    },
                  ]}
                >
                  <AlertCircle size={16} color={colors.accentRed} />
                  <Text style={[styles.errorText, { color: colors.accentRed }]}>
                    {error}
                  </Text>
                </View>
              ) : null}

              <View style={styles.form}>
                <InputField
                  label="E-mail"
                  placeholder="voce@email.com"
                  leftIcon={<Mail size={16} color={colors.textMuted} />}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  textContentType="emailAddress"
                  keyboardType="email-address"
                  returnKeyType="next"
                  blurOnSubmit={false}
                  editable={!loading && !googleLoading}
                  value={email}
                  onChangeText={(txt) => {
                    setEmail(txt);
                    if (error) setError(null);
                  }}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />

                <View style={styles.passwordGroup}>
                  <InputField
                    ref={passwordRef}
                    label="Senha"
                    placeholder="Digite sua senha"
                    leftIcon={<Lock size={16} color={colors.textMuted} />}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="password"
                    textContentType="password"
                    secureTextEntry
                    returnKeyType="done"
                    editable={!loading && !googleLoading}
                    value={password}
                    onChangeText={(txt) => {
                      setPassword(txt);
                      if (error) setError(null);
                    }}
                    onSubmitEditing={handleLogin}
                  />

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Esqueci minha senha"
                    hitSlop={8}
                    onPress={() => {
                      haptics.tapLight();
                      router.push('/(auth)/forgot-password');
                    }}
                    style={styles.forgotLink}
                  >
                    <Text
                      style={[
                        styles.forgotText,
                        { color: colors.accentPrimary },
                      ]}
                    >
                      Esqueci minha senha
                    </Text>
                  </Pressable>
                </View>

                <Button
                  title="Entrar na Plataforma"
                  onPress={handleLogin}
                  loading={loading}
                  disabled={googleLoading}
                  icon={<LogIn size={17} color="#FFFFFF" />}
                />

                <View style={styles.dividerRow}>
                  <View
                    style={[
                      styles.dividerLine,
                      { backgroundColor: colors.borderSubtle },
                    ]}
                  />
                  <Text
                    style={[styles.dividerLabel, { color: colors.textMuted }]}
                  >
                    ou
                  </Text>
                  <View
                    style={[
                      styles.dividerLine,
                      { backgroundColor: colors.borderSubtle },
                    ]}
                  />
                </View>

                {googleEnabled ? (
                  <Button
                    title="Continuar com Google"
                    variant="secondary"
                    loading={googleLoading}
                    disabled={loading}
                    onPress={handleGoogleLogin}
                    icon={<GoogleLogo size={18} />}
                  />
                ) : null}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Entrar no Modo Visitante sem cadastro"
                  onPress={handleDemo}
                  disabled={loading || googleLoading}
                  style={({ pressed }) => [
                    styles.guestBtn,
                    {
                      backgroundColor: colors.bgElevated,
                      borderColor: colors.borderStrong,
                    },
                    pressed && { opacity: 0.85, transform: [{ scale: 0.985 }] },
                  ]}
                >
                  <View
                    style={[
                      styles.guestIconWrap,
                      { backgroundColor: colors.accentGreenSoft },
                    ]}
                  >
                    <Sparkles size={16} color={colors.accentGreen} />
                  </View>
                  <View style={styles.guestTextBox}>
                    <Text
                      style={[
                        styles.guestTitle,
                        { color: colors.textPrimary },
                      ]}
                    >
                      Entrar no Modo Visitante
                    </Text>
                    <Text
                      style={[styles.guestSub, { color: colors.textMuted }]}
                    >
                      Teste simulados, flashcards SM-2 e IA sem cadastro
                    </Text>
                  </View>
                  <ArrowRight size={16} color={colors.textMuted} />
                </Pressable>
              </View>
            </Card>

            <View style={styles.footerActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Criar nova conta Argus"
                hitSlop={8}
                onPress={() => {
                  haptics.tapLight();
                  router.push('/(auth)/register');
                }}
                style={({ pressed }) => [
                  styles.registerRow,
                  pressed && { opacity: 0.75 },
                ]}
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

              <View style={styles.trustRow}>
                <ShieldCheck size={13} color={colors.accentGreen} />
                <Text style={[styles.trustText, { color: colors.textMuted }]}>
                  Conexão segura • Mesma conta do Argus Web
                </Text>
              </View>

              <View style={styles.legalLinksRow}>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel="Abrir Termos de Uso"
                  hitSlop={6}
                  onPress={() => {
                    haptics.tapLight();
                    WebBrowser.openBrowserAsync(LEGAL_URLS.terms);
                  }}
                >
                  <Text
                    style={[
                      styles.legalLinkText,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Termos de Uso
                  </Text>
                </Pressable>
                <Text style={[styles.legalDot, { color: colors.textMuted }]}>
                  •
                </Text>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel="Abrir Política de Privacidade"
                  hitSlop={6}
                  onPress={() => {
                    haptics.tapLight();
                    WebBrowser.openBrowserAsync(LEGAL_URLS.privacy);
                  }}
                >
                  <Text
                    style={[
                      styles.legalLinkText,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Política de Privacidade
                  </Text>
                </Pressable>
              </View>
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
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 4,
  },
  themeBtn: {
    width: 40,
    height: 40,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 16,
  },
  hero: {
    alignItems: 'center',
  },
  aiBadge: {
    marginTop: 10,
  },
  card: {
    gap: 14,
    padding: 18,
  },
  cardHead: {
    gap: 4,
  },
  cardTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xl,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  cardSub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 11,
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  form: {
    gap: 12,
  },
  passwordGroup: {
    gap: 6,
  },
  forgotLink: {
    alignSelf: 'flex-end',
    paddingVertical: 2,
  },
  forgotText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerLabel: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  guestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  guestIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestTextBox: {
    flex: 1,
    gap: 1,
  },
  guestTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  guestSub: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 15,
  },
  footerActions: {
    gap: 8,
    alignItems: 'center',
  },
  registerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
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
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  trustText: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  legalLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 2,
  },
  legalLinkText: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    textDecorationLine: 'underline',
  },
  legalDot: {
    fontSize: 11,
  },
});
