import React, { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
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
import {
  BrainCircuit,
  Check,
  Layers,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { FormattedText, stripMarkdown } from '@/components/FormattedText';
import { GoogleAIEngineBadge } from '@/components/GoogleAIEngineBadge';
import { Badge } from '@/components/ui/Badge';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import {
  getRemainingFreeQuota,
  isFreeQuotaExhausted,
} from '@/lib/freeQuota';
import type { CopilotMessage } from '@/lib/types';
import { generateUuidV4 } from '@/lib/uuid';
import { aiApi } from '@/services/api';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

export default function CopilotTab() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const profile = useAuthStore((s) => s.studentProfile);
  const hasActivePlan = useAuthStore((s) => s.hasActivePlan);
  const activeExam = useStudyStore((s) => s.activeExam);
  const messages = useStudyStore((s) => s.copilotMessages);
  const addCopilotMessage = useStudyStore((s) => s.addCopilotMessage);
  const clearCopilotMessages = useStudyStore((s) => s.clearCopilotMessages);
  const addFlashcard = useStudyStore((s) => s.addFlashcard);
  const freeQuotaUsage = useStudyStore((s) => s.freeQuotaUsage);
  const incrementFreeQuota = useStudyStore((s) => s.incrementFreeQuota);

  const remainingFreeCopilot = getRemainingFreeQuota(
    freeQuotaUsage,
    'copilot',
    hasActivePlan
  );

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [savedMsgIds, setSavedMsgIds] = useState<string[]>([]);
  const [lastFailedQuery, setLastFailedQuery] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) {
        clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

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

    if (isFreeQuotaExhausted(freeQuotaUsage, 'copilot', hasActivePlan)) {
      haptics.notifyWarning();
      router.push('/upgrade?source=quota&feature=copilot');
      return;
    }

    haptics.tapLight();
    setLastFailedQuery(null);
    if (!textToSend) setInput('');
    if (!hasActivePlan) {
      incrementFreeQuota('copilot');
    }

    const userMsg: CopilotMessage = {
      id: `u-${generateUuidV4()}`,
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
        id: `a-${generateUuidV4()}`,
        sender: 'assistant',
        text:
          res.text ||
          'Não recebi resposta completa. Tente reformular sua dúvida jurídica.',
        timestamp: new Date().toISOString(),
        quickAction: res.quickAction,
      });
      haptics.notifySuccess();
    } catch (err: any) {
      setLastFailedQuery(query);
      addCopilotMessage({
        id: `a-err-${generateUuidV4()}`,
        sender: 'assistant',
        text:
          err?.message ||
          'Sem conexão no momento. Verifique sua internet para consultar o Tutor IA.',
        timestamp: new Date().toISOString(),
      });
    } finally {
      setSending(false);
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = setTimeout(
        () => scrollRef.current?.scrollToEnd({ animated: true }),
        100
      );
    }
  };

  const handleSaveAsFlashcard = (msg: CopilotMessage, idx: number) => {
    if (savedMsgIds.includes(msg.id)) return;
    const prevUserMsg = [...messages.slice(0, idx)]
      .reverse()
      .find((m) => m.sender === 'user');
    const front =
      prevUserMsg?.text ||
      `[${activeExam.banca}] Revisão Tutor IA — ${activeExam.title}`;
    const cleanBack = stripMarkdown(msg.text).slice(0, 650);

    addFlashcard({
      subjectName: activeExam.subjects[0]?.name || 'Tutor IA',
      topicName: `Tutor IA • ${activeExam.banca}`,
      front,
      back: cleanBack,
      nextReviewDate: new Date().toISOString().split('T')[0],
      tags: [activeExam.banca, 'Tutor IA'],
    });
    haptics.notifySuccess();
    setSavedMsgIds((prev) => [...prev, msg.id]);
  };

  const handleQuickAction = (actionTab: string) => {
    haptics.tapLight();
    if (actionTab === 'questions' || actionTab === 'simulator') {
      router.push('/simulator');
    } else if (actionTab === 'vademecum') {
      router.push({ pathname: '/(tabs)/study', params: { segment: 'leis' } });
    } else if (actionTab === 'edital') {
      router.push({ pathname: '/(tabs)/study', params: { segment: 'edital' } });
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
          title="Tutor IA"
          subtitle={
            !hasActivePlan
              ? `Especialista ${activeExam.banca} • ${remainingFreeCopilot} consultas grátis`
              : `Especialista ${activeExam.banca} • Argus`
          }
          rightSlot={
            messages.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Limpar histórico de conversa"
                hitSlop={8}
                onPress={() => {
                  haptics.tapLight();
                  setLastFailedQuery(null);
                  clearCopilotMessages();
                }}
                style={({ pressed }) => [
                  styles.clearBtn,
                  {
                    backgroundColor: colors.bgElevated,
                    borderColor: colors.borderStrong,
                  },
                  pressed && { opacity: 0.75, transform: [{ scale: 0.95 }] },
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
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
        >
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.chatScroll}
            keyboardShouldPersistTaps="handled"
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
                <GoogleAIEngineBadge variant="hero" />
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
              messages.map((msg, idx) => {
                const isUser = msg.sender === 'user';
                const isErrorMsg = msg.id.startsWith('a-err-');
                const isSavedCard = savedMsgIds.includes(msg.id);
                const isLastMessage = idx === messages.length - 1;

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
                              borderColor: isErrorMsg
                                ? 'rgba(225, 29, 72, 0.35)'
                                : colors.borderSubtle,
                            },
                          ],
                    ]}
                  >
                    {isUser ? (
                      <Text style={[styles.bubbleText, { color: '#FFFFFF' }]}>
                        {msg.text}
                      </Text>
                    ) : (
                      <FormattedText
                        content={msg.text}
                        color={isErrorMsg ? colors.accentRed : colors.textPrimary}
                      />
                    )}

                    {!isUser ? (
                      <View style={styles.botFooterActions}>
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

                        {!isErrorMsg ? (
                          <Pressable
                            disabled={isSavedCard}
                            onPress={() => handleSaveAsFlashcard(msg, idx)}
                            style={[
                              styles.actionPill,
                              {
                                backgroundColor: isSavedCard
                                  ? colors.accentGreenSoft
                                  : colors.bgElevated,
                              },
                            ]}
                          >
                            {isSavedCard ? (
                              <Check size={12} color={colors.accentGreen} />
                            ) : (
                              <Layers size={12} color={colors.accentGreen} />
                            )}
                            <Text
                              style={[
                                styles.actionText,
                                { color: colors.accentGreen },
                              ]}
                            >
                              {isSavedCard
                                ? 'No Deck SM-2'
                                : 'Virar Flashcard'}
                            </Text>
                          </Pressable>
                        ) : null}

                        {isErrorMsg && isLastMessage && lastFailedQuery ? (
                          <Pressable
                            onPress={() => sendMessage(lastFailedQuery)}
                            style={[
                              styles.actionPill,
                              { backgroundColor: colors.accentPrimarySoft },
                            ]}
                          >
                            <RotateCcw size={12} color={colors.accentPrimary} />
                            <Text
                              style={[
                                styles.actionText,
                                { color: colors.accentPrimary },
                              ]}
                            >
                              Tentar novamente
                            </Text>
                          </Pressable>
                        ) : null}
                      </View>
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
                  Consultando base jurídica e motor IA...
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
              accessibilityRole="button"
              accessibilityLabel="Enviar pergunta para o Tutor IA"
              onPress={() => sendMessage()}
              disabled={sending || !input.trim()}
              style={({ pressed }) => [
                styles.sendBtn,
                { backgroundColor: colors.accentPrimary },
                (!input.trim() || sending) && styles.sendDisabled,
                pressed &&
                  !sending &&
                  Boolean(input.trim()) && {
                    opacity: 0.85,
                    transform: [{ scale: 0.96 }],
                  },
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
    width: 40,
    height: 40,
    borderRadius: 11,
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
    maxWidth: '88%',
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
  botFooterActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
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
