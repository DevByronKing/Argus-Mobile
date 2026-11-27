import React, { useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrainCircuit, Send, Sparkles, Trash2 } from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Badge } from '@/components/ui/Badge';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import type { CopilotMessage } from '@/lib/types';
import { aiApi } from '@/services/api';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

export default function CopilotTab() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const profile = useAuthStore((s) => s.studentProfile);
  const activeExam = useStudyStore((s) => s.activeExam);
  const messages = useStudyStore((s) => s.copilotMessages);
  const addCopilotMessage = useStudyStore((s) => s.addCopilotMessage);
  const clearCopilotMessages = useStudyStore((s) => s.clearCopilotMessages);

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const suggestions = useMemo(
    () => [
      `Qual o prazo de decadência no art. 54 da Lei 9.784?`,
      `Como a banca ${activeExam.banca} cobra convalidação vs anulação?`,
      `Resumo rápido do art. 151 do CTN (MODIFICA)`,
    ],
    [activeExam.banca]
  );

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || sending) return;

    haptics.tapLight();
    if (!textToSend) setInput('');

    const userMsg: CopilotMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toISOString(),
    };
    addCopilotMessage(userMsg);
    setSending(true);

    try {
      const history = [...messages, userMsg].slice(-6).map((m) => ({
        sender: m.sender,
        text: m.text,
      }));

      const res = await aiApi.askCopilot({
        query,
        studentProfile: {
          warName: profile.warName,
          name: profile.name,
          targetExamTitle: profile.targetExamTitle,
          targetBanca: profile.targetBanca,
          weakSubject: profile.weakSubject,
          focusSubjects: profile.focusSubjects,
        },
        examContext: {
          title: activeExam.title,
          banca: activeExam.banca,
        },
        history,
      });

      addCopilotMessage({
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text:
          res.text ||
          'Não recebi resposta completa. Tente reformular sua dúvida jurídica.',
        timestamp: new Date().toISOString(),
        quickAction: res.quickAction,
      });
      haptics.notifySuccess();
    } catch (err: any) {
      addCopilotMessage({
        id: `a-err-${Date.now()}`,
        sender: 'assistant',
        text:
          err?.message ||
          'Sem conexão no momento. Verifique sua internet para consultar o Tutor IA.',
        timestamp: new Date().toISOString(),
      });
    } finally {
      setSending(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const handleQuickAction = (actionTab: string) => {
    haptics.tapLight();
    if (actionTab === 'questions' || actionTab === 'simulator') {
      router.push('/simulator');
    } else if (actionTab === 'vademecum' || actionTab === 'edital') {
      router.push('/(tabs)/study');
    } else if (actionTab === 'discursivas') {
      router.push('/discursive');
    } else if (actionTab === 'flashcards') {
      router.push('/flashcards');
    } else {
      router.push('/simulator');
    }
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader
          title="Tutor Cognitivo Argus"
          subtitle={`Especialista ${activeExam.banca} • Inteligência Aplicada`}
          rightSlot={
            messages.length > 0 ? (
              <Pressable
                onPress={() => {
                  haptics.tapLight();
                  clearCopilotMessages();
                }}
                style={[
                  styles.clearBtn,
                  {
                    backgroundColor: colors.bgElevated,
                    borderColor: colors.borderStrong,
                  },
                ]}
              >
                <Trash2 size={16} color={colors.textSecondary} />
              </Pressable>
            ) : (
              <Badge label="Online" tone="green" hasDot />
            )
          }
        />

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
        >
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.chatScroll}
            onContentSizeChange={() =>
              scrollRef.current?.scrollToEnd({ animated: true })
            }
          >
            {messages.length === 0 ? (
              <View style={styles.emptyBox}>
                <LinearGradient
                  colors={colors.gradientCyanBlue}
                  style={styles.botAvatar}
                >
                  <BrainCircuit size={26} color="#FFFFFF" />
                </LinearGradient>
                <Text
                  style={[styles.emptyTitle, { color: colors.textPrimary }]}
                >
                  Olá, {profile.warName || 'Concurseiro(a)'}!
                </Text>
                <Text
                  style={[styles.emptySub, { color: colors.textSecondary }]}
                >
                  Tire dúvidas de qualquer artigo de lei, súmula do STF/STJ ou pegadinha recorrente no edital {activeExam.title}.
                </Text>

                <View style={styles.suggestionsList}>
                  {suggestions.map((s) => (
                    <Pressable
                      key={s}
                      onPress={() => sendMessage(s)}
                      style={[
                        styles.suggestionChip,
                        {
                          backgroundColor: colors.bgCard,
                          borderColor: colors.borderSubtle,
                        },
                      ]}
                    >
                      <Sparkles size={14} color={colors.accentPrimary} />
                      <Text
                        style={[
                          styles.suggestionText,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {s}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : (
              messages.map((msg) => {
                const isUser = msg.sender === 'user';
                return (
                  <View
                    key={msg.id}
                    style={[
                      styles.bubble,
                      isUser
                        ? [
                            styles.userBubble,
                            { backgroundColor: colors.accentPrimary },
                          ]
                        : [
                            styles.botBubble,
                            {
                              backgroundColor: colors.bgCard,
                              borderColor: colors.borderSubtle,
                            },
                          ],
                    ]}
                  >
                    <Text
                      style={[
                        styles.bubbleText,
                        { color: isUser ? '#FFFFFF' : colors.textPrimary },
                      ]}
                    >
                      {msg.text}
                    </Text>
                    {msg.quickAction ? (
                      <Pressable
                        onPress={() =>
                          handleQuickAction(msg.quickAction!.actionTab)
                        }
                        style={[
                          styles.actionPill,
                          { backgroundColor: colors.accentPrimarySoft },
                        ]}
                      >
                        <Text
                          style={[
                            styles.actionText,
                            { color: colors.accentPrimary },
                          ]}
                        >
                          {msg.quickAction.label} →
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                );
              })
            )}

            {sending ? (
              <View
                style={[
                  styles.bubble,
                  styles.botBubble,
                  styles.typingRow,
                  {
                    backgroundColor: colors.bgCard,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <ActivityIndicator size="small" color={colors.accentPrimary} />
                <Text
                  style={[styles.typingText, { color: colors.textSecondary }]}
                >
                  Consultando base jurídica...
                </Text>
              </View>
            ) : null}
          </ScrollView>

          <View
            style={[
              styles.inputBar,
              {
                borderTopColor: colors.borderSubtle,
                backgroundColor: colors.bgSurface,
              },
            ]}
          >
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: colors.bgElevated,
                  borderColor: colors.borderStrong,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="Digite sua dúvida jurídica ou de edital..."
              placeholderTextColor={colors.textMuted}
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={1200}
            />
            <Pressable
              onPress={() => sendMessage()}
              disabled={sending || !input.trim()}
              style={[
                styles.sendBtn,
                { backgroundColor: colors.accentPrimary },
                (!input.trim() || sending) && styles.sendDisabled,
              ]}
            >
              <Send size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  clearBtn: {
    width: 35,
    height: 35,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatScroll: {
    padding: 16,
    gap: 12,
    flexGrow: 1,
  },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 12,
  },
  botAvatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xl,
    fontWeight: '800',
  },
  emptySub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 12,
  },
  suggestionsList: {
    width: '100%',
    gap: 8,
    marginTop: 8,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 12,
  },
  suggestionText: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: fontSize.sm,
  },
  bubble: {
    maxWidth: '86%',
    padding: 13,
    borderRadius: radius.lg,
    gap: 8,
  },
  userBubble: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  botBubble: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: 22,
  },
  actionPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  actionText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  typingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  typingText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
  },
  textInput: {
    flex: 1,
    maxHeight: 108,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: {
    opacity: 0.45,
  },
});
