import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Brain,
  CheckCircle2,
  ChevronRight,
  Clock,
  Scissors,
  Sparkles,
  Type,
  XCircle,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import {
  getRemainingFreeQuota,
  isFreeQuotaExhausted,
} from '@/lib/freeQuota';
import { ALL_OFFICIAL_QUESTIONS } from '@/lib/questions';
import type { Question } from '@/lib/types';
import {
  aiApi,
  questionsApi,
  type LegalDiagnosticResponse,
} from '@/services/api';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

export default function SimulatorScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { banca, subject } = useLocalSearchParams<{
    banca?: string;
    subject?: string;
  }>();
  const activeBanca = banca || 'Todas';

  const hasActivePlan = useAuthStore((s) => s.hasActivePlan);
  const recordQuestionResult = useStudyStore((s) => s.recordQuestionResult);
  const recordTopicAttempt = useStudyStore((s) => s.recordTopicAttempt);
  const addMistake = useStudyStore((s) => s.addMistake);
  const addFlashcard = useStudyStore((s) => s.addFlashcard);
  const setCachedQuestions = useStudyStore((s) => s.setCachedQuestions);
  const freeQuotaUsage = useStudyStore((s) => s.freeQuotaUsage);
  const incrementFreeQuota = useStudyStore((s) => s.incrementFreeQuota);

  const remainingFreeQuestions = getRemainingFreeQuota(
    freeQuotaUsage,
    'questions',
    hasActivePlan
  );

  const [questions, setQuestions] = useState<Question[]>([]);
  const [subjectFilter, setSubjectFilter] = useState<string>('Todas');
  const [loading, setLoading] = useState(true);
  const [sourceTag, setSourceTag] = useState<'api' | 'offline'>('offline');
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [largeText, setLargeText] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [confidence, setConfidence] = useState<'alta' | 'media' | 'chute'>(
    'media'
  );
  const [elapsedSec, setElapsedSec] = useState(0);

  const [diagLoading, setDiagLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState<LegalDiagnosticResponse | null>(
    null
  );
  const [diagError, setDiagError] = useState<string | null>(null);
  const [requiresUpgrade, setRequiresUpgrade] = useState(false);
  const [flashcardSaved, setFlashcardSaved] = useState(false);

  const activeExam = useStudyStore((s) => s.activeExam);

  const examInstitutionFilter = useMemo(() => {
    const id = (activeExam?.id || '').toLowerCase();
    if (id.includes('prf-2027')) return 'prf';
    if (id.includes('bacen-auditor-p1')) return 'bacen auditor|bacen auditor p1';
    if (id.includes('bacen-auditor-p2')) return 'bacen auditor|bacen auditor p2';
    if (id.includes('bacen-auditor-p3')) return 'bacen auditor|bacen auditor p3';
    if (id.includes('bacen-auditor-p4')) return 'bacen auditor|bacen auditor p4';
    if (id.includes('bacen-tecnico')) return 'bacen técnico|bacen tecnico';
    if (id.includes('bacen-procurador')) return 'bacen procurador';
    return undefined;
  }, [activeExam?.id]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const res = await questionsApi.fetchQuestions({
        banca: activeBanca,
        subject: subject || undefined,
        institution: !subject ? examInstitutionFilter : undefined,
        limit: 120,
      });
      if (!mounted) return;
      const list =
        res.questions.length > 0
          ? res.questions
          : ALL_OFFICIAL_QUESTIONS.slice(0, 20);
      setQuestions(list);
      setCachedQuestions(list);
      setSourceTag(res.source);

      if (subject) {
        const subNeedle = subject.toLowerCase().split(' ')[0];
        const matchedSub = list.find(
          (q) =>
            q.subjectName.toLowerCase() === subject.toLowerCase() ||
            q.subjectName.toLowerCase().includes(subNeedle)
        );
        if (matchedSub) {
          setSubjectFilter(matchedSub.subjectName);
        }
      }
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [activeBanca, subject, examInstitutionFilter, setCachedQuestions]);

  const availableSubjects = useMemo(() => {
    const set = new Set<string>();
    questions.forEach((q) => set.add(q.subjectName));
    return ['Todas', ...Array.from(set)];
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    if (subjectFilter === 'Todas') return questions;
    const sub = questions.filter((q) => q.subjectName === subjectFilter);
    return sub.length > 0 ? sub : questions;
  }, [questions, subjectFilter]);

  useEffect(() => {
    if (
      questions.length > 0 &&
      index === Math.max(1, filteredQuestions.length - 3)
    ) {
      questionsApi
        .fetchQuestions({ banca: activeBanca, limit: 25 })
        .then((res) => {
          if (res.questions.length > questions.length) {
            setQuestions(res.questions);
            setCachedQuestions(res.questions);
          }
        })
        .catch(() => {});
    }
  }, [
    index,
    questions.length,
    filteredQuestions.length,
    activeBanca,
    setCachedQuestions,
  ]);

  useEffect(() => {
    if (loading || revealed) return;
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [loading, revealed, index]);

  const safeIdx =
    filteredQuestions.length > 0 ? index % filteredQuestions.length : 0;
  const currentQuestion = filteredQuestions[safeIdx];

  const selectedOption = useMemo(
    () => currentQuestion?.options.find((o) => o.id === selectedId) || null,
    [currentQuestion, selectedId]
  );

  const toggleEliminate = (optId: string) => {
    if (revealed) return;
    haptics.tapLight();
    setEliminatedIds((prev) =>
      prev.includes(optId) ? prev.filter((x) => x !== optId) : [...prev, optId]
    );
    if (selectedId === optId) {
      setSelectedId(null);
    }
  };

  const confirmAnswer = () => {
    if (!currentQuestion || !selectedOption || revealed) return;

    if (isFreeQuotaExhausted(freeQuotaUsage, 'questions', hasActivePlan)) {
      haptics.notifyWarning();
      router.push('/upgrade?source=quota&feature=questions');
      return;
    }

    if (!hasActivePlan) {
      incrementFreeQuota('questions');
    }

    const isCorrect = selectedOption.isCorrect;
    setRevealed(true);
    recordTopicAttempt(
      currentQuestion.subjectName,
      currentQuestion.topicName,
      isCorrect
    );

    if (isCorrect) {
      haptics.notifySuccess();
      recordQuestionResult(true, currentQuestion.banca);
    } else {
      haptics.notifyError();
      const inferredErr =
        confidence === 'chute'
          ? 'lacuna_teorica'
          : elapsedSec < 12
            ? 'leitura_apressada'
            : 'pegadinha_banca';
      recordQuestionResult(false, currentQuestion.banca, inferredErr);
      addMistake({
        id: `m-${currentQuestion.id}-${Date.now()}`,
        question: currentQuestion,
        attemptDate: new Date().toISOString(),
        userSelectedOptionId: selectedOption.id,
        errorType: inferredErr,
        confidenceLevel: confidence,
        feedback: currentQuestion.explanation,
        actionableAdvice:
          currentQuestion.cognitiveAnalysis?.commonTrap ||
          'Revisar o dispositivo legal destacado na explicação.',
        isOvercome: false,
        revancheAttemptsCount: 0,
      });
    }
  };

  const handleNext = () => {
    haptics.tapLight();
    setSelectedId(null);
    setEliminatedIds([]);
    setRevealed(false);
    setDiagnosis(null);
    setDiagError(null);
    setRequiresUpgrade(false);
    setFlashcardSaved(false);
    setElapsedSec(0);
    setIndex((i) => (i + 1) % Math.max(1, filteredQuestions.length));
  };

  const handleGenerateDiagnosis = async () => {
    if (!currentQuestion || !selectedOption) return;

    if (isFreeQuotaExhausted(freeQuotaUsage, 'diagnosis', hasActivePlan)) {
      haptics.notifyWarning();
      router.push('/upgrade?source=quota&feature=diagnosis');
      return;
    }

    setDiagLoading(true);
    setDiagError(null);
    setRequiresUpgrade(false);
    try {
      const result = await aiApi.generateDiagnosis({
        questionId: currentQuestion.id,
        questionStatement: currentQuestion.statement,
        banca: currentQuestion.banca,
        subject: currentQuestion.subjectName,
        topic: currentQuestion.topicName,
        selectedOptionText: selectedOption.text,
        isCorrect: selectedOption.isCorrect,
        confidenceLevel: confidence,
        knownLawArticle: currentQuestion.lawArticles?.[0],
        knownExplanation: currentQuestion.explanation,
        knownTrap: currentQuestion.cognitiveAnalysis?.commonTrap,
      });
      if (!hasActivePlan) {
        incrementFreeQuota('diagnosis');
      }
      setDiagnosis(result);
      haptics.notifySuccess();
    } catch (err: any) {
      haptics.notifyError();
      if (err?.requiresUpgrade) {
        setRequiresUpgrade(true);
        setDiagError(
          'O Diagnóstico Cognitivo com IA requer um plano ativo Argus.'
        );
      } else {
        setDiagError(
          err?.message || 'Não foi possível gerar o diagnóstico agora.'
        );
      }
    } finally {
      setDiagLoading(false);
    }
  };

  const handleSaveFlashcardFromQuestion = () => {
    if (!currentQuestion || flashcardSaved) return;
    haptics.notifySuccess();
    addFlashcard({
      subjectName: currentQuestion.subjectName,
      topicName: currentQuestion.topicName,
      front:
        diagnosis?.flashcardFront ||
        `[${currentQuestion.banca}] ${currentQuestion.topicName}: qual a regra cobrada?`,
      back: diagnosis?.flashcardBack || currentQuestion.explanation,
      errorOriginQuestionId: currentQuestion.id,
      nextReviewDate: new Date().toISOString().split('T')[0],
    });
    setFlashcardSaved(true);
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader
          title={`Simulador • ${activeBanca}`}
          subtitle={
            currentQuestion
              ? `Questão ${safeIdx + 1} de ${filteredQuestions.length}${!hasActivePlan ? ` • ${remainingFreeQuestions} grátis` : ` • ${sourceTag === 'api' ? 'Online' : 'Cache Offline'}`}`
              : 'Carregando lote...'
          }
          showBack
          rightSlot={
            <View style={styles.headerTools}>
              <Pressable
                onPress={() => {
                  haptics.tapLight();
                  setLargeText((v) => !v);
                }}
                style={[
                  styles.toolIconBtn,
                  {
                    backgroundColor: largeText
                      ? colors.accentPrimarySoft
                      : colors.bgElevated,
                    borderColor: largeText
                      ? colors.accentPrimary
                      : colors.borderStrong,
                  },
                ]}
              >
                <Type
                  size={14}
                  color={largeText ? colors.accentPrimary : colors.textSecondary}
                />
              </Pressable>

              <View
                style={[
                  styles.timerBadge,
                  { backgroundColor: colors.accentPrimarySoft },
                ]}
              >
                <Clock size={12} color={colors.accentPrimary} />
                <Text
                  style={[styles.timerText, { color: colors.accentPrimary }]}
                >
                  {elapsedSec}s
                </Text>
              </View>
            </View>
          }
        />

        {loading || !currentQuestion ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.accentPrimary} />
            <Text style={[styles.loadingText, { color: colors.textMuted }]}>
              Pré-carregando questões auditadas da banca...
            </Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scroll}>
            {/* Filtro horizontal de disciplinas */}
            {availableSubjects.length > 2 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.subjChipsRow}
              >
                {availableSubjects.map((sub) => {
                  const active = subjectFilter === sub;
                  return (
                    <Pressable
                      key={sub}
                      onPress={() => {
                        haptics.tapLight();
                        setSubjectFilter(sub);
                        setIndex(0);
                        setSelectedId(null);
                        setEliminatedIds([]);
                        setRevealed(false);
                      }}
                      style={[
                        styles.subjChip,
                        {
                          backgroundColor: active
                            ? colors.accentPrimary
                            : colors.bgSurface,
                          borderColor: active
                            ? colors.accentPrimary
                            : colors.borderStrong,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.subjChipText,
                          { color: active ? '#FFFFFF' : colors.textSecondary },
                        ]}
                      >
                        {sub}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}

            <View style={styles.metaRow}>
              <Badge
                label={`${currentQuestion.banca} • ${currentQuestion.year}`}
                tone="brand"
              />
              <Badge label={currentQuestion.subjectName} tone="cyan" />
            </View>

            <Card elevated style={styles.statementCard}>
              <Text
                style={[styles.topicLabel, { color: colors.accentPrimary }]}
              >
                {currentQuestion.topicName}
              </Text>
              <Text
                style={[
                  styles.statement,
                  {
                    color: colors.textPrimary,
                    fontSize: largeText ? fontSize.lg : fontSize.md,
                    lineHeight: largeText ? 27 : 24,
                  },
                ]}
              >
                {currentQuestion.statement}
              </Text>
            </Card>

            {!revealed && (
              <View style={styles.confidenceRow}>
                <Text
                  style={[
                    styles.confidenceLabel,
                    { color: colors.textSecondary },
                  ]}
                >
                  Nível de certeza:
                </Text>
                {(['alta', 'media', 'chute'] as const).map((level) => {
                  const active = confidence === level;
                  return (
                    <Pressable
                      key={level}
                      onPress={() => {
                        haptics.tapLight();
                        setConfidence(level);
                      }}
                      style={[
                        styles.confChip,
                        {
                          backgroundColor: active
                            ? colors.accentPrimary
                            : colors.bgSurface,
                          borderColor: active
                            ? colors.accentPrimary
                            : colors.borderStrong,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.confText,
                          { color: active ? '#FFFFFF' : colors.textSecondary },
                        ]}
                      >
                        {level.toUpperCase()}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

            <View style={styles.optionsGap}>
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedId === opt.id;
                const isEliminated = eliminatedIds.includes(opt.id);
                const showRight = revealed && opt.isCorrect;
                const showWrong = revealed && isSelected && !opt.isCorrect;

                return (
                  <View key={opt.id} style={styles.optionRowWrap}>
                    <Pressable
                      disabled={revealed}
                      onPress={() => {
                        if (isEliminated) return;
                        haptics.tapLight();
                        setSelectedId(opt.id);
                      }}
                      onLongPress={() => toggleEliminate(opt.id)}
                      style={[
                        styles.optionCard,
                        {
                          opacity: isEliminated && !revealed ? 0.42 : 1,
                          backgroundColor: showRight
                            ? colors.accentGreenSoft
                            : showWrong
                              ? colors.accentRedSoft
                              : isSelected
                                ? colors.accentPrimarySoft
                                : colors.bgCard,
                          borderColor: showRight
                            ? colors.accentGreen
                            : showWrong
                              ? colors.accentRed
                              : isSelected
                                ? colors.accentPrimary
                                : colors.borderSubtle,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          {
                            color: colors.textPrimary,
                            fontSize: largeText ? fontSize.md : fontSize.sm,
                            lineHeight: largeText ? 24 : 21,
                          },
                          isEliminated && !revealed && styles.strikeOption,
                        ]}
                      >
                        {opt.text}
                      </Text>
                      {showRight ? (
                        <CheckCircle2 size={18} color={colors.accentGreen} />
                      ) : showWrong ? (
                        <XCircle size={18} color={colors.accentRed} />
                      ) : null}
                    </Pressable>

                    {!revealed && (
                      <Pressable
                        onPress={() => toggleEliminate(opt.id)}
                        hitSlop={6}
                        style={[
                          styles.scissorBtn,
                          {
                            backgroundColor: isEliminated
                              ? colors.accentRedSoft
                              : colors.bgElevated,
                            borderColor: isEliminated
                              ? colors.accentRed
                              : colors.borderSubtle,
                          },
                        ]}
                      >
                        <Scissors
                          size={14}
                          color={
                            isEliminated ? colors.accentRed : colors.textMuted
                          }
                        />
                      </Pressable>
                    )}
                  </View>
                );
              })}
            </View>

            {!revealed ? (
              <Button
                title="Confirmar Resposta"
                disabled={!selectedId}
                onPress={confirmAnswer}
              />
            ) : (
              <View style={styles.feedbackSection}>
                <Card
                  style={[
                    styles.explainCard,
                    {
                      backgroundColor: selectedOption?.isCorrect
                        ? colors.accentGreenSoft
                        : colors.accentRedSoft,
                      borderColor: selectedOption?.isCorrect
                        ? colors.accentGreen
                        : colors.accentRed,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.explainHeading,
                      {
                        color: selectedOption?.isCorrect
                          ? colors.accentGreen
                          : colors.accentRed,
                      },
                    ]}
                  >
                    {selectedOption?.isCorrect
                      ? '✓ Gabarito Confirmado!'
                      : '✕ Armadilha da Banca Detectada'}
                  </Text>
                  <Text
                    style={[styles.explainText, { color: colors.textPrimary }]}
                  >
                    {currentQuestion.explanation}
                  </Text>
                  {currentQuestion.cognitiveAnalysis?.commonTrap ? (
                    <View
                      style={[
                        styles.trapBox,
                        { backgroundColor: colors.bgSurface },
                      ]}
                    >
                      <Text
                        style={[
                          styles.trapHeading,
                          { color: colors.accentAmber },
                        ]}
                      >
                        Engenharia Reversa da Banca:
                      </Text>
                      <Text
                        style={[
                          styles.trapText,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {currentQuestion.cognitiveAnalysis.commonTrap}
                      </Text>
                    </View>
                  ) : null}
                </Card>

                <View style={styles.aiActionsRow}>
                  <Button
                    title="Diagnóstico IA"
                    variant="secondary"
                    fullWidth={false}
                    compact
                    loading={diagLoading}
                    onPress={handleGenerateDiagnosis}
                    icon={<Brain size={15} color={colors.accentPrimary} />}
                  />
                  <Button
                    title={
                      flashcardSaved ? 'Flashcard Salvo ✓' : 'Salvar Flashcard'
                    }
                    variant="secondary"
                    fullWidth={false}
                    compact
                    disabled={flashcardSaved}
                    onPress={handleSaveFlashcardFromQuestion}
                    icon={<Sparkles size={15} color={colors.accentGreen} />}
                  />
                </View>

                {diagError ? (
                  <Card
                    style={{
                      gap: 10,
                      borderColor: colors.accentRed,
                      backgroundColor: colors.accentRedSoft,
                    }}
                  >
                    <Text
                      style={{
                        color: colors.accentRed,
                        fontFamily: fonts.semibold,
                        fontSize: fontSize.sm,
                      }}
                    >
                      {diagError}
                    </Text>
                    {requiresUpgrade ? (
                      <Button
                        title="Ver Planos Argus"
                        compact
                        onPress={() => router.push('/upgrade')}
                      />
                    ) : null}
                  </Card>
                ) : null}

                {diagnosis ? (
                  <Card active style={styles.diagCard}>
                    <Badge
                      label={`Diagnóstico IA • ${diagnosis.errorType}`}
                      tone="brand"
                      hasDot
                    />
                    <Text
                      style={[styles.diagTitle, { color: colors.textPrimary }]}
                    >
                      {diagnosis.officialArticle}
                    </Text>
                    <Text
                      style={[
                        styles.diagBody,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {diagnosis.bancaTrapIdentified}
                    </Text>
                    <Text
                      style={[
                        styles.diagAdvice,
                        { color: colors.accentGreen },
                      ]}
                    >
                      Ação recomendada: {diagnosis.actionableAdvice}
                    </Text>
                  </Card>
                ) : null}

                <Button
                  title="Próxima Questão"
                  onPress={handleNext}
                  icon={<ChevronRight size={18} color="#FFFFFF" />}
                />
              </View>
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: { fontFamily: fonts.medium, fontSize: fontSize.sm },
  headerTools: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  toolIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  timerText: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  scroll: { padding: 16, gap: 14, paddingBottom: 40 },
  subjChipsRow: { gap: 7, paddingBottom: 2 },
  subjChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  subjChipText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    fontWeight: '700',
  },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statementCard: { gap: 8 },
  topicLabel: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  statement: {
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    lineHeight: 24,
  },
  confidenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  confidenceLabel: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  confChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  confText: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    fontWeight: '800',
  },
  optionsGap: { gap: 10 },
  optionRowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  optionCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 14,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  optionText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    lineHeight: 21,
  },
  strikeOption: {
    textDecorationLine: 'line-through',
  },
  scissorBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackSection: { gap: 12 },
  explainCard: { gap: 8 },
  explainHeading: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  explainText: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  trapBox: {
    padding: 10,
    borderRadius: radius.sm,
    gap: 3,
  },
  trapHeading: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  trapText: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  aiActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  diagCard: { gap: 8 },
  diagTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.base,
    fontWeight: '800',
  },
  diagBody: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  diagAdvice: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
});
