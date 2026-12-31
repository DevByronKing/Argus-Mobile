import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Grid,
  Lock,
  RotateCcw,
  Scissors,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StatBar } from '@/components/ui/StatBar';
import {
  MOCK_FULL_EXAMS,
  buildLiveSupabaseExams,
  buildSprintMockExam,
} from '@/lib/data/mockExams';
import {
  calculateExamScore,
  estimateSimulatedRank,
  type ExamAnswerItem,
} from '@/lib/examScoring';
import {
  getExamFamily,
  getExamFamilyTag,
  getExamQuestionInstitutionFilter,
  getExamShortLabel,
  isFocusConcurso,
  mockExamMatchesExam,
} from '@/lib/examScope';
import type {
  MockExam,
  MockExamAnswer,
  MockExamResult,
  Question,
} from '@/lib/types';
import { questionsApi } from '@/services/api';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function shortInstitutionLabel(inst: string): string {
  const lower = inst.toLowerCase();
  if (lower.includes('banco central') || lower.includes('bacen')) return 'BACEN';
  if (lower.includes('ebserh')) return 'EBSERH';
  if (lower.includes('rodoviária') || lower.includes('rodoviaria') || lower === 'prf') return 'PRF';
  if (lower.includes('receita federal')) return 'Receita Federal';
  if (lower.includes('ordem dos advogados') || lower.includes('oab')) return 'OAB';
  if (lower.includes('justiça de são paulo') || lower.includes('tj-sp')) return 'TJ-SP';
  if (lower.includes('trabalho') || lower.includes('trt')) return 'TRTs';
  if (lower.includes('caixa')) return 'Caixa';
  if (lower.includes('banco do brasil')) return 'Banco do Brasil';
  if (lower.includes('polícia federal')) return 'PF';
  return inst;
}

function getOptionOfficialSymbol(question: Question, optionId: string | null): string | null {
  if (!optionId) return null;
  const idx = question.options.findIndex((o) => o.id === optionId);
  if (idx === -1) return null;
  const opt = question.options[idx];
  const upper = opt.text.trim().toUpperCase();
  if (upper === 'CERTO' || upper === 'ERRADO') return upper;
  return String.fromCharCode(65 + idx);
}

function getQuestionOfficialAnswer(question: Question): string {
  const idx = question.options.findIndex((o) => o.isCorrect);
  if (idx === -1) return 'A';
  const opt = question.options[idx];
  const upper = opt.text.trim().toUpperCase();
  if (upper === 'CERTO' || upper === 'ERRADO') return upper;
  return String.fromCharCode(65 + idx);
}

