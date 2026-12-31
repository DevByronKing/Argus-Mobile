import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  KeyboardAvoidingView,
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlertCircle,
  ChevronDown,
  Lock,
  Mail,
} from 'lucide-react-native';
import { ArgusLogo } from '@/components/ArgusLogo';
import { AppleLogo } from '@/components/ui/AppleLogo';
import { Button } from '@/components/ui/Button';
import { GoogleLogo } from '@/components/ui/GoogleLogo';
import { InputField, type TextInputRef } from '@/components/ui/InputField';
import { extractOAuthTokenFromUrl } from '@/lib/oauthDeepLink';
import { LEGAL_URLS } from '@/services/api';
import { haptics } from '@/services/haptics';
import {
  getSupabaseOAuthUrl,
  isSupabaseConfigured,
  type OAuthProvider,
} from '@/services/supabaseSync';
import { useAuthStore } from '@/store/useAuthStore';
import { ARGUS_BRAND } from '@/theme/brand';
import { fonts, fontSize, radius } from '@/theme/tokens';

WebBrowser.maybeCompleteAuthSession();

const AUTH_BACKDROP = require('../../assets/brand/auth-backdrop.jpg');
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LastUsedBadge({ onLightButton = false }: { onLightButton?: boolean }) {
  return (
    <View
      pointerEvents="none"
      style={[
        styles.lastUsedPill,
        onLightButton ? styles.lastUsedPillOnLight : styles.lastUsedPillOnDark,
      ]}
    >
      <View
        style={[
          styles.lastUsedDiamond,
          {
            backgroundColor: onLightButton
              ? '#FFFFFF'
              : ARGUS_BRAND.colors.cyan,
          },
        ]}
      />
      <Text
        style={[
          styles.lastUsedText,
          { color: onLightButton ? '#FFFFFF' : ARGUS_BRAND.colors.cyan },
        ]}
      >
        Último usado
      </Text>
    </View>
  );
}

