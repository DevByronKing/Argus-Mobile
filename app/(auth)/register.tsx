import React, { useMemo, useState } from 'react';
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
import { ExternalLink, UserPlus } from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField } from '@/components/ui/InputField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { API_BASE_URL, LEGAL_URLS } from '@/services/api';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

function formatBirthDateInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function parseCalendarDate(
  input: string
): { year: number; month: number; day: number } | null {
  const trimmed = input.trim();
  let year: number;
  let month: number;
  let day: number;

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
    const [d, m, y] = trimmed.split('/').map(Number);
    day = d;
    month = m;
    year = y;
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split('-').map(Number);
    day = d;
    month = m;
    year = y;
  } else {
    return null;
  }

  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function computeAgeFromBrOrIso(input: string): number | null {
  const parsed = parseCalendarDate(input);
  if (!parsed) return null;
  const today = new Date();
  let age = today.getFullYear() - parsed.year;
  const mDiff = today.getMonth() + 1 - parsed.month;
  if (mDiff < 0 || (mDiff === 0 && today.getDate() < parsed.day)) {
    age--;
  }
  if (age < 0 || age > 125) return null;
  return age;
}

function normalizeBirthIso(input: string): string {
  const parsed = parseCalendarDate(input);
  if (!parsed) return input.trim();
  return `${parsed.year}-${String(parsed.month).padStart(2, '0')}-${String(parsed.day).padStart(2, '0')}`;
}

