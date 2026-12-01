import React, { useMemo, useState } from 'react';
import {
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
import {
  AlertTriangle,
  BookOpen,
  Headphones,
  Layers,
  Lock,
  Pause,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react-native';
import { stripMarkdown } from '@/components/FormattedText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField } from '@/components/ui/InputField';
import { useNeuralAudioPlayer } from '@/hooks/useNeuralAudioPlayer';
import { INITIAL_MICRO_SUMMARIES } from '@/lib/data/summaries';
import type { ExamNotice, SmartSubjectSummary } from '@/lib/types';
import { aiApi } from '@/services/api';
import { canUseNeuralAudio } from '@/services/elevenLabsAudio';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

function summaryMatchesExam(
  item: SmartSubjectSummary,
  exam: ExamNotice
): boolean {
  const haystack = `${item.subjectName} ${item.topicName} ${item.banca} ${(item.tags || []).join(' ')}`.toLowerCase();
  if (exam.banca && haystack.includes(exam.banca.toLowerCase())) return true;
  const subTerms = exam.subjects
    .map((s) => s.name.toLowerCase())
    .flatMap((n) => n.split(/[^a-z0-9áéíóúãõç]+/))
    .filter((w) => w.length >= 4 && w !== 'direito');
  return subTerms.some((t) => haystack.includes(t));
}

export function SummariesView() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.studentProfile);
  const subscriptionTier = useAuthStore((s) => s.subscriptionTier);
  const hasActivePlan = useAuthStore((s) => s.hasActivePlan);

  const activeExam = useStudyStore((s) => s.activeExam);
  const customSummaries = useStudyStore((s) => s.customSummaries);
  const addCustomSummary = useStudyStore((s) => s.addCustomSummary);
  const addFlashcard = useStudyStore((s) => s.addFlashcard);
  const recordArticleRead = useStudyStore((s) => s.recordArticleRead);

  const {
    loadingId: audioLoadingId,
    notice: audioNotice,
    isPlayingId,
    toggleAudio,
  } = useNeuralAudioPlayer();

  const [scope, setScope] = useState<'edital' | 'all'>('edital');
  const [query, setQuery] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiSubject, setAiSubject] = useState('');
  const [aiTopic, setAiTopic] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const neuralAudioUnlocked = canUseNeuralAudio(
    subscriptionTier,
    hasActivePlan,
    Boolean(user?.isAdmin || user?.role === 'admin')
  );

  const quickTopicSuggestions = useMemo(() => {
    const list: { subject: string; topic: string }[] = [];
    for (const sub of activeExam.subjects) {
      for (const top of sub.topics) {
        if (list.length < 4) {
          list.push({ subject: sub.name, topic: top.name });
        }
      }
    }
    return list;
  }, [activeExam]);

  const allSummaries = useMemo(
    () => [...customSummaries, ...INITIAL_MICRO_SUMMARIES],
    [customSummaries]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const byScope =
      scope === 'edital'
        ? allSummaries.filter((s) => summaryMatchesExam(s, activeExam))
        : allSummaries;
    const base = byScope.length > 0 ? byScope : allSummaries;
    if (!q) return base;
    return base.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.subjectName.toLowerCase().includes(q) ||
        s.topicName.toLowerCase().includes(q) ||
        s.banca.toLowerCase().includes(q)
    );
  }, [allSummaries, query, scope, activeExam]);

  const handleNeuralAudio = async (item: SmartSubjectSummary) => {
    haptics.tapLight();
    const spokenText = [
      `${item.title}.`,
      item.coreConcept || '',
      item.keyPoints.length > 0
        ? `Pontos-chave: ${item.keyPoints.join('. ')}.`
        : '',
      item.bancaTrapAlert
        ? `Atenção à pegadinha da banca ${item.banca}: ${item.bancaTrapAlert}.`
        : '',
      item.mnemonic ? `Mnemônico: ${item.mnemonic}.` : '',
    ]
      .filter(Boolean)
      .join(' ');

    await toggleAudio({
      id: item.id,
      text: spokenText,
      unlocked: neuralAudioUnlocked,
      onStart: () => recordArticleRead(),
    });
  };

  const handleConvertToFlashcard = (item: SmartSubjectSummary) => {
    if (savedIds.includes(item.id)) return;
    haptics.notifySuccess();
    recordArticleRead();
    addFlashcard({
      subjectName: item.subjectName,
      topicName: item.topicName,
      front: `[Resumo 80/20 • ${item.banca}] ${item.title}`,
      back: `${item.coreConcept || ''}\n• ${item.keyPoints[0] || ''}\n⚠️ Pegadinha: ${item.bancaTrapAlert}`,
      nextReviewDate: new Date().toISOString().split('T')[0],
      tags: item.tags,
    });
    setSavedIds((prev) => [...prev, item.id]);
  };

  const handleGenerateCustomSummary = async () => {
    if (aiLoading) return;
    if (!aiTopic.trim()) {
      setAiError('Informe o tópico jurídico ou matéria que deseja sintetizar.');
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const prompt = `Sintetize um micro-resumo estratégico 80/20 sobre "${aiTopic.trim()}" (${aiSubject.trim() || 'Concursos'}) focado na banca ${activeExam.banca}. Responda de forma objetiva com conceito central, 3 pontos-chave, a principal pegadinha da banca e um mnemônico curto.`;
      const res = await aiApi.askCopilot({
        query: prompt,
        studentProfile: profile,
        examContext: {
          title: activeExam.title,
          banca: activeExam.banca,
          role: activeExam.role,
        },
        history: [],
      });

      const cleanText = stripMarkdown(res.text || '');
      const lines = cleanText
        .split('\n')
        .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
        .filter((l) => l.length > 12);

      const trapLine = lines.find((l) =>
        /pegadinha|atenção na prova|armadilha|⚠️/i.test(l)
      );
      const mnemonicLine = lines.find((l) =>
        /mnemônico|macete|como não esquecer/i.test(l)
      );
      const contentLines = lines.filter(
        (l) => l !== trapLine && l !== mnemonicLine
      );

      const created: SmartSubjectSummary = {
        id: `sum-ai-${Date.now()}`,
        subjectName: aiSubject.trim() || 'Síntese Tática',
        topicName: aiTopic.trim(),
        banca: activeExam.banca,
        title: `Resumo 80/20: ${aiTopic.trim()}`,
        incidence: 'Alta (80/20)',
        coreConcept: contentLines[0] || cleanText.slice(0, 180),
        keyPoints:
          contentLines.slice(1, 5).length > 0
            ? contentLines.slice(1, 5)
            : [cleanText.slice(0, 240)],
        bancaTrapAlert:
          trapLine?.replace(/^⚠️\s*/, '') ||
          `Atenção redobrada às exceções literais cobradas pela banca ${activeExam.banca}.`,
        mnemonic: mnemonicLine
          ? mnemonicLine.replace(/^(?:como não esquecer\s*\(macete\)|mnemônico|macete)\s*:\s*/i, '')
          : undefined,
        isCustomAiGenerated: true,
        tags: [activeExam.banca],
      };

      addCustomSummary(created);
      haptics.notifySuccess();
      setAiModalOpen(false);
      setAiSubject('');
      setAiTopic('');
    } catch (err: any) {
      setAiError(
        err?.message || 'Não foi possível sintetizar o resumo agora.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <View style={styles.listGap}>
      <View style={styles.scopeRow}>
        {(
          [
            { id: 'edital', label: `Meu Edital (${activeExam.banca})` },
            { id: 'all', label: `Todos (${allSummaries.length})` },
          ] as const
        ).map((tab) => {
          const active = scope === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setScope(tab.id)}
              style={[
                styles.scopeChip,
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
                  styles.scopeChipText,
                  { color: active ? '#FFFFFF' : colors.textSecondary },
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.topActionsRow}>
        <View
          style={[
            styles.searchWrap,
            {
              backgroundColor: colors.bgInput,
              borderColor: colors.borderStrong,
            },
          ]}
        >
          <Search size={16} color={colors.textMuted} />
          <TextInput
            placeholder="Buscar resumo 80/20, matéria ou banca..."
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={setQuery}
            style={[styles.searchInput, { color: colors.textPrimary }]}
          />
        </View>
        <Pressable
          onPress={() => {
            haptics.tapLight();
            setAiModalOpen(true);
          }}
          style={[styles.aiCreateBtn, { backgroundColor: colors.accentPrimary }]}
        >
          <Plus size={18} color="#FFFFFF" />
        </Pressable>
      </View>

      {filtered.map((item) => {
        const isSaved = savedIds.includes(item.id);

        return (
          <Card key={item.id} elevated style={styles.summaryCard}>
            <View style={styles.rowBetween}>
              <Badge label={item.subjectName} tone="brand" />
              <Badge
                label={item.incidence || 'Alta (80/20)'}
                tone="green"
                hasDot
              />
            </View>

            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {item.title}
            </Text>
            <Text style={[styles.bancaSub, { color: colors.accentPrimary }]}>
              Foco: {item.banca} • {item.topicName}
            </Text>

            {item.coreConcept ? (
              <Text
                style={[styles.coreConcept, { color: colors.textSecondary }]}
              >
                {item.coreConcept}
              </Text>
            ) : null}

            <View style={styles.pointsList}>
              {item.keyPoints.map((pt, idx) => (
                <View key={idx} style={styles.pointRow}>
                  <View
                    style={[
                      styles.bullet,
                      { backgroundColor: colors.accentPrimary },
                    ]}
                  />
                  <Text
                    style={[styles.pointText, { color: colors.textPrimary }]}
                  >
                    {pt}
                  </Text>
                </View>
              ))}
            </View>

            <View
              style={[
                styles.trapBox,
                { backgroundColor: colors.accentRedSoft },
              ]}
            >
              <AlertTriangle size={15} color={colors.accentRed} />
              <Text style={[styles.trapText, { color: colors.accentRed }]}>
                {item.bancaTrapAlert}
              </Text>
            </View>

            {item.mnemonic ? (
              <View
                style={[
                  styles.mnemonicBox,
                  { backgroundColor: colors.accentAmberSoft },
                ]}
              >
                <Sparkles size={14} color={colors.accentAmber} />
                <Text
                  style={[styles.mnemonicText, { color: colors.accentAmber }]}
                >
                  Mnemônico: {item.mnemonic}
                </Text>
              </View>
            ) : null}

            {audioNotice?.id === item.id ? (
              <View
                style={[
                  styles.audioNoticeBox,
                  { backgroundColor: colors.accentPrimarySoft },
                ]}
              >
                <Text
                  style={[
                    styles.audioNoticeText,
                    { color: colors.accentPrimary },
                  ]}
                >
                  {audioNotice.text}
                </Text>
                {audioNotice.requiresUpgrade ? (
                  <Button
                    title="Ver Planos PRO / Elite"
                    compact
                    fullWidth={false}
                    onPress={() => router.push('/upgrade')}
                    style={{ marginTop: 8, alignSelf: 'flex-start' }}
                  />
                ) : null}
              </View>
            ) : null}

            <View style={styles.cardFooter}>
              <Button
                title={
                  audioLoadingId === item.id
                    ? 'Gerando Áudio...'
                    : isPlayingId(item.id)
                      ? 'Pausar Áudio'
                      : neuralAudioUnlocked
                        ? 'Ouvir Áudio IA'
                        : 'Áudio Neural (PRO)'
                }
                variant={isPlayingId(item.id) ? 'primary' : 'secondary'}
                compact
                fullWidth={false}
                loading={audioLoadingId === item.id}
                onPress={() => handleNeuralAudio(item)}
                icon={
                  isPlayingId(item.id) ? (
                    <Pause size={15} color="#FFFFFF" />
                  ) : neuralAudioUnlocked ? (
                    <Headphones size={15} color={colors.accentPrimary} />
                  ) : (
                    <Lock size={14} color={colors.accentAmber} />
                  )
                }
              />
              <Button
                title={isSaved ? 'No Deck SM-2 ✓' : 'Virar Flashcard'}
                variant={isSaved ? 'ghost' : 'secondary'}
                compact
                fullWidth={false}
                disabled={isSaved}
                onPress={() => handleConvertToFlashcard(item)}
                icon={<Layers size={15} color={colors.accentGreen} />}
              />
            </View>
          </Card>
        );
      })}

      <Modal
        visible={aiModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => {
          if (!aiLoading) setAiModalOpen(false);
        }}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.modalScroll}
            keyboardShouldPersistTaps="handled"
          >
            <Card elevated hero style={styles.modalCard}>
              <View style={styles.rowGap}>
                <BookOpen size={20} color={colors.accentPrimary} />
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                  Gerar Resumo 80/20 com IA
                </Text>
              </View>

              {quickTopicSuggestions.length > 0 ? (
                <View style={styles.quickPickWrap}>
                  <Text
                    style={[styles.quickPickLabel, { color: colors.textMuted }]}
                  >
                    Sugestões do seu edital ({activeExam.banca}):
                  </Text>
                  <View style={styles.quickPickRow}>
                    {quickTopicSuggestions.map((s) => (
                      <Pressable
                        key={`${s.subject}-${s.topic}`}
                        onPress={() => {
                          haptics.tapLight();
                          setAiSubject(s.subject);
                          setAiTopic(s.topic);
                          setAiError(null);
                        }}
                        style={[
                          styles.quickPickChip,
                          {
                            backgroundColor: colors.bgElevated,
                            borderColor: colors.borderStrong,
                          },
                        ]}
                      >
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.quickPickText,
                            { color: colors.textPrimary },
                          ]}
                        >
                          {s.topic}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}

              {aiError ? (
                <Text style={{ color: colors.accentRed, fontSize: fontSize.xs }}>
                  {aiError}
                </Text>
              ) : null}

              <InputField
                label="Disciplina"
                placeholder="Ex: Direito Constitucional"
                value={aiSubject}
                onChangeText={setAiSubject}
              />
              <InputField
                label="Tópico de alta incidência"
                placeholder="Ex: Controle Concentrado de Constitucionalidade (ADI/ADC)"
                value={aiTopic}
                onChangeText={(txt) => {
                  setAiTopic(txt);
                  if (aiError) setAiError(null);
                }}
              />

              <View style={styles.modalBtns}>
                <Button
                  title="Cancelar"
                  variant="secondary"
                  fullWidth={false}
                  disabled={aiLoading}
                  onPress={() => setAiModalOpen(false)}
                />
                <Button
                  title="Sintetizar"
                  fullWidth={false}
                  loading={aiLoading}
                  onPress={handleGenerateCustomSummary}
                  icon={<Sparkles size={15} color="#FFFFFF" />}
                />
              </View>
            </Card>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  listGap: { gap: 12 },
  scopeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  scopeChip: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  scopeChipText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  topActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    paddingVertical: 10,
  },
  aiCreateBtn: {
    width: 40,
    height: 40,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCard: { gap: 10 },
  rowBetween: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  bancaSub: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  coreConcept: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  pointsList: { gap: 6 },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
  },
  pointText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  trapBox: {
    flexDirection: 'row',
    gap: 8,
    padding: 10,
    borderRadius: radius.md,
  },
  trapText: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  mnemonicBox: {
    flexDirection: 'row',
    gap: 8,
    padding: 10,
    borderRadius: radius.md,
  },
  mnemonicText: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
    lineHeight: 17,
  },
  audioNoticeBox: {
    padding: 10,
    borderRadius: radius.md,
  },
  audioNoticeText: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  cardFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'center',
    padding: 16,
  },
  modalScroll: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  modalCard: { gap: 12 },
  modalTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.lg,
    fontWeight: '800',
  },
  quickPickWrap: {
    gap: 6,
  },
  quickPickLabel: {
    fontFamily: fonts.semibold,
    fontSize: 11,
  },
  quickPickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  quickPickChip: {
    maxWidth: '100%',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  quickPickText: {
    fontFamily: fonts.semibold,
    fontSize: 11,
  },
  modalBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
});