export default function LoginScreen() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const enterDemoMode = useAuthStore((s) => s.enterDemoMode);
  const handleOAuthToken = useAuthStore((s) => s.handleOAuthToken);
  const lastLoginMethod = useAuthStore((s) => s.lastLoginMethod);

  const passwordRef = useRef<TextInputRef>(null);
  const oauthConfigured = isSupabaseConfigured();

  const [emailExpanded, setEmailExpanded] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isBusy = emailLoading || oauthLoading !== null;

  const routeAfterEntry = () => {
    const completed = useAuthStore.getState().onboardingCompleted;
    router.replace(completed ? '/(tabs)' : '/onboarding');
  };

  const toggleEmailForm = (next: boolean) => {
    haptics.tapLight();
    if (Platform.OS !== 'web') {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
    setError(null);
    setEmailExpanded(next);
  };

  const handleSocialAuth = async (provider: OAuthProvider) => {
    if (isBusy) return;
    haptics.tapLight();
    setError(null);

    if (!oauthConfigured) {
      setError(
        `Login com ${provider === 'apple' ? 'Apple' : 'Google'} requer EXPO_PUBLIC_SUPABASE_URL configurado. Use "Continuar com e-mail" ou explore sem conta.`
      );
      return;
    }

    setOauthLoading(provider);
    try {
      const redirectTo =
        Platform.OS === 'web'
          ? Linking.createURL('auth/callback')
          : 'argus-app://auth/callback';
      const oauthUrl = await getSupabaseOAuthUrl(provider, redirectTo);
      if (!oauthUrl) {
        setError(
          `Não foi possível iniciar o login com ${provider === 'apple' ? 'Apple' : 'Google'} agora.`
        );
        return;
      }

      const result = await WebBrowser.openAuthSessionAsync(
        oauthUrl,
        redirectTo
      );
      if (result.type === 'success' && result.url) {
        const token = extractOAuthTokenFromUrl(result.url);
        if (token) {
          await handleOAuthToken(token, provider);
          haptics.notifySuccess();
          routeAfterEntry();
        }
      }
    } catch {
      setError(
        `Falha ao concluir autenticação com ${provider === 'apple' ? 'Apple' : 'Google'}.`
      );
    } finally {
      setOauthLoading(null);
    }
  };

  const handleEmailLogin = async () => {
    if (isBusy) return;
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setError('Informe seu e-mail e senha para continuar.');
      haptics.notifyWarning();
      return;
    }

    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setError('Digite um endereço de e-mail válido.');
      haptics.notifyWarning();
      return;
    }

    setEmailLoading(true);
    try {
      await login(normalizedEmail, password);
      haptics.notifySuccess();
      routeAfterEntry();
    } catch (err: any) {
      haptics.notifyError();
      setError(err?.message || 'Credenciais inválidas ou erro de conexão.');
    } finally {
      setEmailLoading(false);
    }
  };

  const handleExploreWithoutAccount = () => {
    if (isBusy) return;
    haptics.tapLight();
    enterDemoMode();
    routeAfterEntry();
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <ImageBackground
        source={AUTH_BACKDROP}
        style={styles.backdrop}
        resizeMode="cover"
      >
        {/* Gradiente atmosférico sutil ancorado na base para contraste e legibilidade */}
        <LinearGradient
          colors={[
            'rgba(8, 12, 20, 0.14)',
            'rgba(8, 12, 20, 0.28)',
            'rgba(8, 12, 20, 0.86)',
            '#080C14',
          ]}
          locations={[0, 0.42, 0.72, 0.94]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
          {/* Saída discreta para exploração sem cadastro (baixa fricção) */}
          <View style={styles.topBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Explorar sem conta"
              hitSlop={10}
              disabled={isBusy}
              onPress={handleExploreWithoutAccount}
              style={({ pressed }) => [
                styles.skipPill,
                pressed && { opacity: 0.75 },
              ]}
            >
              <Text style={styles.skipText}>Explorar</Text>
            </Pressable>
          </View>

          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <ScrollView
              contentContainerStyle={styles.bottomStage}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              {/* Identidade Visual Limpa: apenas ícone e nome do app acima das ações */}
              <View style={styles.brandBlock}>
                <ArgusLogo size={54} variant="squircle" forceDark />
                <Text style={styles.brandName}>{ARGUS_BRAND.name}</Text>
              </View>

              {error ? (
                <View accessibilityRole="alert" style={styles.errorBanner}>
                  <AlertCircle size={15} color="#FDA4AF" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              {/* Pilha de Autenticação de Baixa Fricção (terço inferior — uso com uma mão) */}
              <View style={styles.authStack}>
                {/* 1) Botão Primário em Destaque: Continuar com Apple */}
                <View style={styles.btnAnchor}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Continuar com Apple"
                    disabled={isBusy}
                    onPress={() => handleSocialAuth('apple')}
                    style={({ pressed }) => [
                      styles.appleBtn,
                      pressed && { opacity: 0.9, transform: [{ scale: 0.988 }] },
                      isBusy && oauthLoading !== 'apple' && { opacity: 0.65 },
                    ]}
                  >
                    {oauthLoading === 'apple' ? (
                      <ActivityIndicator
                        size="small"
                        color={ARGUS_BRAND.colors.obsidian}
                      />
                    ) : (
                      <AppleLogo
                        size={19}
                        color={ARGUS_BRAND.colors.obsidian}
                      />
                    )}
                    <Text style={styles.appleBtnText}>Continuar com Apple</Text>
                  </Pressable>
                  {lastLoginMethod === 'apple' ? (
                    <LastUsedBadge onLightButton />
                  ) : null}
                </View>

                {/* 2) Botão Secundário: Continuar com Google */}
                <View style={styles.btnAnchor}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Continuar com Google"
                    disabled={isBusy}
                    onPress={() => handleSocialAuth('google')}
                    style={({ pressed }) => [
                      styles.googleBtn,
                      pressed && { opacity: 0.88, transform: [{ scale: 0.988 }] },
                      isBusy && oauthLoading !== 'google' && { opacity: 0.65 },
                    ]}
                  >
                    {oauthLoading === 'google' ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <GoogleLogo size={18} />
                    )}
                    <Text style={styles.googleBtnText}>
                      Continuar com Google
                    </Text>
                  </Pressable>
                  {lastLoginMethod === 'google' ? <LastUsedBadge /> : null}
                </View>

                {/* 3) Terciário Discreto: Continuar com e-mail (expande sob demanda) */}
                {!emailExpanded ? (
                  <View style={styles.btnAnchor}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Continuar com e-mail"
                      hitSlop={8}
                      disabled={isBusy}
                      onPress={() => toggleEmailForm(true)}
                      style={({ pressed }) => [
                        styles.emailTriggerBtn,
                        pressed && { opacity: 0.72 },
                      ]}
                    >
                      <Mail size={15} color="rgba(248, 250, 252, 0.78)" />
                      <Text style={styles.emailTriggerText}>
                        Continuar com e-mail
                      </Text>
                    </Pressable>
                    {lastLoginMethod === 'email' ? <LastUsedBadge /> : null}
                  </View>
                ) : (
                  <View style={styles.emailSheet}>
                    <View style={styles.emailSheetHeader}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Ocultar formulário de e-mail"
                        hitSlop={8}
                        onPress={() => toggleEmailForm(false)}
                        style={styles.collapseRow}
                      >
                        <ChevronDown
                          size={16}
                          color="rgba(203, 213, 225, 0.8)"
                        />
                        <Text style={styles.collapseText}>
                          Continuar com e-mail
                        </Text>
                      </Pressable>

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Criar nova conta"
                        hitSlop={8}
                        onPress={() => {
                          haptics.tapLight();
                          router.push('/(auth)/register');
                        }}
                      >
                        <Text style={styles.registerInlineText}>
                          Criar conta
                        </Text>
                      </Pressable>
                    </View>

                    <InputField
                      forceDark
                      placeholder="seu@email.com"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="email"
                      textContentType="emailAddress"
                      keyboardType="email-address"
                      returnKeyType="next"
                      blurOnSubmit={false}
                      value={email}
                      onChangeText={(txt) => {
                        setEmail(txt);
                        if (error) setError(null);
                      }}
                      onSubmitEditing={() => passwordRef.current?.focus()}
                      leftIcon={
                        <Mail size={16} color="rgba(148, 163, 184, 0.9)" />
                      }
                      style={styles.glassInput}
                    />

                    <InputField
                      ref={passwordRef}
                      forceDark
                      placeholder="Senha"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="password"
                      textContentType="password"
                      secureTextEntry
                      returnKeyType="done"
                      value={password}
                      onChangeText={(txt) => {
                        setPassword(txt);
                        if (error) setError(null);
                      }}
                      onSubmitEditing={handleEmailLogin}
                      leftIcon={
                        <Lock size={16} color="rgba(148, 163, 184, 0.9)" />
                      }
                      style={styles.glassInput}
                    />

                    <View style={styles.emailActionsRow}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Esqueci minha senha"
                        hitSlop={8}
                        onPress={() => {
                          haptics.tapLight();
                          router.push('/(auth)/forgot-password');
                        }}
                      >
                        <Text style={styles.forgotText}>
                          Esqueci minha senha
                        </Text>
                      </Pressable>
                    </View>

                    <Button
                      title="Continuar"
                      onPress={handleEmailLogin}
                      loading={emailLoading}
                      disabled={oauthLoading !== null}
                    />
                  </View>
                )}
              </View>

              {/* 5) Rodapé Legal Discreto */}
              <View style={styles.legalFooter}>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel="Política de privacidade"
                  hitSlop={8}
                  onPress={() => {
                    haptics.tapLight();
                    WebBrowser.openBrowserAsync(LEGAL_URLS.privacy);
                  }}
                >
                  <Text style={styles.legalLink}>Política de privacidade</Text>
                </Pressable>
                <Text style={styles.legalSeparator}>•</Text>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel="Termos de uso"
                  hitSlop={8}
                  onPress={() => {
                    haptics.tapLight();
                    WebBrowser.openBrowserAsync(LEGAL_URLS.terms);
                  }}
                >
                  <Text style={styles.legalLink}>Termos de uso</Text>
                </Pressable>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: ARGUS_BRAND.colors.obsidian,
  },
  backdrop: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  skipPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(8, 12, 20, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  skipText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(248, 250, 252, 0.82)',
    letterSpacing: 0.2,
  },
  bottomStage: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 22,
    paddingBottom: 14,
    paddingTop: 40,
    gap: 18,
  },
  brandBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 4,
  },
  brandName: {
    fontFamily: fonts.extrabold,
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.9,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: 'rgba(225, 29, 72, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(251, 113, 133, 0.38)',
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    color: '#FECDD3',
    lineHeight: 17,
  },
  authStack: {
    gap: 12,
  },
  btnAnchor: {
    position: 'relative',
  },
  appleBtn: {
    height: 54,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#000000',
    shadowOpacity: 0.28,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  appleBtnText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    fontWeight: '700',
    color: ARGUS_BRAND.colors.obsidian,
    letterSpacing: -0.2,
  },
  googleBtn: {
    height: 54,
    borderRadius: 15,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  googleBtnText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    fontWeight: '700',
    color: '#F8FAFC',
    letterSpacing: -0.2,
  },
  lastUsedPill: {
    position: 'absolute',
    top: -10,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  lastUsedPillOnLight: {
    backgroundColor: ARGUS_BRAND.colors.cobalt,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  lastUsedPillOnDark: {
    backgroundColor: '#0B1324',
    borderColor: 'rgba(56, 189, 248, 0.45)',
  },
  lastUsedDiamond: {
    width: 4.5,
    height: 4.5,
    borderRadius: 1,
    transform: [{ rotate: '45deg' }],
  },
  lastUsedText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  emailTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    paddingHorizontal: 18,
    marginTop: 2,
  },
  emailTriggerText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(248, 250, 252, 0.84)',
  },
  emailSheet: {
    marginTop: 4,
    padding: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(15, 23, 42, 0.84)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    gap: 10,
  },
  emailSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  collapseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  collapseText: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    color: 'rgba(203, 213, 225, 0.85)',
  },
  registerInlineText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: ARGUS_BRAND.colors.cyan,
  },
  glassInput: {
    backgroundColor: 'rgba(8, 12, 20, 0.72)',
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  emailActionsRow: {
    alignItems: 'flex-end',
  },
  forgotText: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    color: 'rgba(148, 163, 184, 0.9)',
  },
  legalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 4,
    paddingBottom: 2,
  },
  legalLink: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: 'rgba(248, 250, 252, 0.48)',
  },
  legalSeparator: {
    fontSize: 11,
    color: 'rgba(248, 250, 252, 0.28)',
  },
});
