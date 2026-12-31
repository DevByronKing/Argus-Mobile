import React, { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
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
import * as Speech from 'expo-speech';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Check,
  ChevronRight,
  History,
  Layers,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { ArgusLogo } from '@/components/ArgusLogo';
import { ArgusTopBar } from '@/components/ArgusTopBar';
import { FormattedText, stripMarkdown } from '@/components/FormattedText';
import { GoogleAIEngineBadge } from '@/components/GoogleAIEngineBadge';
import { AgentInlineToolCard } from '@/components/agent/AgentInlineToolCard';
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
import type { CopilotMessage, Flashcard } from '@/lib/types';
import {
  useAgentChat,
  type AgentAppOrigin,
  type AgentToolExecutionResult,
  type AgentUiMessage,
} from '@/modules/agent-core';
import { API_BASE_URL, ARGUS_MOBILE_APP_ORIGIN } from '@/services/api';
import { haptics } from '@/services/haptics';
import { secureStorage } from '@/services/secureStorage';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

function originBadgeLabel(origin: AgentAppOrigin): string {
  switch (origin) {
    case 'argus_main':
      return 'Web';
    case 'argus_agent':
      return 'Tutor Web';
    case 'argus_agent_mobile':
      return 'Tutor Mobile';
    case 'argus_mobile':
    default:
      return 'Mobile';
  }
}

function toAgentUiMessages(stored: CopilotMessage[]): AgentUiMessage[] {
  return stored.map((m) => ({
    id: m.id,
    sender: m.sender,
    text: m.text,
    timestamp: m.timestamp,
    quickAction: m.quickAction,
    toolResult: (m.toolResult as AgentToolExecutionResult | null) ?? null,
    isError: m.id.startsWith('a-err-'),
  }));
}

function toStoredCopilotMessages(msgs: AgentUiMessage[]): CopilotMessage[] {
  return msgs
    .filter((m): m is AgentUiMessage & { sender: 'user' | 'assistant' } =>
      m.sender === 'user' || m.sender === 'assistant'
    )
    .map((m) => ({
      id: m.id,
      sender: m.sender,
      text: m.text,
      timestamp: m.timestamp,
      quickAction: m.quickAction,
      toolResult: m.toolResult as Record<string, any> | null | undefined,
    }));
}

function getMobileAccessToken() {
  return secureStorage.getToken();
}

export default function CopilotTab() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const profile = useAuthStore((s) => s.studentProfile);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasActivePlan = useAuthStore((s) => s.hasActivePlan);
  const activeExam = useStudyStore((s) => s.activeExam);
  const storedMessages = useStudyStore((s) => s.copilotMessages);
  const activeAgentConversationId = useStudyStore(
    (s) => s.activeAgentConversationId
  );
  const setCopilotMessages = useStudyStore((s) => s.setCopilotMessages);
  const setActiveAgentConversationId = useStudyStore(
    (s) => s.setActiveAgentConversationId
  );
  const addFlashcard = useStudyStore((s) => s.addFlashcard);
  const freeQuotaUsage = useStudyStore((s) => s.freeQuotaUsage);
  const incrementFreeQuota = useStudyStore((s) => s.incrementFreeQuota);

  const remainingFreeCopilot = getRemainingFreeQuota(
    freeQuotaUsage,
    'copilot',
    hasActivePlan
  );

  const [input, setInput] = useState('');
  const [savedMsgIds, setSavedMsgIds] = useState<string[]>([]);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);

  // Hidratação inicial única do histórico persistido offline
  const initialMessages = useMemo(
    () => toAgentUiMessages(storedMessages),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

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

  const handleQuickAction = useCallback(
    (actionTab: string) => {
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
    },
    [router]
  );

  const handleFlashcardSavedByTool = useCallback(
    (card: Flashcard) => {
      const existing = useStudyStore.getState().flashcards;
      const alreadyExists = existing.some(
        (c) => c.front.trim().toLowerCase() === card.front.trim().toLowerCase()
      );
      if (!alreadyExists) {
        addFlashcard({
          subjectName: card.subjectName || activeExam.subjects[0]?.name || 'Tutor IA',
          topicName: card.topicName || `Tutor IA • ${examLabel}`,
          front: card.front,
          back: card.back,
          nextReviewDate:
            card.nextReviewDate || new Date().toISOString().split('T')[0],
          tags: [
            getExamFamilyTag(activeExam),
            examLabel,
            activeExam.banca,
            'Tutor IA',
          ],
        });
      }
      haptics.notifySuccess();
    },
    [addFlashcard, activeExam, examLabel]
  );

  const examContext = useMemo(
    () => ({
      title: activeExam.title,
      banca: activeExam.banca,
      daysRemaining: activeExam.daysRemaining,
    }),
    [activeExam.title, activeExam.banca, activeExam.daysRemaining]
  );

  const studentProfileContext = useMemo(
    () => ({
      warName: profile.warName,
      name: profile.name,
      targetExamTitle: activeExam.title,
      targetBanca: activeExam.banca,
      weakSubject: profile.weakSubject,
      focusSubjects: profile.focusSubjects,
    }),
    [
      profile.warName,
      profile.name,
      profile.weakSubject,
      profile.focusSubjects,
      activeExam.title,
      activeExam.banca,
    ]
  );

  const platformAdapter = useMemo(
    () => ({
      speak: (_id: string, text: string, onDone?: () => void) => {
        Speech.stop().catch(() => {});
        Speech.speak(stripMarkdown(text).slice(0, 2200), {
          language: 'pt-BR',
          rate: 1.0,
          onDone: () => onDone?.(),
          onStopped: () => onDone?.(),
          onError: () => onDone?.(),
        });
      },
      stopSpeak: () => {
        Speech.stop().catch(() => {});
      },
      onHaptic: (kind: 'success' | 'warning' | 'light') => {
        if (kind === 'success') haptics.notifySuccess();
        else if (kind === 'warning') haptics.notifyWarning();
        else haptics.tapLight();
      },
    }),
    []
  );

  const actionAdapter = useMemo(
    () => ({
      onNavigateTab: handleQuickAction,
      onStartDrill: () => router.push('/simulator'),
      onFlashcardSaved: handleFlashcardSavedByTool,
    }),
    [handleQuickAction, router, handleFlashcardSavedByTool]
  );

  const handleMessagesSync = useCallback(
    (next: AgentUiMessage[]) => {
      setCopilotMessages(toStoredCopilotMessages(next));
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = setTimeout(
        () => scrollRef.current?.scrollToEnd({ animated: true }),
        100
      );
    },
    [setCopilotMessages]
  );

  const handleQuotaExceeded = useCallback(() => {
    router.push('/upgrade?source=quota&feature=copilot');
  }, [router]);

  const {
    messages,
    conversations,
    activeConversationId,
    isTyping: sending,
    isLoadingHistory,
    quota,
    speakingId,
    lastFailedQuery,
    sendMessage: sendAgentMessage,
    loadConversations,
    selectConversation,
    archiveConversation,
    startNewConversation,
    replaceMessagesSilently,
    toggleSpeech,
  } = useAgentChat({
    appOrigin: ARGUS_MOBILE_APP_ORIGIN,
    baseUrl: API_BASE_URL,
    getAccessToken: getMobileAccessToken,
    examContext,
    studentProfile: studentProfileContext,
    initialMessages,
    initialConversationId: activeAgentConversationId,
    onMessagesChange: handleMessagesSync,
    onConversationIdChange: setActiveAgentConversationId,
    onQuotaExceeded: handleQuotaExceeded,
    platformAdapter,
    actionAdapter,
  });

  // Mantém a UI sincronizada caso o store seja limpo externamente (logout/reset) ou reidratado após mount
  const prevStoredLenRef = useRef(storedMessages.length);
  useEffect(() => {
    const prevLen = prevStoredLenRef.current;
    prevStoredLenRef.current = storedMessages.length;
    if (sending) return;

    if (prevLen > 0 && storedMessages.length === 0 && messages.length > 0) {
      replaceMessagesSilently([], null);
    } else if (
      prevLen === 0 &&
      storedMessages.length > 0 &&
      messages.length === 0
    ) {
      replaceMessagesSilently(
        toAgentUiMessages(storedMessages),
        activeAgentConversationId
      );
    }
  }, [
    storedMessages,
    activeAgentConversationId,
    messages.length,
    sending,
    replaceMessagesSilently,
  ]);

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || sending) return;

    // Visitante/demo mantém degustação local; usuário autenticado obedece quota autoritativa do servidor
    if (
      !hasActivePlan &&
      !isAuthenticated &&
      isFreeQuotaExhausted(freeQuotaUsage, 'copilot', hasActivePlan)
    ) {
      haptics.notifyWarning();
      router.push('/upgrade?source=quota&feature=copilot');
      return;
    }

    if (!textToSend) setInput('');
    if (!hasActivePlan && !isAuthenticated) {
      incrementFreeQuota('copilot');
    }

    await sendAgentMessage(query);
  };

  const handleOpenHistory = () => {
    haptics.tapLight();
    setHistoryModalOpen(true);
    loadConversations();
  };

  const handleSaveAsFlashcard = (msg: AgentUiMessage, idx: number) => {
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

  const quotaLabel = useMemo(() => {
    if (quota) {
      return quota.remainingTurns === -1
        ? 'Ilimitado'
        : `${quota.remainingTurns} turnos`;
    }
    if (!hasActivePlan) {
      return `${remainingFreeCopilot} grátis`;
    }
    return null;
  }, [quota, hasActivePlan, remainingFreeCopilot]);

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
            {quotaLabel ? (
              <Text
                style={[styles.quotaText, { color: colors.textMuted }]}
                numberOfLines={1}
              >
                {quotaLabel}
              </Text>
            ) : null}
          </View>

          <View style={styles.statusActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Abrir conversas sincronizadas Web e Mobile"
              hitSlop={8}
              onPress={handleOpenHistory}
              style={({ pressed }) => [
                styles.clearBtn,
                {
                  backgroundColor: colors.bgElevated,
                  borderColor: colors.borderStrong,
                },
                pressed && { opacity: 0.75, transform: [{ scale: 0.95 }] },
              ]}
            >
              <History size={14} color={colors.textSecondary} />
              <Text
                style={[styles.clearLabel, { color: colors.textSecondary }]}
              >
                Conversas
              </Text>
            </Pressable>

            {messages.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Iniciar nova conversa"
                hitSlop={8}
                onPress={() => {
                  haptics.tapLight();
                  startNewConversation();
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
                    {activeExam.banca}). Sincronizado com o Argus Web e /tutor
                    para continuar suas dúvidas em qualquer dispositivo.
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
                const isErrorMsg = Boolean(msg.isError) || msg.id.startsWith('a-err-');
                const isSavedCard = savedMsgIds.includes(msg.id);
                const isLastMessage = idx === messages.length - 1;
                const isSpeaking = speakingId === msg.id;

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

                      <AgentInlineToolCard
                        toolResult={msg.toolResult}
                        onOpenSimulator={() => router.push('/simulator')}
                        onOpenFlashcards={() => router.push('/flashcards')}
                      />

                      <View style={styles.botFooterActions}>
                        {!isErrorMsg ? (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={
                              isSpeaking ? 'Parar leitura em voz alta' : 'Ouvir resposta'
                            }
                            onPress={() => toggleSpeech(msg.id, msg.text)}
                            style={[
                              styles.actionPill,
                              {
                                backgroundColor: isSpeaking
                                  ? colors.accentPrimarySoft
                                  : colors.bgElevated,
                              },
                            ]}
                          >
                            {isSpeaking ? (
                              <VolumeX size={12} color={colors.accentPrimary} />
                            ) : (
                              <Volume2 size={12} color={colors.textSecondary} />
                            )}
                            <Text
                              style={[
                                styles.actionText,
                                {
                                  color: isSpeaking
                                    ? colors.accentPrimary
                                    : colors.textSecondary,
                                },
                              ]}
                            >
                              {isSpeaking ? 'Parar' : 'Ouvir'}
                            </Text>
                          </Pressable>
                        ) : null}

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

                        {!isErrorMsg &&
                        msg.toolResult?.tool !== 'save_flashcard_sm2' ? (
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

        {/* Modal de Conversas Sincronizadas (Web + Mobile) */}
        <Modal
          visible={historyModalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setHistoryModalOpen(false)}
        >
          <View style={styles.modalBackdrop}>
            <View
              style={[
                styles.modalSheet,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderStrong,
                },
              ]}
            >
              <View
                style={[
                  styles.modalHeader,
                  { borderBottomColor: colors.borderSubtle },
                ]}
              >
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                  Conversas (Web + Mobile)
                </Text>
                <View style={styles.modalHeaderRight}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Criar nova conversa"
                    onPress={() => {
                      haptics.tapLight();
                      startNewConversation();
                      setHistoryModalOpen(false);
                    }}
                    style={[
                      styles.clearBtn,
                      {
                        backgroundColor: colors.accentPrimarySoft,
                        borderColor: colors.accentPrimary,
                      },
                    ]}
                  >
                    <Plus size={14} color={colors.accentPrimary} />
                    <Text
                      style={[
                        styles.clearLabel,
                        { color: colors.accentPrimary },
                      ]}
                    >
                      Nova
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Fechar lista de conversas"
                    hitSlop={8}
                    onPress={() => setHistoryModalOpen(false)}
                    style={styles.modalCloseBtn}
                  >
                    <X size={18} color={colors.textSecondary} />
                  </Pressable>
                </View>
              </View>

              <ScrollView contentContainerStyle={styles.modalList}>
                {isLoadingHistory ? (
                  <View style={styles.modalEmpty}>
                    <ActivityIndicator size="small" color={colors.accentPrimary} />
                    <Text
                      style={[
                        styles.modalEmptyText,
                        { color: colors.textMuted },
                      ]}
                    >
                      Sincronizando histórico…
                    </Text>
                  </View>
                ) : conversations.length === 0 ? (
                  <View style={styles.modalEmpty}>
                    <Text
                      style={[
                        styles.modalEmptyText,
                        { color: colors.textMuted },
                      ]}
                    >
                      Nenhuma conversa sincronizada encontrada. Suas dúvidas
                      enviadas com login aparecem automaticamente aqui e em
                      /tutor na web.
                    </Text>
                  </View>
                ) : (
                  conversations.map((conv) => {
                    const isActive = activeConversationId === conv.id;
                    return (
                      <View
                        key={conv.id}
                        style={[
                          styles.convRow,
                          {
                            backgroundColor: isActive
                              ? colors.accentPrimarySoft
                              : colors.bgCard,
                            borderColor: isActive
                              ? colors.accentPrimary
                              : colors.borderSubtle,
                          },
                        ]}
                      >
                        <Pressable
                          accessibilityRole="button"
                          style={styles.convPressArea}
                          onPress={() => {
                            selectConversation(conv.id);
                            setHistoryModalOpen(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.convTitle,
                              { color: colors.textPrimary },
                            ]}
                            numberOfLines={1}
                          >
                            {conv.title || 'Conversa sem título'}
                          </Text>
                          <Text
                            style={[
                              styles.convMeta,
                              { color: colors.textMuted },
                            ]}
                          >
                            {originBadgeLabel(conv.app_origin)}
                            {conv.exam_context?.banca
                              ? ` • ${conv.exam_context.banca}`
                              : ''}
                          </Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Arquivar conversa ${conv.title}`}
                          hitSlop={8}
                          onPress={() => archiveConversation(conv.id)}
                          style={styles.convArchiveBtn}
                        >
                          <Trash2 size={15} color={colors.textMuted} />
                        </Pressable>
                      </View>
                    );
                  })
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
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
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    gap: 8,
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  statusActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  quotaText: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    fontWeight: '600',
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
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
    paddingHorizontal: 6,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null),
  },
  sendBtnWrap: {
    borderRadius: 22,
    overflow: 'hidden',
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: {
    opacity: 0.42,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.65)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '76%',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    paddingBottom: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.base,
    fontWeight: '800',
  },
  modalHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalCloseBtn: {
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalList: {
    padding: 16,
    gap: 10,
  },
  modalEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    paddingHorizontal: 16,
    gap: 10,
  },
  modalEmptyText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    textAlign: 'center',
    lineHeight: 18,
  },
  convRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 10,
    gap: 8,
  },
  convPressArea: {
    flex: 1,
    gap: 2,
  },
  convTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  convMeta: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  convArchiveBtn: {
    minWidth: 40,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
