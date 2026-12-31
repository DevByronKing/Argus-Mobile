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
  Check,
  ChevronRight,
  Layers,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { ArgusLogo } from '@/components/ArgusLogo';
import { ArgusTopBar } from '@/components/ArgusTopBar';
import { FormattedText, stripMarkdown } from '@/components/FormattedText';
import { GoogleAIEngineBadge } from '@/components/GoogleAIEngineBadge';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import {
  getContextualCopilotSuggestions,
  getExamFamilyTag,
  getExamShortLabel,
} from '@/lib/examScope';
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
  const { colors, isDark } = useAppTheme();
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

  const examLabel = useMemo(() => getExamShortLabel(activeExam), [activeExam]);
  const suggestions = useMemo(
    () => getContextualCopilotSuggestions(activeExam),
    [activeExam]
  );

  const displayName = useMemo(() => {
    const raw = profile.warName || profile.name || '';
    if (!raw || raw === 'Concurseiro(a)') return 'futuro(a) aprovado(a)';
    return raw.trim().split(/\s+/)[0];
  }, [profile.warName, profile.name]);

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
          targetExamTitle: activeExam.title,
          targetBanca: activeExam.banca,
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
      `[${examLabel}] Revisão Tutor IA — ${activeExam.banca}`;
    const cleanBack = stripMarkdown(msg.text).slice(0, 650);

    addFlashcard({
      subjectName: activeExam.subjects[0]?.name || 'Tutor IA',
      topicName: `Tutor IA • ${examLabel}`,
      front,
      back: cleanBack,
      nextReviewDate: new Date().toISOString().split('T')[0],
      tags: [getExamFamilyTag(activeExam), examLabel, activeExam.banca, 'Tutor IA'],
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
        <ArgusTopBar showExamContext />

        {/* Faixa de status alinhada ao design system */}
        <View
          style={[
            styles.statusStrip,
            {
              backgroundColor: isDark
                ? 'rgba(15, 23, 42, 0.72)'
                : 'rgba(248, 250, 252, 0.9)',
              borderBottomColor: colors.borderSubtle,
            },
          ]}
        >
          <View style={styles.statusLeft}>
            <Badge label="Tutor IA" tone="green" hasDot />
            <Badge label={activeExam.banca} tone="brand" />
            {!hasActivePlan ? (
              <Text
                style={[styles.quotaText, { color: colors.textMuted }]}
                numberOfLines={1}
              >
                {remainingFreeCopilot} grátis
              </Text>
            ) : null}
          </View>
          {messages.length > 0 ? (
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
              <Trash2 size={14} color={colors.textSecondary} />
              <Text
                style={[styles.clearLabel, { color: colors.textSecondary }]}
              >
                Limpar
              </Text>
            </Pressable>
          ) : null}
        </View>

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
        >
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.chatScroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() =>
              scrollRef.current?.scrollToEnd({ animated: true })
            }
          >
            {messages.length === 0 ? (
              <View style={styles.emptyWrap}>
                <Card hero variant="passport" style={styles.heroCard}>
                  <View style={styles.heroTopRow}>
                    <View style={styles.heroBrandRow}>
                      <ArgusLogo size={42} variant="squircle" forceDark />
                      <View style={styles.heroTitleCol}>
                        <Text style={styles.heroEyebrow}>
                          INTELIGÊNCIA • {examLabel.toUpperCase()}
                        </Text>
                        <Text style={styles.heroTitle}>
                          Olá, {displayName}!
                        </Text>
                      </View>
                    </View>
                  </View>

                  <GoogleAIEngineBadge variant="hero" />

                  <Text style={styles.heroSub}>
                    Especialista calibrado para {activeExam.title} (
                    {activeExam.banca}). Tire dúvidas de artigos, jurisprudência,
                    cálculos ou pegadinhas sem sair do seu edital.
                  </Text>

                  <View style={styles.heroSuggestions}>
                    <Text style={styles.suggestionsHeader}>
                      SUGESTÕES PARA {examLabel.toUpperCase()}
                    </Text>
                    {suggestions.map((s) => (
                      <Pressable
                        key={s}
                        onPress={() => sendMessage(s)}
                        style={({ pressed }) => [
                          styles.suggestionRow,
                          pressed && { opacity: 0.85, transform: [{ scale: 0.985 }] },
                        ]}
                      >
                        <View style={styles.suggestionIconBox}>
                          <Sparkles size={14} color="#38BDF8" />
                        </View>
                        <Text style={styles.suggestionText}>{s}</Text>
                        <ChevronRight size={15} color="#64748B" />
                      </Pressable>
                    ))}
                  </View>
                </Card>
              </View>
            ) : (
              messages.map((msg, idx) => {
                const isUser = msg.sender === 'user';
                const isErrorMsg = msg.id.startsWith('a-err-');
                const isSavedCard = savedMsgIds.includes(msg.id);
                const isLastMessage = idx === messages.length - 1;

                if (isUser) {
                  return (
                    <View key={msg.id} style={styles.userRow}>
                      <LinearGradient
                        colors={colors.gradientPrimary}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.userBubble}
                      >
                        <Text style={styles.userBubbleText}>{msg.text}</Text>
                      </LinearGradient>
                    </View>
                  );
                }

                return (
                  <View key={msg.id} style={styles.botRow}>
                    <View style={styles.botMarkCol}>
                      <ArgusLogo size={26} variant="squircle" />
                    </View>
                    <View
                      style={[
                        styles.botBubble,
                        {
                          backgroundColor: colors.bgCard,
                          borderColor: isErrorMsg
                            ? 'rgba(225, 29, 72, 0.35)'
                            : colors.borderSubtle,
                        },
                      ]}
                    >
                      <View style={styles.botHeaderRow}>
                        <Text
                          style={[
                            styles.botAuthor,
                            { color: colors.textMuted },
                          ]}
                        >
                          Argus IA • {examLabel}
                        </Text>
                      </View>
                      <FormattedText
                        content={msg.text}
                        color={isErrorMsg ? colors.accentRed : colors.textPrimary}
                      />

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
                    </View>
                  </View>
                );
              })
            )}

            {sending ? (
              <View style={styles.botRow}>
                <View style={styles.botMarkCol}>
                  <ArgusLogo size={26} variant="squircle" />
                </View>
                <View
                  style={[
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
                    Analisando edital {examLabel} e jurisprudência…
                  </Text>
                </View>
              </View>
            ) : null}
          </ScrollView>

          {/* Barra flutuante em cápsula */}
          <View
            style={[
              styles.inputDock,
              {
                backgroundColor: colors.bgCanvas,
              },
            ]}
          >
            <View
              style={[
                styles.inputCapsule,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderStrong,
                },
                isDark ? styles.capsuleShadowDark : styles.capsuleShadowLight,
              ]}
            >
              <TextInput
                style={[styles.textInput, { color: colors.textPrimary }]}
                placeholder={`Pergunte sobre ${examLabel}…`}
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
                  styles.sendBtnWrap,
                  (!input.trim() || sending) && styles.sendDisabled,
                  pressed &&
                    !sending &&
                    Boolean(input.trim()) && {
                      opacity: 0.88,
                      transform: [{ scale: 0.94 }],
                    },
                ]}
              >
                <LinearGradient
                  colors={colors.gradientPrimary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.sendBtn}
                >
                  <Send size={17} color="#FFFFFF" />
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  statusStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    gap: 8,
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flex: 1,
  },
  quotaText: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    fontWeight: '600',
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  clearLabel: {
    fontFamily: fonts.bold,
    fontSize: 11,
    fontWeight: '700',
  },
  chatScroll: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
    gap: 12,
    flexGrow: 1,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 6,
  },
  heroCard: {
    gap: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroTitleCol: {
    gap: 2,
  },
  heroEyebrow: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: '#38BDF8',
  },
  heroTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  heroSub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
    color: '#CBD5E1',
  },
  heroSuggestions: {
    gap: 8,
    marginTop: 4,
  },
  suggestionsHeader: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: '#94A3B8',
    marginBottom: 2,
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  suggestionIconBox: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestionText: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    lineHeight: 17,
    color: '#F1F5F9',
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  userBubble: {
    maxWidth: '84%',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: radius.lg,
    borderBottomRightRadius: 4,
  },
  userBubbleText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
    lineHeight: 21,
    color: '#FFFFFF',
  },
  botRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  botMarkCol: {
    paddingTop: 4,
  },
  botBubble: {
    flex: 1,
    maxWidth: '88%',
    padding: 13,
    borderRadius: radius.lg,
    borderTopLeftRadius: 4,
    borderWidth: 1,
    gap: 8,
  },
  botHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  botAuthor: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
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
  inputDock: {
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 10,
  },
  inputCapsule: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    borderRadius: 24,
    borderWidth: 1,
  },
  capsuleShadowLight: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  capsuleShadowDark: {
    shadowColor: '#000000',
    shadowOpacity: 0.42,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  textInput: {
    flex: 1,
    maxHeight: 108,
    minHeight: 36,
    paddingVertical: 6,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
  },
  sendBtnWrap: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: {
    opacity: 0.42,
  },
});