export default function MockExamScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const hasActivePlan = useAuthStore((s) => s.hasActivePlan);

  const activeExam = useStudyStore((s) => s.activeExam);
  const mockExamHistory = useStudyStore((s) => s.mockExamHistory);
  const recordMockExamResult = useStudyStore((s) => s.recordMockExamResult);
  const recordTopicAttempt = useStudyStore((s) => s.recordTopicAttempt);
  const addFlashcardsBatch = useStudyStore((s) => s.addFlashcardsBatch);
  const addMistake = useStudyStore((s) => s.addMistake);

  const examLabel = useMemo(() => getExamShortLabel(activeExam), [activeExam]);
  const examFamily = useMemo(() => getExamFamily(activeExam), [activeExam]);
  const institutionFilter = useMemo(
    () => getExamQuestionInstitutionFilter(activeExam),
    [activeExam]
  );

  const [viewMode, setViewMode] = useState<'select' | 'in_progress' | 'result'>(
    'select'
  );
  const [showOtherFocusExams, setShowOtherFocusExams] = useState(false);
  const [liveExams, setLiveExams] = useState<MockExam[]>([]);
  const [loadingLiveExams, setLoadingLiveExams] = useState<boolean>(true);
  const [selectedExam, setSelectedExam] = useState<MockExam>(MOCK_FULL_EXAMS[0]);
  const [answers, setAnswers] = useState<Record<string, MockExamAnswer>>({});
  const [eliminatedMap, setEliminatedMap] = useState<Record<string, string[]>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(1800);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmFinishOpen, setConfirmFinishOpen] = useState(false);
  const [result, setResult] = useState<MockExamResult | null>(null);
  const [exportedSrs, setExportedSrs] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'blank'>(
    'all'
  );

  const finishRef = useRef<() => void>(() => {});

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await questionsApi.fetchQuestions({ limit: 2500 });
        if (!mounted) return;
        if (res.source === 'api' && res.questions.length > 0) {
          setLiveExams(buildLiveSupabaseExams(res.questions));
        }
      } catch {
        // Fallback local já disponível
      } finally {
        if (mounted) setLoadingLiveExams(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredLiveExams = useMemo(
    () => liveExams.filter((ex) => getExamFamily(ex) === examFamily),
    [liveExams, examFamily]
  );

  const scopedExams = useMemo(() => {
    const matched = MOCK_FULL_EXAMS.filter((ex) =>
      mockExamMatchesExam(ex, activeExam)
    );
    return matched.length > 0
      ? matched
      : MOCK_FULL_EXAMS.filter((ex) => isFocusConcurso(ex));
  }, [activeExam]);

  const otherFocusExams = useMemo(
    () =>
      MOCK_FULL_EXAMS.filter(
        (ex) => isFocusConcurso(ex) && !mockExamMatchesExam(ex, activeExam)
      ),
    [activeExam]
  );

  const startExam = (exam: MockExam) => {
    if (!exam.isFreeDemo && !hasActivePlan) {
      haptics.tapMedium();
      router.push('/upgrade');
      return;
    }

    const init: Record<string, MockExamAnswer> = {};
    exam.questions.forEach((q) => {
      init[q.id] = {
        questionId: q.id,
        selectedOptionId: null,
        isFlaggedForReview: false,
      };
    });

    haptics.notifySuccess();
    setSelectedExam(exam);
    setAnswers(init);
    setEliminatedMap({});
    setCurrentIdx(0);
    setRemainingSeconds(exam.durationMinutes * 60);
    setResult(null);
    setExportedSrs(false);
    setReviewFilter('all');
    setViewMode('in_progress');
  };

  const handleFinishExam = () => {
    setConfirmFinishOpen(false);
    setSheetOpen(false);

    const items: ExamAnswerItem[] = selectedExam.questions.map((q) => {
      const ans = answers[q.id];
      const chosen = q.options.find((o) => o.id === ans?.selectedOptionId);
      if (ans?.selectedOptionId && chosen) {
        recordTopicAttempt(q.subjectName, q.topicName, chosen.isCorrect);
      }
      return {
        questionId: q.id,
        subjectName: q.subjectName,
        selectedOption: getOptionOfficialSymbol(q, ans?.selectedOptionId || null),
        officialAnswer: getQuestionOfficialAnswer(q),
        isAnnulled: q.legalStatus === 'anulada_oficial',
        weight: 1,
      };
    });

    const scored = calculateExamScore({
      examId: selectedExam.id,
      examTitle: selectedExam.title,
      banca: selectedExam.banca,
      totalQuestions: selectedExam.questions.length,
      scoringRule: selectedExam.scoringRule,
      answers: items,
      cutoffScore: selectedExam.estimatedCutoffScore,
    });

    const rankInfo = estimateSimulatedRank(
      scored.percentage,
      scored.cutoffScore
    );
    const spent = Math.max(
      1,
      selectedExam.durationMinutes * 60 - remainingSeconds
    );

    const finalResult: MockExamResult = {
      mockExamId: selectedExam.id,
      mockExamTitle: selectedExam.title,
      banca: selectedExam.banca,
      scoringRule: selectedExam.scoringRule,
      totalQuestions: scored.totalQuestions,
      answeredCount: scored.answeredCount,
      correctCount: scored.correctCount,
      wrongCount: scored.wrongCount,
      blankCount: scored.blankCount,
      grossScore: scored.grossScore,
      penaltyDeductions: scored.penaltyDeductions,
      netScore: scored.netScore,
      percentage: scored.percentage,
      simulatedRank: rankInfo.simulatedRank,
      totalCandidates: rankInfo.totalCandidates,
      isAboveCutoff: scored.isAboveCutoff,
      cutoffScore: scored.cutoffScore,
      timeSpentSeconds: spent,
      completedAt: new Date().toISOString(),
      subjectBreakdown: scored.subjectBreakdown,
    };

    recordMockExamResult(finalResult);
    setResult(finalResult);
    setViewMode('result');
    haptics.notifySuccess();
  };

  useEffect(() => {
    finishRef.current = handleFinishExam;
  });

  useEffect(() => {
    if (viewMode !== 'in_progress') return;
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          queueMicrotask(() => finishRef.current());
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [viewMode]);

  const currentQuestion = selectedExam.questions[currentIdx];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;

  const answeredSoFar = useMemo(
    () =>
      Object.values(answers).filter((a) => a.selectedOptionId !== null).length,
    [answers]
  );

  const flaggedCount = useMemo(
    () => Object.values(answers).filter((a) => a.isFlaggedForReview).length,
    [answers]
  );

  const toggleEliminateOption = (questionId: string, optionId: string) => {
    haptics.tapLight();
    setEliminatedMap((prev) => {
      const list = prev[questionId] || [];
      const exists = list.includes(optionId);
      return {
        ...prev,
        [questionId]: exists
          ? list.filter((id) => id !== optionId)
          : [...list, optionId],
      };
    });
  };

  const handleExportWrongToSrsAndMistakes = () => {
    if (exportedSrs) return;
    const today = new Date().toISOString().split('T')[0];
    const cardsToCreate: {
      subjectName: string;
      topicName: string;
      front: string;
      back: string;
      errorOriginQuestionId?: string;
      nextReviewDate: string;
      tags?: string[];
    }[] = [];

    selectedExam.questions.forEach((q) => {
      const ans = answers[q.id];
      const chosen = q.options.find((o) => o.id === ans?.selectedOptionId);
      const isCorrect = Boolean(chosen?.isCorrect);
      if (!isCorrect) {
        cardsToCreate.push({
          subjectName: q.subjectName,
          topicName: q.topicName,
          front: `[${q.banca}] ${q.topicName}: qual a regra decisiva cobrada na prova?`,
          back: q.explanation,
          errorOriginQuestionId: q.id,
          nextReviewDate: today,
          tags: [getExamFamilyTag(activeExam), q.banca],
        });

        if (chosen) {
          addMistake({
            id: `m-sim-${q.id}-${Date.now()}`,
            question: q,
            attemptDate: new Date().toISOString(),
            userSelectedOptionId: chosen.id,
            errorType: 'pegadinha_banca',
            confidenceLevel: 'media',
            feedback: q.explanation,
            actionableAdvice:
              q.cognitiveAnalysis?.commonTrap ||
              'Revisar o dispositivo legal destacado na explicação.',
            isOvercome: false,
            revancheAttemptsCount: 0,
          });
        }
      }
    });

    if (cardsToCreate.length > 0) {
      addFlashcardsBatch(cardsToCreate);
    }
    haptics.notifySuccess();
    setExportedSrs(true);
  };

  if (viewMode === 'in_progress' && currentQuestion) {
    const eliminatedForCurrent = eliminatedMap[currentQuestion.id] || [];
    const progressPct = Math.round(
      ((currentIdx + 1) / Math.max(1, selectedExam.questions.length)) * 100
    );
    const isUrgent = remainingSeconds < 180;

    return (
      <AmbientCanvas>
        <SafeAreaView style={styles.safe}>
          <ScreenHeader
            title={`Questão ${currentIdx + 1}/${selectedExam.questions.length}`}
            subtitle={selectedExam.title}
            onBackPress={() => setConfirmFinishOpen(true)}
            rightSlot={
              <View style={styles.runnerRightRow}>
                <Pressable
                  onPress={() => {
                    haptics.tapLight();
                    setSheetOpen(true);
                  }}
                  style={[
                    styles.sheetBtn,
                    {
                      backgroundColor: colors.bgElevated,
                      borderColor: colors.borderStrong,
                    },
                  ]}
                >
                  <Grid size={15} color={colors.accentPrimary} />
                </Pressable>
                <View
                  style={[
                    styles.clockPill,
                    {
                      backgroundColor: isUrgent
                        ? colors.accentRedSoft
                        : colors.accentPrimarySoft,
                    },
                  ]}
                >
                  <Clock
                    size={13}
                    color={isUrgent ? colors.accentRed : colors.accentPrimary}
                  />
                  <Text
                    style={[
                      styles.clockText,
                      {
                        color: isUrgent
                          ? colors.accentRed
                          : colors.accentPrimary,
                      },
                    ]}
                  >
                    {formatClock(remainingSeconds)}
                  </Text>
                </View>
              </View>
            }
          />

          <View style={styles.progressStrip}>
            <ProgressBar
              value={progressPct}
              color={colors.accentPrimary}
              height={5}
            />
          </View>

          <ScrollView contentContainerStyle={styles.scroll}>
            <View style={styles.metaRow}>
              <Badge
                label={
                  selectedExam.scoringRule === 'cebraspe_uma_anula_uma'
                    ? 'CEBRASPE • 1 ERRADA ANULA 1 CERTA'
                    : `${selectedExam.banca} • MÚLTIPLA ESCOLHA`
                }
                tone={
                  selectedExam.scoringRule === 'cebraspe_uma_anula_uma'
                    ? 'amber'
                    : 'brand'
                }
                hasDot
              />
              <Badge label={currentQuestion.subjectName} tone="cyan" />
            </View>

            <Card elevated style={styles.statementCard}>
              <Text
                style={[styles.topicLabel, { color: colors.accentPrimary }]}
              >
                {currentQuestion.topicName}
              </Text>
              <Text style={[styles.statement, { color: colors.textPrimary }]}>
                {currentQuestion.statement}
              </Text>
            </Card>

            <View style={styles.tacticalBar}>
              <Pressable
                onPress={() => {
                  haptics.tapLight();
                  setAnswers((prev) => ({
                    ...prev,
                    [currentQuestion.id]: {
                      questionId: currentQuestion.id,
                      selectedOptionId: null,
                      isFlaggedForReview:
                        prev[currentQuestion.id]?.isFlaggedForReview || false,
                    },
                  }));
                }}
                style={[
                  styles.tacticalChip,
                  {
                    backgroundColor:
                      currentAnswer?.selectedOptionId === null
                        ? colors.accentAmberSoft
                        : colors.bgElevated,
                    borderColor:
                      currentAnswer?.selectedOptionId === null
                        ? colors.accentAmber
                        : colors.borderStrong,
                  },
                ]}
              >
                <RotateCcw size={13} color={colors.accentAmber} />
                <Text
                  style={[styles.tacticalText, { color: colors.textPrimary }]}
                >
                  Deixar em Branco
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  haptics.tapLight();
                  setAnswers((prev) => ({
                    ...prev,
                    [currentQuestion.id]: {
                      questionId: currentQuestion.id,
                      selectedOptionId:
                        prev[currentQuestion.id]?.selectedOptionId || null,
                      isFlaggedForReview:
                        !prev[currentQuestion.id]?.isFlaggedForReview,
                    },
                  }));
                }}
                style={[
                  styles.tacticalChip,
                  {
                    backgroundColor: currentAnswer?.isFlaggedForReview
                      ? colors.accentPrimarySoft
                      : colors.bgElevated,
                    borderColor: currentAnswer?.isFlaggedForReview
                      ? colors.accentPrimary
                      : colors.borderStrong,
                  },
                ]}
              >
                <Flag size={13} color={colors.accentPrimary} />
                <Text
                  style={[styles.tacticalText, { color: colors.textPrimary }]}
                >
                  {currentAnswer?.isFlaggedForReview
                    ? 'Marcada p/ Revisão'
                    : 'Marcar Revisão'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.optionsList}>
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = currentAnswer?.selectedOptionId === opt.id;
                const isEliminated = eliminatedForCurrent.includes(opt.id);
                const letter =
                  opt.text.toUpperCase() === 'CERTO' ||
                  opt.text.toUpperCase() === 'ERRADO'
                    ? opt.text.charAt(0).toUpperCase()
                    : String.fromCharCode(65 + idx);

                return (
                  <View key={opt.id} style={styles.optionRowWrap}>
                    <Pressable
                      onPress={() => {
                        if (isEliminated) return;
                        haptics.tapLight();
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.id]: {
                            questionId: currentQuestion.id,
                            selectedOptionId: opt.id,
                            isFlaggedForReview:
                              prev[currentQuestion.id]?.isFlaggedForReview ||
                              false,
                          },
                        }));
                      }}
                      style={[
                        styles.optionCard,
                        {
                          opacity: isEliminated ? 0.42 : 1,
                          backgroundColor: isSelected
                            ? colors.accentPrimarySoft
                            : colors.bgCard,
                          borderColor: isSelected
                            ? colors.accentPrimary
                            : colors.borderSubtle,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.letterCircle,
                          {
                            backgroundColor: isSelected
                              ? colors.accentPrimary
                              : colors.bgElevated,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.letterText,
                            {
                              color: isSelected
                                ? '#FFFFFF'
                                : colors.textSecondary,
                            },
                          ]}
                        >
                          {letter}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.optionText,
                          { color: colors.textPrimary },
                          isEliminated && styles.strikeText,
                        ]}
                      >
                        {opt.text}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() =>
                        toggleEliminateOption(currentQuestion.id, opt.id)
                      }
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
                  </View>
                );
              })}
            </View>

            <View style={styles.navButtonsRow}>
              <Button
                title="Anterior"
                variant="secondary"
                fullWidth={false}
                disabled={currentIdx === 0}
                onPress={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                icon={<ChevronLeft size={16} color={colors.textPrimary} />}
              />

              {currentIdx + 1 < selectedExam.questions.length ? (
                <Button
                  title="Próxima"
                  fullWidth={false}
                  onPress={() => setCurrentIdx((i) => i + 1)}
                  icon={<ChevronRight size={16} color="#FFFFFF" />}
                />
              ) : (
                <Button
                  title="Entregar Folha"
                  variant="emerald"
                  fullWidth={false}
                  onPress={() => setConfirmFinishOpen(true)}
                  icon={<CheckCircle2 size={16} color="#FFFFFF" />}
                />
              )}
            </View>
          </ScrollView>

          {/* Modal Folha de Respostas */}
          <Modal
            visible={sheetOpen}
            animationType="slide"
            transparent
            onRequestClose={() => setSheetOpen(false)}
          >
            <View style={styles.modalBackdrop}>
              <Card elevated hero style={styles.modalCard}>
                <Text
                  style={[styles.modalTitle, { color: colors.textPrimary }]}
                >
                  Folha Oficial de Respostas
                </Text>
                <Text
                  style={[styles.modalSub, { color: colors.textSecondary }]}
                >
                  {answeredSoFar} respondidas •{' '}
                  {selectedExam.questions.length - answeredSoFar} em branco •{' '}
                  {flaggedCount} em revisão
                </Text>

                <ScrollView
                  style={{ maxHeight: 320 }}
                  contentContainerStyle={styles.sheetGrid}
                >
                  {selectedExam.questions.map((q, idx) => {
                    const ans = answers[q.id];
                    const hasAns = Boolean(ans?.selectedOptionId);
                    const flagged = Boolean(ans?.isFlaggedForReview);
                    const active = idx === currentIdx;
                    return (
                      <Pressable
                        key={q.id}
                        onPress={() => {
                          setCurrentIdx(idx);
                          setSheetOpen(false);
                        }}
                        style={[
                          styles.sheetCell,
                          {
                            backgroundColor: hasAns
                              ? colors.accentPrimary
                              : flagged
                                ? colors.accentAmberSoft
                                : colors.bgElevated,
                            borderColor: active
                              ? colors.accentGreen
                              : flagged
                                ? colors.accentAmber
                                : colors.borderStrong,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.sheetCellText,
                            { color: hasAns ? '#FFFFFF' : colors.textPrimary },
                          ]}
                        >
                          {idx + 1}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <View style={styles.modalActions}>
                  <Button
                    title="Continuar Prova"
                    variant="secondary"
                    fullWidth={false}
                    onPress={() => setSheetOpen(false)}
                  />
                  <Button
                    title="Finalizar Agora"
                    variant="emerald"
                    fullWidth={false}
                    onPress={() => {
                      setSheetOpen(false);
                      setConfirmFinishOpen(true);
                    }}
                  />
                </View>
              </Card>
            </View>
          </Modal>

          {/* Modal Confirmar Entrega */}
          <Modal
            visible={confirmFinishOpen}
            animationType="fade"
            transparent
            onRequestClose={() => setConfirmFinishOpen(false)}
          >
            <View style={styles.modalBackdrop}>
              <Card elevated hero style={styles.modalCard}>
                <View style={styles.rowGap}>
                  <AlertTriangle size={22} color={colors.accentAmber} />
                  <Text
                    style={[styles.modalTitle, { color: colors.textPrimary }]}
                  >
                    Entregar Caderno de Prova?
                  </Text>
                </View>
                <Text
                  style={[styles.modalSub, { color: colors.textSecondary }]}
                >
                  Você respondeu {answeredSoFar} de{' '}
                  {selectedExam.questions.length} questões (
                  {selectedExam.questions.length - answeredSoFar} deixadas em
                  branco).
                  {selectedExam.scoringRule === 'cebraspe_uma_anula_uma'
                    ? ' No modelo Cebraspe, itens em branco não geram penalidade.'
                    : ''}
                </Text>
                <View style={styles.modalActions}>
                  <Button
                    title="Voltar"
                    variant="secondary"
                    fullWidth={false}
                    onPress={() => setConfirmFinishOpen(false)}
                  />
                  <Button
                    title="Corrigir Prova"
                    variant="emerald"
                    fullWidth={false}
                    onPress={handleFinishExam}
                  />
                </View>
              </Card>
            </View>
          </Modal>
        </SafeAreaView>
      </AmbientCanvas>
    );
  }

  if (viewMode === 'result' && result) {
    const reviewItems = selectedExam.questions.filter((q) => {
      const ans = answers[q.id];
      const chosen = q.options.find((o) => o.id === ans?.selectedOptionId);
      if (reviewFilter === 'blank') return !ans?.selectedOptionId;
      if (reviewFilter === 'wrong') {
        return Boolean(ans?.selectedOptionId && !chosen?.isCorrect);
      }
      return true;
    });

    return (
      <AmbientCanvas>
        <SafeAreaView style={styles.safe}>
          <ScreenHeader
            title="Boletim Oficial do Simulado"
            subtitle={result.mockExamTitle}
            onBackPress={() => setViewMode('select')}
          />

          <ScrollView contentContainerStyle={styles.scroll}>
            <Card hero variant="passport" style={styles.resultHero}>
              <View style={styles.rowBetween}>
                <Badge
                  label={
                    result.isAboveCutoff
                      ? 'CLASSIFICADO ACIMA DO CORTE'
                      : 'ABAIXO DA NOTA DE CORTE'
                  }
                  tone={result.isAboveCutoff ? 'green' : 'amber'}
                  hasDot
                />
                <Text style={styles.rankBadge}>
                  #{result.simulatedRank} / {result.totalCandidates}
                </Text>
              </View>

              <View style={styles.scoreMainRow}>
                <View>
                  <Text style={styles.scoreBig}>{result.percentage}%</Text>
                  <Text style={styles.scoreCaption}>
                    Nota Líquida: {result.netScore} pts (Corte:{' '}
                    {result.cutoffScore}%)
                  </Text>
                </View>
                <Trophy
                  size={40}
                  color={result.isAboveCutoff ? '#34D399' : '#FBBF24'}
                />
              </View>

              <ProgressBar
                value={result.percentage}
                color={result.isAboveCutoff ? '#34D399' : '#FBBF24'}
                trackColor="rgba(255, 255, 255, 0.2)"
                height={9}
              />

              <View style={styles.breakdownPills}>
                <Text style={styles.pillLight}>
                  ✓ {result.correctCount} Certas
                </Text>
                <Text style={styles.pillLight}>
                  ✕ {result.wrongCount} Erradas
                </Text>
                <Text style={styles.pillLight}>
                  ○ {result.blankCount} Branco
                </Text>
                {result.penaltyDeductions > 0 ? (
                  <Text style={[styles.pillLight, { color: '#FCA5A5' }]}>
                    −{result.penaltyDeductions} Penalidade Cebraspe
                  </Text>
                ) : null}
              </View>
            </Card>

            <Button
              title={
                exportedSrs
                  ? 'Erros Exportados p/ SM-2 & Revanche ✓'
                  : 'Converter Erros em Flashcards SM-2 & Revanche'
              }
              variant={exportedSrs ? 'secondary' : 'primary'}
              disabled={exportedSrs}
              onPress={handleExportWrongToSrsAndMistakes}
              icon={
                <Sparkles
                  size={16}
                  color={exportedSrs ? colors.accentGreen : '#FFFFFF'}
                />
              }
            />

            <Card elevated style={styles.sectionCard}>
              <Text
                style={[styles.sectionTitle, { color: colors.textPrimary }]}
              >
                Rendimento Líquido por Disciplina
              </Text>
              {result.subjectBreakdown.map((sub) => {
                const subPct = Math.round(
                  (sub.netScore / Math.max(1, sub.total)) * 100
                );
                return (
                  <StatBar
                    key={sub.subjectName}
                    label={`${sub.subjectName} (${sub.correct}C / ${sub.wrong}E / ${sub.blank}B)`}
                    value={subPct}
                    color={
                      subPct >= result.cutoffScore
                        ? colors.accentGreen
                        : colors.accentPrimary
                    }
                  />
                );
              })}
            </Card>

            <View style={styles.filterRow}>
              {(
                [
                  { id: 'all', label: 'Todas' },
                  { id: 'wrong', label: 'Erradas' },
                  { id: 'blank', label: 'Em Branco' },
                ] as const
              ).map((tab) => {
                const active = reviewFilter === tab.id;
                return (
                  <Pressable
                    key={tab.id}
                    onPress={() => setReviewFilter(tab.id)}
                    style={[
                      styles.filterChip,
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
                        styles.filterChipText,
                        { color: active ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {reviewItems.map((q, i) => {
              const ans = answers[q.id];
              const chosen = q.options.find(
                (o) => o.id === ans?.selectedOptionId
              );
              const rightOpt = q.options.find((o) => o.isCorrect);
              const isBlank = !ans?.selectedOptionId;
              const isCorrect = Boolean(chosen?.isCorrect);

              return (
                <Card key={q.id} elevated style={styles.reviewCard}>
                  <View style={styles.rowBetween}>
                    <Badge label={q.subjectName} tone="brand" />
                    <View style={styles.rowGap}>
                      {isBlank ? (
                        <Badge label="EM BRANCO (0 pt)" tone="amber" />
                      ) : isCorrect ? (
                        <>
                          <CheckCircle2 size={16} color={colors.accentGreen} />
                          <Badge label="ACERTOU" tone="green" />
                        </>
                      ) : (
                        <>
                          <XCircle size={16} color={colors.accentRed} />
                          <Badge label="ERROU" tone="red" />
                        </>
                      )}
                    </View>
                  </View>
                  <Text
                    style={[styles.reviewStmt, { color: colors.textPrimary }]}
                  >
                    {i + 1}. {q.statement}
                  </Text>
                  <Text
                    style={[
                      styles.reviewAns,
                      { color: colors.accentGreen },
                    ]}
                  >
                    {selectedExam.isOfficialPastExam
                      ? 'Gabarito Oficial:'
                      : 'Gabarito Comentado:'}{' '}
                    {rightOpt?.text}
                  </Text>
                  <Text
                    style={[
                      styles.reviewExp,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {q.explanation}
                  </Text>
                </Card>
              );
            })}

            <Button
              title="Voltar ao Catálogo de Simulados"
              variant="secondary"
              onPress={() => setViewMode('select')}
            />
          </ScrollView>
        </SafeAreaView>
      </AmbientCanvas>
    );
  }

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader
          title="Simulados Cronometrados"
          subtitle="Banco oficial ao vivo + cadernos auditados por banca"
          showBack
        />

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Gerador de Sprint Tático */}
          <Card hero variant="passport" style={styles.sprintHero}>
            <Badge label="Treino Rápido Liberado" tone="onDark" hasDot />
            <Text style={styles.sprintTitle}>
              Sprint Tático Cronometrado (10 Questões)
            </Text>
            <Text style={styles.sprintSub}>
              Bateria cronometrada exclusiva de {examLabel} ({activeExam.banca}) com cálculo real de nota líquida e ranking.
            </Text>
            <Button
              title={`Iniciar Sprint (${examLabel})`}
              variant="emerald"
              compact
              onPress={() =>
                startExam(
                  buildSprintMockExam(
                    activeExam.banca,
                    institutionFilter,
                    examLabel
                  )
                )
              }
            />
          </Card>

          {mockExamHistory.length > 0 ? (
            <Card style={styles.historyBanner}>
              <View style={styles.rowBetween}>
                <View style={styles.flex1}>
                  <Text
                    style={[styles.histTitle, { color: colors.textPrimary }]}
                  >
                    Último Simulado: {mockExamHistory[0].mockExamTitle}
                  </Text>
                  <Text
                    style={[styles.histSub, { color: colors.textSecondary }]}
                  >
                    Nota Líquida: {mockExamHistory[0].percentage}% • Posição #
                    {mockExamHistory[0].simulatedRank}
                  </Text>
                </View>
                <Badge
                  label={
                    mockExamHistory[0].isAboveCutoff ? 'APROVADO' : 'EM EVOLUÇÃO'
                  }
                  tone={mockExamHistory[0].isAboveCutoff ? 'green' : 'amber'}
                />
              </View>
            </Card>
          ) : null}

          <View style={styles.rowBetween}>
            <Badge
              label={`Foco ativo: ${examLabel} (${activeExam.banca})`}
              tone="brand"
              hasDot
            />
          </View>

          {loadingLiveExams ? (
            <Card style={styles.historyBanner}>
              <View style={styles.rowGap}>
                <ActivityIndicator size="small" color={colors.accentPrimary} />
                <Text style={[styles.histSub, { color: colors.textSecondary }]}>
                  Verificando cadernos homologados de {examLabel} no servidor...
                </Text>
              </View>
            </Card>
          ) : filteredLiveExams.length > 0 ? (
            <View style={{ gap: 10 }}>
              <View style={styles.rowBetween}>
                <Text
                  style={[styles.sectionTitle, { color: colors.textPrimary }]}
                >
                  Banco Oficial • {examLabel}
                </Text>
                <Badge label="OFICIAL • AO VIVO" tone="green" hasDot />
              </View>

              {filteredLiveExams.map((exam) => (
                <Card key={exam.id} elevated active style={styles.examCard}>
                  <View style={styles.rowBetween}>
                    <Badge
                      label={`${exam.banca} • ${exam.examYear || 2024}`}
                      tone="brand"
                    />
                    <Badge
                      label={
                        exam.scoringRule === 'cebraspe_uma_anula_uma'
                          ? '1 ERRADA ANULA 1'
                          : 'OFICIAL HOMOLOGADA'
                      }
                      tone="green"
                    />
                  </View>

                  <Text
                    style={[styles.examTitle, { color: colors.textPrimary }]}
                  >
                    {exam.title}
                  </Text>
                  <Text
                    style={[styles.examDesc, { color: colors.textSecondary }]}
                  >
                    {exam.description}
                  </Text>

                  <View
                    style={[
                      styles.cutoffBox,
                      { backgroundColor: colors.bgElevated },
                    ]}
                  >
                    <Text
                      style={[
                        styles.cutoffText,
                        { color: colors.accentPrimary },
                      ]}
                    >
                      ⏱ {exam.durationMinutes} min • {exam.totalQuestions}{' '}
                      {exam.totalQuestions === 1 ? 'item oficial' : 'itens oficiais'} •
                      Corte Ref.: {exam.estimatedCutoffScore}%
                    </Text>
                  </View>

                  <Button
                    title="Abrir Caderno Oficial"
                    compact
                    onPress={() => startExam(exam)}
                  />
                </Card>
              ))}
            </View>
          ) : null}

          <View style={{ gap: 4, marginTop: 4 }}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Simulados para {examLabel}
            </Text>
            <Text style={[styles.histSub, { color: colors.textMuted }]}>
              Cadernos temáticos no estilo {activeExam.banca} direcionados ao seu edital ativo.
            </Text>
          </View>

          {scopedExams.map((exam) => {
            const locked = !exam.isFreeDemo && !hasActivePlan;
            return (
              <Card key={exam.id} elevated style={styles.examCard}>
                <View style={styles.rowBetweenWrap}>
                  <Badge
                    label={`${exam.banca} • ${shortInstitutionLabel(exam.institution)}`}
                    tone="brand"
                  />
                  <Badge
                    label={
                      locked
                        ? 'EXCLUSIVO PRO'
                        : exam.scoringRule === 'cebraspe_uma_anula_uma'
                          ? '1 ERRADA ANULA 1'
                          : 'LIBERADO'
                    }
                    tone={
                      locked
                        ? 'amber'
                        : exam.scoringRule === 'cebraspe_uma_anula_uma'
                          ? 'red'
                          : 'green'
                    }
                  />
                </View>

                <Text style={[styles.examTitle, { color: colors.textPrimary }]}>
                  {exam.title}
                </Text>
                <Text
                  style={[styles.examDesc, { color: colors.textSecondary }]}
                >
                  {exam.description}
                </Text>

                <View
                  style={[
                    styles.cutoffBox,
                    { backgroundColor: colors.bgElevated },
                  ]}
                >
                  <Text
                    style={[styles.cutoffText, { color: colors.accentPrimary }]}
                  >
                    ⏱ {exam.durationMinutes} min • {exam.totalQuestions}{' '}
                    questões • Meta de Referência: {exam.estimatedCutoffScore}%
                  </Text>
                </View>

                <Button
                  title={
                    locked
                      ? 'Desbloquear Simulado'
                      : 'Iniciar Simulado Cronometrado'
                  }
                  variant={locked ? 'secondary' : 'primary'}
                  compact
                  onPress={() => startExam(exam)}
                  icon={
                    locked ? (
                      <Lock size={15} color={colors.textPrimary} />
                    ) : undefined
                  }
                />
              </Card>
            );
          })}

          {otherFocusExams.length > 0 ? (
            <View style={{ gap: 10, marginTop: 4 }}>
              <Button
                title={
                  showOtherFocusExams
                    ? 'Ocultar outros cadernos (PRF, BACEN e EBSERH)'
                    : `Ver outros cadernos (PRF, BACEN e EBSERH) • ${otherFocusExams.length}`
                }
                variant="secondary"
                compact
                onPress={() => {
                  haptics.tapLight();
                  setShowOtherFocusExams((v) => !v);
                }}
              />
              {showOtherFocusExams
                ? otherFocusExams.map((exam) => {
                    const locked = !exam.isFreeDemo && !hasActivePlan;
                    return (
                      <Card key={exam.id} style={styles.examCard}>
                        <View style={styles.rowBetweenWrap}>
                          <Badge
                            label={`${exam.banca} • ${shortInstitutionLabel(exam.institution)}`}
                            tone="brand"
                          />
                          <Badge
                            label={
                              locked
                                ? 'EXCLUSIVO PRO'
                                : exam.scoringRule === 'cebraspe_uma_anula_uma'
                                  ? '1 ERRADA ANULA 1'
                                  : 'LIBERADO'
                            }
                            tone={locked ? 'amber' : 'green'}
                          />
                        </View>
                        <Text
                          style={[styles.examTitle, { color: colors.textPrimary }]}
                        >
                          {exam.title}
                        </Text>
                        <Text
                          style={[styles.examDesc, { color: colors.textSecondary }]}
                        >
                          {exam.description}
                        </Text>
                        <Button
                          title={
                            locked
                              ? 'Desbloquear Simulado'
                              : 'Iniciar Simulado'
                          }
                          variant="secondary"
                          compact
                          onPress={() => startExam(exam)}
                        />
                      </Card>
                    );
                  })
                : null}
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 14, paddingBottom: 36 },
  sprintHero: { gap: 10 },
  sprintTitle: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: fontSize.lg,
    fontWeight: '800',
  },
  sprintSub: {
    fontFamily: fonts.regular,
    color: '#E2E8F0',
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  historyBanner: { padding: 14 },
  histTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  histSub: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  filterChipText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  examCard: { gap: 10 },
  examTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  examDesc: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  cutoffBox: {
    padding: 10,
    borderRadius: radius.sm,
  },
  cutoffText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    fontWeight: '700',
  },
  runnerRightRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sheetBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  clockText: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  progressStrip: { paddingHorizontal: 16, paddingTop: 6 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statementCard: { gap: 8 },
  topicLabel: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  statement: {
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    lineHeight: 24,
  },
  tacticalBar: {
    flexDirection: 'row',
    gap: 8,
  },
  tacticalChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  tacticalText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  optionsList: { gap: 10 },
  optionRowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  optionCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  letterCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterText: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  optionText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  strikeText: {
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
  navButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: { gap: 14 },
  modalTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.lg,
    fontWeight: '800',
  },
  modalSub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  sheetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sheetCell: {
    width: 44,
    height: 44,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetCellText: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowBetweenWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex1: { flex: 1 },
  resultHero: { gap: 12 },
  rankBadge: {
    fontFamily: fonts.extrabold,
    color: '#BAE6FD',
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  scoreMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scoreBig: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: fontSize.xxxl,
    fontWeight: '800',
  },
  scoreCaption: {
    fontFamily: fonts.medium,
    color: '#E2E8F0',
    fontSize: fontSize.xs,
  },
  breakdownPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  pillLight: {
    fontFamily: fonts.bold,
    color: '#F1F5F9',
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  sectionCard: { gap: 12 },
  sectionTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  reviewCard: { gap: 8 },
  reviewStmt: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  reviewAns: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  reviewExp: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
});
