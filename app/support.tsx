import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Send } from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField } from '@/components/ui/InputField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { supportApi } from '@/services/api';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

export default function SupportScreen() {
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.studentProfile);
  const user = useAuthStore((s) => s.user);

  const [email, setEmail] = useState(user?.email || profile.email || '');
  const [category, setCategory] = useState('Acesso e Assinatura');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSend = async () => {
    if (loading) return;
    setSuccessMsg(null);
    setErrorMsg(null);
    if (!email.trim().includes('@') || message.trim().length < 6) {
      setErrorMsg(
        'Informe um e-mail válido e descreva sua dúvida (mín. 6 caracteres).'
      );
      return;
    }

    setLoading(true);
    try {
      const res = await supportApi.openTicket({
        studentName: profile.name || 'Aluno Argus',
        studentEmail: email.trim().toLowerCase(),
        category,
        message: message.trim(),
        currentTab: 'Mobile App',
        targetExam: profile.targetExamTitle,
      });
      haptics.notifySuccess();
      setSuccessMsg(
        res?.message ||
          'Chamado aberto com sucesso! Nossa equipe responderá por e-mail.'
      );
      setMessage('');
    } catch (err: any) {
      haptics.notifyError();
      setErrorMsg(err?.message || 'Falha ao abrir chamado de suporte.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader
          title="Central de Suporte"
          subtitle="Atendimento Argus"
          showBack
        />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
          >
            <Card elevated style={styles.card}>
              {successMsg ? (
                <View
                  style={[
                    styles.box,
                    { backgroundColor: colors.accentGreenSoft },
                  ]}
                >
                  <Text style={[styles.boxText, { color: colors.accentGreen }]}>
                    {successMsg}
                  </Text>
                </View>
              ) : null}
              {errorMsg ? (
                <View
                  style={[styles.box, { backgroundColor: colors.accentRedSoft }]}
                >
                  <Text style={[styles.boxText, { color: colors.accentRed }]}>
                    {errorMsg}
                  </Text>
                </View>
              ) : null}

              <InputField
                label="Seu e-mail de retorno"
                placeholder="voce@email.com"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
              <InputField
                label="Assunto / Categoria"
                value={category}
                onChangeText={setCategory}
              />
              <InputField
                label="Descreva sua solicitação"
                placeholder="Ex: Paguei via Pix e gostaria de confirmar a ativação..."
                multiline
                numberOfLines={5}
                style={{ minHeight: 110, textAlignVertical: 'top' }}
                value={message}
                onChangeText={setMessage}
              />

              <Button
                title="Enviar Chamado"
                loading={loading}
                onPress={handleSend}
                icon={<Send size={16} color="#FFFFFF" />}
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
  box: {
    borderRadius: radius.md,
    padding: 12,
  },
  boxText: { fontFamily: fonts.semibold, fontSize: fontSize.sm },
});
