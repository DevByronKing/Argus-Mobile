import React, { useMemo, useState } from 'react';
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
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Sparkles } from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { MOCK_DISCURSIVE_PROMPTS } from '@/lib/data/initialData';
import { discursiveMatchesExam, getExamShortLabel } from '@/lib/examScope';
import type { DiscursiveEvaluation } from '@/lib/types';
import { aiApi } from '@/services/api';
import { haptics } from '@/services/haptics';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

export default function DiscursiveScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const activeExam = useStudyStore((s) => s.activeExam);
  const addDiscursiveSubmission = useStudyStore(
    (s) => s.addDiscursiveSubmission
  );

  const examLabel = useMemo(() => getExamShortLabel(activeExam), [activeExam]);

  const orderedPrompts = useMemo(() => {
    const matched = MOCK_DISCURSIVE_PROMPTS.filter((p) =>
      discursiveMatchesExam(p, activeExam)
    );
    return matched.length > 0 ? matched : MOCK_DISCURSIVE_PROMPTS;
  }, [activeExam]);

  const [selectedPromptId, setSelectedPromptId] = useState(
    orderedPrompts[0].id
  );
  const prompt = useMemo(
    () =>
      orderedPrompts.find((p) => p.id === selectedPromptId) ||
      orderedPrompts[0],
    [orderedPrompts, selectedPromptId]
  );

  const [essayText, setEssayText] = useState(prompt.suggestedDraft || '');
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<DiscursiveEvaluation | null>(
    null
  );
  const [evalSource, setEvalSource] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [requiresUpgrade, setRequiresUpgrade] = useState(false);

  const [lastSyncedExamId, setLastSyncedExamId] = useState(activeExam.id);
  const firstPromptId = orderedPrompts[0]?.id;
  const firstPromptDraft = orderedPrompts[0]?.suggestedDraft || '';
  if (activeExam.id !== lastSyncedExamId && firstPromptId) {
    setLastSyncedExamId(activeExam.id);
    setSelectedPromptId(firstPromptId);
    setEssayText(firstPromptDraft);
    setEvaluation(null);
    setEvalSource(null);
    setError(null);
    setRequiresUpgrade(false);
  }

  const estimatedLines = useMemo(() => {
    const chars = essayText.trim().length;
    if (chars === 0) return 0;
    return Math.max(1, Math.ceil(chars / 58));
  }, [essayText]);

  const handleSelectPrompt = (id: string) => {
    haptics.tapLight();
    setSelectedPromptId(id);
    const next = orderedPrompts.find((p) => p.id === id);
    setEssayText(next?.suggestedDraft || '');
    setEvaluation(null);
    setEvalSource(null);
    setError(null);
  };

  const handleEvaluate = async () => {
    if (evaluating) return;
    setError(null);
    setRequiresUpgrade(false);
    if (essayText.trim().length < 40) {
      setError('Escreva pelo menos 40 caracteres para a banca avaliar.');
      return;
    }

    setEvaluating(true);
    try {
      const res = await aiApi.evaluateDiscursive({
        essayText: essayText.trim(),
        promptTitle: prompt.title,
        banca: prompt.banca,
        motivatingText: prompt.motivatingText,
        mandatoryTopics: prompt.mandatoryTopics,
        minLines: prompt.minLines,
        maxLines: prompt.maxLines,
        totalLinesUsed: estimatedLines,
        officialAnswerModel: prompt.officialAnswerModel,
      });

      setEvaluation(res.evaluation);
      setEvalSource(res.source || null);
      addDiscursiveSubmission({
        id: `disc-${Date.now()}`,
        promptId: prompt.id,
        text: essayText.trim(),
        submittedAt: new Date().toISOString(),
        timeSpentSeconds: 0,
        evaluation: res.evaluation,
      });
      haptics.notifySuccess();
    } catch (err: any) {
      haptics.notifyError();
      if (err?.requiresUpgrade) {
        setRequiresUpgrade(true);
        setError('A correção de discursivas com IA exige plano ativo.');
      } else {
        setError(err?.message || 'Erro ao avaliar redação.');
      }
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader
          title="Redação & Peças"
          subtitle={`Correção ${activeExam.banca} • ${examLabel}`}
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
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.promptTabs}
            >
              {orderedPrompts.map((p) => {
                const active = p.id === prompt.id;
                return (
                  <Pressable
                    key={p.id}
                    onPress={() => handleSelectPrompt(p.id)}
                    style={[
                      styles.promptChip,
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
                        styles.promptChipText,
                        { color: active ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {p.banca} • {p.area}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Card elevated style={styles.promptCard}>
              <Badge
                label={`${prompt.banca} • ${prompt.institution}`}
                tone="brand"
              />
              <Text style={[styles.promptTitle, { color: colors.textPrimary }]}>
                {prompt.title}
              </Text>
              <Text
                style={[styles.promptText, { color: colors.textSecondary }]}
              >
                {prompt.motivatingText}
              </Text>
              <View
                style={[
                  styles.topicsBox,
                  { backgroundColor: colors.bgElevated },
                ]}
              >
                <Text
                  style={[styles.topicsHead, { color: colors.accentPrimary }]}
                >
                  Quesitos Obrigatórios:
                </Text>
                {prompt.mandatoryTopics.map((t, idx) => (
                  <Text
                    key={t.id}
                    style={[styles.topicLine, { color: colors.textSecondary }]}
                  >
                    {idx + 1}. {t.description} ({t.maxPoints} pts)
                  </Text>
                ))}
              </View>
            </Card>

            <View style={styles.editorHeader}>
              <Text style={[styles.editorTitle, { color: colors.textPrimary }]}>
                Sua Redação / Peça Prática
              </Text>
              <Text style={[styles.lineCount, { color: colors.textMuted }]}>
                ~{estimatedLines} / {prompt.maxLines} linhas
              </Text>
            </View>

            <TextInput
              style={[
                styles.editor,
                {
                  backgroundColor: colors.bgInput,
                  borderColor: colors.borderStrong,
                  color: colors.textPrimary,
                },
              ]}
              multiline
              textAlignVertical="top"
              placeholder="Redija sua resposta fundamentada em artigos e jurisprudência..."
              placeholderTextColor={colors.textMuted}
              value={essayText}
              onChangeText={setEssayText}
            />

            {error ? (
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
                  {error}
                </Text>
                {requiresUpgrade ? (
                  <Button
                    title="Desbloquear com Plano Argus"
                    compact
                    onPress={() => router.push('/upgrade')}
                  />
                ) : null}
              </Card>
            ) : null}

            <Button
              title="Corrigir com Banca IA"
              onPress={handleEvaluate}
              loading={evaluating}
              icon={<Sparkles size={17} color="#FFFFFF" />}
            />

            {evaluation ? (
              <Card active hero style={styles.reportCard}>
                <View style={styles.scoreRow}>
                  <View>
                    <Text
                      style={[styles.scoreLabel, { color: colors.textMuted }]}
                    >
                      Nota Oficial Estimada
                    </Text>
                    <Text
                      style={[styles.scoreValue, { color: colors.textPrimary }]}
                    >
                      {evaluation.finalScore}/100
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 6 }}>
                    <Badge
                      label={evaluation.passed ? 'APROVADO' : 'EM EVOLUÇÃO'}
                      tone={evaluation.passed ? 'green' : 'amber'}
                      hasDot
                    />
                    {evalSource ? (
                      <Badge
                        label={
                          evalSource === 'argus_local_engine'
                            ? 'Motor Argus Offline'
                            : 'Banca IA Nuvem'
                        }
                        tone={
                          evalSource === 'argus_local_engine' ? 'cyan' : 'blue'
                        }
                      />
                    ) : null}
                  </View>
                </View>

                <Text
                  style={[styles.feedbackText, { color: colors.textSecondary }]}
                >
                  {evaluation.overallFeedback}
                </Text>

                {evaluation.criteriaGrades?.map((c) => (
                  <View key={c.name} style={styles.critBox}>
                    <View style={styles.critHead}>
                      <Text
                        style={[styles.critName, { color: colors.textPrimary }]}
                      >
                        {c.name}
                      </Text>
                      <Text
                        style={[
                          styles.critScore,
                          { color: colors.accentPrimary },
                        ]}
                      >
                        {c.score}/{c.maxScore}
                      </Text>
                    </View>
                    <ProgressBar
                      value={(c.score / Math.max(1, c.maxScore)) * 100}
                      color={colors.accentPrimary}
                      height={6}
                    />
                    <Text
                      style={[styles.critFeed, { color: colors.textMuted }]}
                    >
                      {c.feedback}
                    </Text>
                  </View>
                ))}
              </Card>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>

        <Modal
          visible={evaluating}
          transparent
          animationType="fade"
          onRequestClose={() => {}}
        >
          <View style={styles.loadingOverlay}>
            <Card elevated hero style={styles.loadingCard}>
              <ActivityIndicator size="large" color={colors.accentPrimary} />
              <Feather size={22} color={colors.accentGreen} />
              <Text
                style={[styles.loadingTitle, { color: colors.textPrimary }]}
              >
                Banca {prompt.banca} corrigindo sua peça...
              </Text>
              <Text
                style={[styles.loadingSub, { color: colors.textSecondary }]}
              >
                Analisando quesitos jurídicos, coesão e desvios gramaticais (8–20s).
              </Text>
            </Card>
          </View>
        </Modal>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: { padding: 16, gap: 14, paddingBottom: 40 },
  promptTabs: { gap: 8 },
  promptChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  promptChipText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  promptCard: { gap: 10 },
  promptTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  promptText: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  topicsBox: {
    padding: 12,
    borderRadius: radius.md,
    gap: 4,
  },
  topicsHead: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  topicLine: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  editorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  editorTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  lineCount: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
  },
  editor: {
    minHeight: 210,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: 14,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 22,
  },
  reportCard: { gap: 12 },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreLabel: { fontFamily: fonts.medium, fontSize: fontSize.xs },
  scoreValue: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xxxl,
    fontWeight: '800',
  },
  feedbackText: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  critBox: { gap: 4 },
  critHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  critName: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  critScore: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  critFeed: { fontFamily: fonts.regular, fontSize: fontSize.xs },
  loadingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  loadingCard: {
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  loadingTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.lg,
    fontWeight: '800',
    textAlign: 'center',
  },
  loadingSub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
});
