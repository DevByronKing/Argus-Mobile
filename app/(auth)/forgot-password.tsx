import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ExternalLink, Mail } from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField } from '@/components/ui/InputField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { API_BASE_URL, authApi } from '@/services/api';
import { haptics } from '@/services/haptics';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

export default function ForgotPasswordScreen() {
  const { colors } = useAppTheme();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [needsWebCaptcha, setNeedsWebCaptcha] = useState(false);

  const handleSubmit = async () => {
    if (loading) return;
    setFeedback(null);
    setError(null);
    setNeedsWebCaptcha(false);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Informe um e-mail válido.');
      haptics.notifyWarning();
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.forgotPassword(email.trim().toLowerCase());
      haptics.notifySuccess();
      setFeedback(
        res?.message ||
          'Se o e-mail estiver cadastrado, enviaremos instruções de redefinição em instantes.'
      );
    } catch (err: any) {
      haptics.notifyError();
      if (err?.code === 'CAPTCHA_REQUIRED' || err?.code === 'CAPTCHA_INVALID') {
        setNeedsWebCaptcha(true);
        setError(
          'A recuperação exige verificação anti-bot no navegador seguro.'
        );
      } else {
        setError(err?.message || 'Não foi possível enviar a solicitação.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader title="Recuperar senha" showBack />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
          >
            <Card elevated style={styles.card}>
              <Text style={[styles.desc, { color: colors.textSecondary }]}>
                Informe o e-mail da sua conta Argus para receber o link de redefinição.
              </Text>

              {feedback ? (
                <View
                  style={[
                    styles.box,
                    {
                      backgroundColor: colors.accentGreenSoft,
                      borderColor: 'rgba(16, 185, 129, 0.35)',
                    },
                  ]}
                >
                  <Text style={[styles.boxText, { color: colors.accentGreen }]}>
                    {feedback}
                  </Text>
                </View>
              ) : null}

              {error ? (
                <View
                  style={[
                    styles.box,
                    {
                      backgroundColor: colors.accentRedSoft,
                      borderColor: 'rgba(225, 29, 72, 0.35)',
                    },
                  ]}
                >
                  <Text style={[styles.boxText, { color: colors.accentRed }]}>
                    {error}
                  </Text>
                  {needsWebCaptcha ? (
                    <Button
                      title="Recuperar pelo Portal Web"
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
                label="E-mail cadastrado"
                placeholder="voce@email.com"
                leftIcon={<Mail size={16} color={colors.textMuted} />}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                keyboardType="email-address"
                returnKeyType="send"
                value={email}
                onChangeText={(txt) => {
                  setEmail(txt);
                  if (error) setError(null);
                }}
                onSubmitEditing={handleSubmit}
              />

              <Button
                title="Enviar instruções"
                onPress={handleSubmit}
                loading={loading}
                icon={<Mail size={17} color="#FFFFFF" />}
              />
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
  scroll: { padding: 16 },
  card: { gap: 14 },
  desc: {
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: 21,
  },
  box: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 12,
  },
  boxText: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.sm,
  },
});