export default function RegisterScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const register = useAuthStore((s) => s.register);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [targetExam, setTargetExam] = useState('SEFAZ-SP');
  const [birthDate, setBirthDate] = useState('');
  const [parentalConsent, setParentalConsent] = useState(false);
  const [guardianName, setGuardianName] = useState('');
  const [guardianContact, setGuardianContact] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsWebCaptcha, setNeedsWebCaptcha] = useState(false);

  const age = useMemo(() => computeAgeFromBrOrIso(birthDate), [birthDate]);
  const isMinor16To17 = age !== null && age >= 16 && age < 18;

  const handleRegister = async () => {
    if (loading) return;
    setError(null);
    setNeedsWebCaptcha(false);

    if (!fullName.trim() || !email.trim() || password.length < 6) {
      setError('Preencha nome completo, e-mail e senha (mín. 6 caracteres).');
      haptics.notifyWarning();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Informe um endereço de e-mail válido.');
      haptics.notifyWarning();
      return;
    }
    if (age === null) {
      setError('Informe uma data de nascimento válida no formato DD/MM/AAAA.');
      haptics.notifyWarning();
      return;
    }
    if (age < 16) {
      setError(
        'O cadastro autônomo é restrito a maiores de 16 anos (ECA Digital / LGPD).'
      );
      haptics.notifyError();
      return;
    }
    if (
      isMinor16To17 &&
      (!parentalConsent ||
        guardianName.trim().length < 3 ||
        !guardianContact.trim())
    ) {
      setError(
        'Para menores entre 16 e 17 anos, preencha os dados e autorização do responsável legal.'
      );
      haptics.notifyWarning();
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        targetExam: targetExam.trim() || 'Geral',
        birthDate: normalizeBirthIso(birthDate),
        parentalConsent: isMinor16To17 ? parentalConsent : undefined,
        guardianName: isMinor16To17 ? guardianName.trim() : undefined,
        guardianContact: isMinor16To17 ? guardianContact.trim() : undefined,
      });
      haptics.notifySuccess();
      router.replace('/onboarding');
    } catch (err: any) {
      haptics.notifyError();
      if (
        err?.code === 'CAPTCHA_REQUIRED' ||
        err?.code === 'CAPTCHA_INVALID'
      ) {
        setNeedsWebCaptcha(true);
        setError(
          'O servidor exige verificação anti-bot Cloudflare Turnstile para novos cadastros. Conclua o cadastro pelo portal web seguro e volte para entrar.'
        );
      } else {
        setError(err?.message || 'Erro ao criar conta.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader
          title="Criar conta"
          subtitle="Mesma conta do Argus Web"
          showBack
        />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Card elevated style={styles.card}>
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
                  {needsWebCaptcha ? (
                    <Button
                      title="Abrir Cadastro Seguro no Navegador"
                      variant="secondary"
                      compact
                      onPress={() => WebBrowser.openBrowserAsync(API_BASE_URL)}
                      icon={<ExternalLink size={15} color={colors.textPrimary} />}
                      style={{ marginTop: 10 }}
                    />
                  ) : null}
                </View>
              ) : null}

              <InputField
                label="Nome completo"
                placeholder="Luiz Henrique Barbosa"
                autoComplete="name"
                textContentType="name"
                value={fullName}
                onChangeText={(txt) => {
                  setFullName(txt);
                  if (error) setError(null);
                }}
              />

              <InputField
                label="E-mail"
                placeholder="luiz@email.com"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                keyboardType="email-address"
                value={email}
                onChangeText={(txt) => {
                  setEmail(txt);
                  if (error) setError(null);
                }}
              />

              <InputField
                label="Senha (mínimo 6 caracteres)"
                placeholder="Crie uma senha forte"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                secureTextEntry
                value={password}
                onChangeText={(txt) => {
                  setPassword(txt);
                  if (error) setError(null);
                }}
              />

              <InputField
                label="Data de nascimento (ECA Digital / LGPD)"
                placeholder="DD/MM/AAAA"
                keyboardType="numeric"
                maxLength={10}
                value={birthDate}
                onChangeText={(txt) => {
                  setBirthDate(formatBirthDateInput(txt));
                  if (error) setError(null);
                }}
              />

              <InputField
                label="Concurso alvo"
                placeholder="Ex: SEFAZ-SP, PF, INSS, OAB"
                value={targetExam}
                onChangeText={setTargetExam}
              />

              {isMinor16To17 ? (
                <View
                  style={[
                    styles.minorBox,
                    {
                      backgroundColor: colors.accentAmberSoft,
                      borderColor: 'rgba(217, 119, 6, 0.35)',
                    },
                  ]}
                >
                  <Text
                    style={[styles.minorTitle, { color: colors.accentAmber }]}
                  >
                    Assistência de Responsável Legal (16-17 anos)
                  </Text>
                  <InputField
                    label="Nome do responsável"
                    placeholder="Nome completo"
                    value={guardianName}
                    onChangeText={setGuardianName}
                  />
                  <InputField
                    label="Contato do responsável (E-mail ou CPF)"
                    placeholder="responsavel@email.com"
                    value={guardianContact}
                    onChangeText={setGuardianContact}
                  />
                  <Pressable
                    onPress={() => setParentalConsent((v) => !v)}
                    style={styles.consentRow}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        {
                          borderColor: colors.borderStrong,
                          backgroundColor: parentalConsent
                            ? colors.accentPrimary
                            : colors.bgInput,
                        },
                      ]}
                    />
                    <Text
                      style={[
                        styles.consentText,
                        { color: colors.textPrimary },
                      ]}
                    >
                      Declaro possuir autorização expressa do responsável legal.
                    </Text>
                  </Pressable>
                </View>
              ) : null}

              <Button
                title="Criar conta"
                onPress={handleRegister}
                loading={loading}
                icon={<UserPlus size={17} color="#FFFFFF" />}
              />

              <Text style={[styles.legalNotice, { color: colors.textMuted }]}>
                Ao criar sua conta, você concorda com os{' '}
                <Text
                  accessibilityRole="link"
                  onPress={() => {
                    haptics.tapLight();
                    WebBrowser.openBrowserAsync(LEGAL_URLS.terms);
                  }}
                  style={[styles.legalInlineLink, { color: colors.accentPrimary }]}
                >
                  Termos de Uso
                </Text>{' '}
                e a{' '}
                <Text
                  accessibilityRole="link"
                  onPress={() => {
                    haptics.tapLight();
                    WebBrowser.openBrowserAsync(LEGAL_URLS.privacy);
                  }}
                  style={[styles.legalInlineLink, { color: colors.accentPrimary }]}
                >
                  Política de Privacidade
                </Text>{' '}
                do Argus.
              </Text>
            </Card>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 40 },
  card: { gap: 14 },
  errorBox: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 12,
  },
  errorText: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.sm,
  },
  minorBox: {
    gap: 10,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  minorTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
  },
  consentText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
  },
  legalNotice: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
  },
  legalInlineLink: {
    fontFamily: fonts.bold,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
