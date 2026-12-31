import React, { useEffect, useMemo, useState } from 'react';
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
import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlertCircle,
  Brain,
  Check,
  CheckCircle2,
  Crosshair,
  FileText,
  Headphones,
  Layers,
  Lock,
  Pause,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Target,
  Upload,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { ArgusTopBar } from '@/components/ArgusTopBar';
import { SummariesView } from '@/components/SummariesView';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField } from '@/components/ui/InputField';
import { useNeuralAudioPlayer } from '@/hooks/useNeuralAudioPlayer';
import { INITIAL_EXAMS, INITIAL_VADE_MECUM, TRAP_CHALLENGES } from '@/lib/data/initialData';
import {
  getExamFamily,
  getExamFamilyTag,
  getExamQuestionInstitutionFilter,
  getExamShortLabel,
  trapMatchesExam,
  vadeMecumMatchesExam,
  type ExamFamily,
} from '@/lib/examScope';
import {
  STUDY_CYCLE_METHODS,
  generateDynamicSchedule,
} from '@/lib/studyCycle';
import {
  computeTopicStatus,
  normalizeMasteryKey,
} from '@/lib/topicMastery';
import type { ExamTopic, VadeMecumArticle } from '@/lib/types';
import { editalApi } from '@/services/api';
import { canUseNeuralAudio } from '@/services/elevenLabsAudio';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

type StudySegment = 'edital' | 'plano' | 'resumos' | 'leis';

const STATUS_TONE: Record<
  ExamTopic['status'],
  'red' | 'amber' | 'green' | 'neutral'
> = {
  'Ponto Cego': 'red',
  Instável: 'amber',
  Dominado: 'green',
  'Não Estudado': 'neutral',
};

export default function StudyTab() {
  const router = useRouter();
  const params = useLocalSearchParams<{ segment?: string }>();
  const { colors } = useAppTheme();
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.studentProfile);
  const subscriptionTier = useAuthStore((s) => s.subscriptionTier);
  const hasActivePlan = useAuthStore((s) => s.hasActivePlan);

  const activeExam = useStudyStore((s) => s.activeExam);
  const customExams = useStudyStore((s) => s.customExams);
  const globalCatalogExams = useStudyStore((s) => s.globalCatalogExams || []);
  const catalogSource = useStudyStore((s) => s.catalogSource || 'offline');
  const setActiveExam = useStudyStore((s) => s.setActiveExam);
  const addCustomExam = useStudyStore((s) => s.addCustomExam);
  const syncGlobalCatalog = useStudyStore((s) => s.syncGlobalCatalog);
  const [syncingCatalog, setSyncingCatalog] = useState(false);
  const topicStats = useStudyStore((s) => s.topicStats || {});
  const studyCycleMethod = useStudyStore(
    (s) => s.studyCycleMethod || 'ciclo_meirelles'
  );
  const setStudyCycleMethod = useStudyStore((s) => s.setStudyCycleMethod);
  const completedBlockIds = useStudyStore((s) => s.completedBlockIds);
  const toggleScheduleBlock = useStudyStore((s) => s.toggleScheduleBlock);
  const addFlashcard = useStudyStore((s) => s.addFlashcard);
  const recordArticleRead = useStudyStore((s) => s.recordArticleRead);

  const initialSegment: StudySegment =
    params.segment === 'plano' ||
    params.segment === 'resumos' ||
    params.segment === 'leis' ||
    params.segment === 'edital'
      ? params.segment
      : 'edital';
  const [segment, setSegment] = useState<StudySegment>(initialSegment);
  const [lastAppliedParam, setLastAppliedParam] = useState<string | undefined>(
    params.segment
  );
  if (
    params.segment &&
    params.segment !== lastAppliedParam &&
    (params.segment === 'edital' ||
      params.segment === 'plano' ||
      params.segment === 'resumos' ||
      params.segment === 'leis')
  ) {
    setLastAppliedParam(params.segment);
    setSegment(params.segment);
  }
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(-1); // -1 = semana inteira (7d)
  const [lawSearch, setLawSearch] = useState('');
  const [trapIndex, setTrapIndex] = useState(0);
  const [trapRevealed, setTrapRevealed] = useState(false);
  const {
    loadingId: audioLoadingId,
    notice: audioNotice,
    isPlayingId,
    toggleAudio,
    stopAll: stopLawAudio,
  } = useNeuralAudioPlayer();
  const [savedLawIds, setSavedLawIds] = useState<string[]>([]);

  const [editalModalOpen, setEditalModalOpen] = useState(false);
  const [pickerModalOpen, setPickerModalOpen] = useState(false);
  const [inspectTopic, setInspectTopic] = useState<{
    subjectName: string;
    topic: ExamTopic;
  } | null>(null);

  const [newExamTitle, setNewExamTitle] = useState('');
  const [newExamBanca, setNewExamBanca] = useState(activeExam.banca || 'FGV');
  const [newExamText, setNewExamText] = useState('');
  const [attachedFileMeta, setAttachedFileMeta] = useState<{
    name: string;
    sizeLabel: string;
    pdfBase64?: string;
  } | null>(null);
  const [parsingEdital, setParsingEdital] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const neuralAudioUnlocked = canUseNeuralAudio(
    subscriptionTier,
    hasActivePlan,
    Boolean(user?.isAdmin || user?.role === 'admin')
  );

  const focusSubjectsInput =
    profile.focusSubjects && profile.focusSubjects.length > 0
      ? profile.focusSubjects
      : profile.weakSubject;

  const schedule = useMemo(
    () =>
      generateDynamicSchedule(
        activeExam,
        profile.dailyHoursGoal,
        focusSubjectsInput,
        studyCycleMethod
      ),
    [activeExam, profile.dailyHoursGoal, focusSubjectsInput, studyCycleMethod]
  );

  const visibleSchedule = useMemo(() => {
    if (selectedDayIdx < 0) return schedule;
    return schedule[selectedDayIdx] ? [schedule[selectedDayIdx]] : schedule;
  }, [schedule, selectedDayIdx]);

  useEffect(() => {
    syncGlobalCatalog().catch(() => {});
  }, [syncGlobalCatalog]);

  const handleManualCatalogSync = async () => {
    haptics.tapLight();
    setSyncingCatalog(true);
    try {
      await syncGlobalCatalog();
    } finally {
      setSyncingCatalog(false);
    }
  };

  const allSelectableExams = useMemo(() => {
    const map = new Map<string, typeof activeExam>();
    [...customExams, ...globalCatalogExams, ...INITIAL_EXAMS].forEach((ex) => {
      if (!map.has(ex.id)) {
        map.set(ex.id, ex);
      }
    });
    return Array.from(map.values());
  }, [customExams, globalCatalogExams]);

  const examFamily: ExamFamily = useMemo(() => getExamFamily(activeExam), [activeExam]);
  const [lastTrapExamId, setLastTrapExamId] = useState(activeExam.id);
  if (activeExam.id !== lastTrapExamId) {
    setLastTrapExamId(activeExam.id);
    setTrapIndex(0);
    setTrapRevealed(false);
  }

  const filteredLaws = useMemo(() => {
    const q = lawSearch.trim().toLowerCase();
    const scoped = INITIAL_VADE_MECUM.filter((art) =>
      vadeMecumMatchesExam(art, activeExam)
    );
    if (!q) return scoped;
    return scoped.filter(
      (art) =>
        art.diploma.toLowerCase().includes(q) ||
        art.title.toLowerCase().includes(q) ||
        art.numberStr.toLowerCase().includes(q) ||
        art.text.toLowerCase().includes(q)
    );
  }, [lawSearch, activeExam]);

  const scopedTraps = useMemo(() => {
    const matched = TRAP_CHALLENGES.filter((t) =>
      trapMatchesExam(t, activeExam)
    );
    return matched.length > 0 ? matched : TRAP_CHALLENGES;
  }, [activeExam]);

  const currentTrap = scopedTraps[trapIndex % Math.max(1, scopedTraps.length)];

  const readUriAsBase64 = async (uri: string): Promise<string> => {
    const blob = await fetch(uri).then((r) => r.blob());
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const commaIdx = result.indexOf(',');
        resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
      };
      reader.onerror = () => reject(new Error('Falha ao ler arquivo'));
      reader.readAsDataURL(blob);
    });
  };

  const handleAttachDocument = async () => {
    setParseError(null);
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'text/plain'],
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets || res.assets.length === 0) return;
      const asset = res.assets[0];
      const sizeBytes = asset.size || 0;
      const kb = sizeBytes ? `${Math.max(1, Math.round(sizeBytes / 1024))} KB` : 'Arquivo anexado';

      if (!newExamTitle.trim()) {
        setNewExamTitle(
          asset.name.replace(/\.(pdf|txt)$/i, '').replace(/[_-]+/g, ' ')
        );
      }

      const isPdf =
        asset.name.toLowerCase().endsWith('.pdf') ||
        asset.mimeType === 'application/pdf';

      if (isPdf) {
        if (sizeBytes > 4 * 1024 * 1024) {
          setAttachedFileMeta({ name: asset.name, sizeLabel: kb });
          setParseError(
            'Este PDF excede 4 MB. Cole o trecho do conteúdo programático abaixo para a IA verticalizar com precisão.'
          );
          return;
        }
        try {
          const base64 = await readUriAsBase64(asset.uri);
          setAttachedFileMeta({
            name: asset.name,
            sizeLabel: kb,
            pdfBase64: base64 || undefined,
          });
        } catch {
          setAttachedFileMeta({ name: asset.name, sizeLabel: kb });
        }
        return;
      }

      setAttachedFileMeta({ name: asset.name, sizeLabel: kb });
      if (
        asset.name.toLowerCase().endsWith('.txt') ||
        asset.mimeType === 'text/plain'
      ) {
        try {
          const textContent = await fetch(asset.uri).then((r) => r.text());
          if (textContent) {
            setNewExamText(textContent.slice(0, 12000));
          }
        } catch {}
      }
    } catch {
      setParseError('Não foi possível selecionar o arquivo no dispositivo.');
    }
  };

  const handleParseEdital = async () => {
    if (!newExamTitle.trim()) {
      setParseError('Informe o nome do concurso ou anexe o arquivo do edital.');
      return;
    }
    setParsingEdital(true);
    setParseError(null);
    try {
      const parsed = await editalApi.parseEdital({
        examTitle: newExamTitle.trim(),
        role: 'Cargo Alvo',
        banca: newExamBanca.trim() || 'FGV',
        editalText:
          newExamText.trim() ||
          (attachedFileMeta
            ? `Arquivo de edital anexado: ${attachedFileMeta.name}`
            : ''),
        pdfBase64: attachedFileMeta?.pdfBase64,
        pdfFileName: attachedFileMeta?.name,
      });
      addCustomExam({
        ...parsed,
        pdfFileName: attachedFileMeta?.name || parsed.pdfFileName,
      });
      haptics.notifySuccess();
      setEditalModalOpen(false);
      setNewExamTitle('');
      setNewExamText('');
      setAttachedFileMeta(null);
    } catch (err: any) {
      setParseError(err?.message || 'Erro ao verticalizar edital.');
    } finally {
      setParsingEdital(false);
    }
  };

  const handleNeuralLawAudio = async (art: VadeMecumArticle) => {
    haptics.tapLight();
    const spokenText = [
      `${art.diploma}, ${art.numberStr}, ${art.title}.`,
      art.text,
      art.bancaTrapNote
        ? `Atenção à pegadinha de banca: ${art.bancaTrapNote}.`
        : '',
    ]
      .filter(Boolean)
      .join(' ');

    await toggleAudio({
      id: art.id,
      text: spokenText,
      unlocked: neuralAudioUnlocked,
      onStart: () => recordArticleRead(),
    });
  };

  const handleSaveLawFlashcard = (art: VadeMecumArticle) => {
    if (savedLawIds.includes(art.id)) return;
    haptics.notifySuccess();
    recordArticleRead();
    addFlashcard({
      subjectName: art.diploma,
      topicName: art.title,
      front: `[${art.diploma} • ${art.numberStr}] ${art.title}: o que diz a lei seca e qual a pegadinha?`,
      back: `${art.text}\n⚠️ ${art.bancaTrapNote}`,
      nextReviewDate: new Date().toISOString().split('T')[0],
      tags: [getExamFamilyTag(activeExam), ...(art.tags || [])],
    });
    setSavedLawIds((prev) => [...prev, art.id]);
  };

  const inspectRecord = inspectTopic
    ? topicStats[
        normalizeMasteryKey(inspectTopic.subjectName, inspectTopic.topic.name)
      ]
    : undefined;
  const inspectComputed = computeTopicStatus(inspectRecord);

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ArgusTopBar showExamContext={false} />

        {/* Seletor Segmentado com 4 módulos do Pilar Estudar */}
        <View style={styles.headerControls}>
          <View
            style={[
              styles.segmentWrap,
              {
                backgroundColor: colors.bgElevated,
                borderColor: colors.borderStrong,
              },
            ]}
          >
            {(
              [
                { id: 'edital', label: 'Meu Edital' },
                { id: 'plano', label: 'Plano Diário' },
                { id: 'resumos', label: 'Resumos' },
                { id: 'leis', label: 'Leis & Artigos' },
              ] as const
            ).map((tab) => {
              const active = segment === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => {
                    haptics.tapLight();
                    if (segment === 'leis' && tab.id !== 'leis') {
                      stopLawAudio().catch(() => {});
                    }
                    setSegment(tab.id);
                  }}
                  style={[
                    styles.segmentBtn,
                    active && { backgroundColor: colors.accentPrimary },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      { color: active ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {segment === 'edital' ? (
            <Pressable
              onPress={() => {
                haptics.tapLight();
                setEditalModalOpen(true);
              }}
              style={[
                styles.addBtn,
                { backgroundColor: colors.accentPrimary },
              ]}
            >
              <Plus size={18} color="#FFFFFF" />
            </Pressable>
          ) : null}
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {segment === 'edital' && (
            <View style={styles.listGap}>
              <Card style={{ padding: 12, gap: 10 }}>
                <View style={styles.rowBetween}>
                  <Text
                    style={{
                      fontFamily: fonts.bold,
                      fontSize: 11,
                      color: colors.textSecondary,
                      letterSpacing: 0.4,
                    }}
                  >
                    FOCO BETA • 3 CONCURSOS
                  </Text>
                  <Badge
                    label={`${INITIAL_EXAMS.length} editais`}
                    tone="cyan"
                  />
                </View>

                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {(
                    [
                      { id: 'prf', label: 'PRF' },
                      { id: 'bacen', label: 'BACEN' },
                      { id: 'ebserh', label: 'EBSERH' },
                    ] as const
                  ).map((fam) => {
                    const active = examFamily === fam.id;
                    return (
                      <Pressable
                        key={fam.id}
                        onPress={() => {
                          haptics.tapLight();
                          if (examFamily !== fam.id) {
                            const firstInFam = INITIAL_EXAMS.find(
                              (e) => getExamFamily(e) === fam.id
                            );
                            if (firstInFam) setActiveExam(firstInFam);
                          }
                        }}
                        style={[
                          styles.cycleChip,
                          {
                            flex: 1,
                            alignItems: 'center',
                            backgroundColor: active
                              ? colors.accentPrimary
                              : colors.bgElevated,
                            borderColor: active
                              ? colors.accentPrimary
                              : colors.borderStrong,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.cycleChipText,
                            { color: active ? '#FFFFFF' : colors.textPrimary },
                          ]}
                        >
                          {fam.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {INITIAL_EXAMS.filter((e) => getExamFamily(e) === examFamily)
                  .length > 1 ? (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 6 }}
                  >
                    {INITIAL_EXAMS.filter(
                      (e) => getExamFamily(e) === examFamily
                    ).map((ex) => {
                      const active = activeExam.id === ex.id;
                      const cargoLabel = getExamShortLabel(ex)
                        .replace(/^BACEN\s+/i, '')
                        .replace(/^EBSERH\s+/i, '');
                      return (
                        <Pressable
                          key={ex.id}
                          onPress={() => {
                            haptics.tapLight();
                            setActiveExam(ex);
                          }}
                          style={[
                            styles.cycleChip,
                            {
                              backgroundColor: active
                                ? colors.accentPrimarySoft
                                : colors.bgElevated,
                              borderColor: active
                                ? colors.accentPrimary
                                : colors.borderSubtle,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.cycleChipText,
                              {
                                color: active
                                  ? colors.accentPrimary
                                  : colors.textSecondary,
                              },
                            ]}
                          >
                            {cargoLabel}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                ) : null}
              </Card>

              <Card elevated style={styles.principalCard}>
                <View style={styles.rowBetween}>
                  <Badge label="EDITAL PRINCIPAL ATIVO" tone="brand" hasDot />
                  <Badge
                    label={
                      activeExam.status === 'publicado'
                        ? 'EDITAL PUBLICADO'
                        : activeExam.status === 'confirmado'
                          ? 'CONFIRMADO'
                          : 'EDITAL DE REFERÊNCIA'
                    }
                    tone={
                      activeExam.status === 'publicado' ? 'green' : 'amber'
                    }
                  />
                </View>
                <Text
                  style={[styles.principalTitle, { color: colors.textPrimary }]}
                >
                  {activeExam.title}
                </Text>
                <Text
                  style={[styles.principalMeta, { color: colors.textSecondary }]}
                >
                  Banca {activeExam.banca} • Cargo: {activeExam.role}
                </Text>
                <View style={styles.principalActions}>
                  <Button
                    title="Trocar Principal"
                    variant="secondary"
                    compact
                    fullWidth={false}
                    onPress={() => setPickerModalOpen(true)}
                    icon={<Target size={14} color={colors.accentPrimary} />}
                  />
                  <Button
                    title="Importar / Anexar Edital"
                    compact
                    fullWidth={false}
                    onPress={() => setEditalModalOpen(true)}
                    icon={<Upload size={14} color="#FFFFFF" />}
                  />
                </View>
              </Card>

              <Text style={[styles.hint, { color: colors.textMuted }]}>
                Domínio calculado automaticamente pelo algoritmo Argus conforme seus acertos no Simulador. Toque em qualquer tópico para ver seu diagnóstico.
              </Text>

              {activeExam.subjects.map((subject) => (
                <Card key={subject.id} elevated style={styles.subjectCard}>
                  <View style={styles.subjectHeader}>
                    <Text
                      style={[
                        styles.subjectName,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {subject.name}
                    </Text>
                    <Badge
                      label={`Peso ${subject.weight} • ${subject.relevancePercentage}%`}
                      tone="brand"
                    />
                  </View>

                  <View style={styles.topicsList}>
                    {subject.topics.map((topic) => (
                      <Pressable
                        key={topic.id}
                        onPress={() => {
                          haptics.tapLight();
                          setInspectTopic({
                            subjectName: subject.name,
                            topic,
                          });
                        }}
                        style={[
                          styles.topicItem,
                          {
                            backgroundColor: colors.bgElevated,
                            borderColor: colors.borderSubtle,
                          },
                        ]}
                      >
                        <View style={styles.flex1}>
                          <Text
                            style={[
                              styles.topicName,
                              { color: colors.textPrimary },
                            ]}
                          >
                            {topic.name}
                          </Text>
                          {topic.articlesOrLaws?.length ? (
                            <Text
                              style={[
                                styles.topicLaw,
                                { color: colors.accentPrimary },
                              ]}
                            >
                              {topic.articlesOrLaws.join(' • ')}
                            </Text>
                          ) : null}
                        </View>
                        <Badge
                          label={
                            typeof topic.accuracyRate === 'number' &&
                            topic.status !== 'Não Estudado'
                              ? `${topic.status} (${topic.accuracyRate}%)`
                              : topic.status
                          }
                          tone={STATUS_TONE[topic.status]}
                        />
                      </Pressable>
                    ))}
                  </View>
                </Card>
              ))}
            </View>
          )}

          {segment === 'plano' && (
            <View style={styles.listGap}>
              <Card hero style={{ padding: 14, gap: 10 }}>
                <View style={styles.rowBetween}>
                  <Badge label="TRILHA GUIADA • 4 FASES" tone="cyan" hasDot />
                  <Badge label={activeExam.banca} tone="blue" />
                </View>
                <Text
                  style={[styles.cycleTitle, { color: colors.textPrimary }]}
                >
                  Base → Aprofundamento → Revisão → Reta Final
                </Text>
                <Text
                  style={[styles.cycleDesc, { color: colors.textSecondary }]}
                >
                  Veja metas semanais, contagem regressiva, regras de corte oficiais e o checklist completo de preparação para {activeExam.title}.
                </Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Button
                    title="Abrir Trilha Guiada"
                    compact
                    style={{ flex: 1 }}
                    onPress={() => router.push('/guided-plan')}
                  />
                  <Button
                    title={
                      examFamily === 'prf'
                        ? 'TAF & Etapas PRF'
                        : 'Etapas Pós-Prova'
                    }
                    variant="secondary"
                    compact
                    style={{ flex: 1 }}
                    onPress={() => router.push('/exam-stages')}
                  />
                </View>
              </Card>

              <Card elevated style={styles.cycleCard}>
                <Text
                  style={[styles.cycleTitle, { color: colors.textPrimary }]}
                >
                  Escolha seu Ciclo de Estudos
                </Text>
                <View style={styles.cycleGrid}>
                  {STUDY_CYCLE_METHODS.map((m) => {
                    const active = studyCycleMethod === m.id;
                    return (
                      <Pressable
                        key={m.id}
                        onPress={() => {
                          haptics.tapLight();
                          setStudyCycleMethod(m.id);
                        }}
                        style={[
                          styles.cycleChip,
                          {
                            backgroundColor: active
                              ? colors.accentPrimary
                              : colors.bgElevated,
                            borderColor: active
                              ? colors.accentPrimary
                              : colors.borderStrong,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.cycleChipText,
                            {
                              color: active ? '#FFFFFF' : colors.textPrimary,
                            },
                          ]}
                        >
                          {m.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                <Text
                  style={[styles.cycleDesc, { color: colors.textSecondary }]}
                >
                  {
                    STUDY_CYCLE_METHODS.find((m) => m.id === studyCycleMethod)
                      ?.description
                  }{' '}
                  Calibrado para {profile.dailyHoursGoal}h/dia nos 7 dias da semana.
                </Text>
              </Card>

              {/* Navegação pelos 7 dias da semana (Seg a Dom) */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.daysStrip}
              >
                <Pressable
                  onPress={() => setSelectedDayIdx(-1)}
                  style={[
                    styles.dayFilterChip,
                    {
                      backgroundColor:
                        selectedDayIdx === -1
                          ? colors.accentPrimary
                          : colors.bgSurface,
                      borderColor:
                        selectedDayIdx === -1
                          ? colors.accentPrimary
                          : colors.borderStrong,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayFilterText,
                      {
                        color:
                          selectedDayIdx === -1
                            ? '#FFFFFF'
                            : colors.textSecondary,
                      },
                    ]}
                  >
                    Semana (7 dias)
                  </Text>
                </Pressable>

                {schedule.map((day, dIdx) => {
                  const active = selectedDayIdx === dIdx;
                  return (
                    <Pressable
                      key={day.id}
                      onPress={() => setSelectedDayIdx(dIdx)}
                      style={[
                        styles.dayFilterChip,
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
                          styles.dayFilterText,
                          { color: active ? '#FFFFFF' : colors.textSecondary },
                        ]}
                      >
                        {day.dayOfWeek.replace('Hoje (', '').replace('Amanhã (', '').replace(')', '')}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {visibleSchedule.map((day) => (
                <Card key={day.id} elevated style={styles.dayCard}>
                  <View style={styles.dayHeader}>
                    <Text
                      style={[styles.dayTitle, { color: colors.textPrimary }]}
                    >
                      {day.dayOfWeek}
                    </Text>
                    <Text style={[styles.dayDate, { color: colors.textMuted }]}>
                      {day.dateStr}
                    </Text>
                  </View>

                  <View style={styles.blocksList}>
                    {day.blocks.map((block) => {
                      const done = completedBlockIds.includes(block.id);
                      return (
                        <Pressable
                          key={block.id}
                          onPress={() => {
                            haptics.notifySuccess();
                            toggleScheduleBlock(
                              block.id,
                              block.durationMinutes
                            );
                          }}
                          style={[
                            styles.blockRow,
                            {
                              backgroundColor: done
                                ? colors.accentGreenSoft
                                : colors.bgElevated,
                              borderColor: done
                                ? colors.accentGreen
                                : colors.borderSubtle,
                            },
                          ]}
                        >
                          <CheckCircle2
                            size={20}
                            color={
                              done ? colors.accentGreen : colors.textMuted
                            }
                          />
                          <View style={styles.flex1}>
                            <Text
                              style={[
                                styles.blockSubject,
                                { color: colors.textPrimary },
                                done && styles.strike,
                              ]}
                            >
                              {block.subjectName}
                            </Text>
                            <Text
                              style={[
                                styles.blockTopic,
                                { color: colors.textSecondary },
                              ]}
                            >
                              {block.topicName}
                            </Text>
                            <Text
                              style={[
                                styles.blockMeta,
                                { color: colors.accentPrimary },
                              ]}
                            >
                              {block.durationMinutes} min • Meta{' '}
                              {block.questionsTarget} questões • {block.method}
                            </Text>
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                </Card>
              ))}
            </View>
          )}

          {segment === 'resumos' && <SummariesView />}

          {segment === 'leis' && (
            <View style={styles.listGap}>
              <Card active style={styles.trapCard}>
                <View style={styles.trapTop}>
                  <Badge
                    label={`Caça-Pegadinha • ${currentTrap.banca}`}
                    tone="amber"
                    hasDot
                  />
                  <Text style={[styles.trapFreq, { color: colors.textMuted }]}>
                    {currentTrap.frequency}
                  </Text>
                </View>
                <Text style={[styles.trapTitle, { color: colors.textPrimary }]}>
                  {currentTrap.diploma} — {currentTrap.numberStr}
                </Text>
                <Text
                  style={[styles.trapBody, { color: colors.textSecondary }]}
                >
                  {currentTrap.adulteratedText}
                </Text>

                {trapRevealed ? (
                  <View
                    style={[
                      styles.trapReveal,
                      { backgroundColor: colors.accentRedSoft },
                    ]}
                  >
                    <Text
                      style={[
                        styles.trapRevealTitle,
                        { color: colors.accentRed },
                      ]}
                    >
                      {`Armadilha: "${currentTrap.trapWord}" → Correto: "${currentTrap.originalWord}"`}
                    </Text>
                    <Text
                      style={[
                        styles.trapRevealText,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {currentTrap.explanation}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.trapActions}>
                  <Button
                    title={
                      trapRevealed ? 'Próxima Pegadinha' : 'Revelar Armadilha'
                    }
                    compact
                    fullWidth={false}
                    variant={trapRevealed ? 'secondary' : 'primary'}
                    onPress={() => {
                      if (trapRevealed) {
                        setTrapRevealed(false);
                        setTrapIndex((i) => i + 1);
                      } else {
                        haptics.tapMedium();
                        recordArticleRead();
                        setTrapRevealed(true);
                      }
                    }}
                  />
                </View>
              </Card>

              <View
                style={[
                  styles.searchWrap,
                  {
                    backgroundColor: colors.bgInput,
                    borderColor: colors.borderStrong,
                  },
                ]}
              >
                <Search size={17} color={colors.textMuted} />
                <TextInput
                  placeholder="Buscar artigo, diploma ou tema..."
                  placeholderTextColor={colors.textMuted}
                  value={lawSearch}
                  onChangeText={setLawSearch}
                  style={[styles.searchInput, { color: colors.textPrimary }]}
                />
              </View>

              {filteredLaws.map((art) => {
                const isSaved = savedLawIds.includes(art.id);
                return (
                  <Card key={art.id} elevated style={styles.lawCard}>
                    <View style={styles.lawHeader}>
                      <Badge label={art.diploma} tone="blue" />
                      <Badge label={`Incidência ${art.incidence}`} tone="red" />
                    </View>
                    <Text
                      style={[styles.lawTitle, { color: colors.textPrimary }]}
                    >
                      {art.numberStr} — {art.title}
                    </Text>
                    <Text
                      style={[styles.lawText, { color: colors.textSecondary }]}
                    >
                      {art.text}
                    </Text>
                    <View
                      style={[
                        styles.trapNoteBox,
                        { backgroundColor: colors.accentAmberSoft },
                      ]}
                    >
                      <AlertCircle size={15} color={colors.accentAmber} />
                      <Text
                        style={[
                          styles.trapNoteText,
                          { color: colors.accentAmber },
                        ]}
                      >
                        {art.bancaTrapNote}
                      </Text>
                    </View>

                    {audioNotice?.id === art.id ? (
                      <View style={{ gap: 6 }}>
                        <Text
                          style={[
                            styles.audioHintText,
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
                            style={{ alignSelf: 'flex-start' }}
                          />
                        ) : null}
                      </View>
                    ) : null}

                    <View style={styles.lawFooter}>
                      <Button
                        title={
                          audioLoadingId === art.id
                            ? 'Gerando Áudio...'
                            : isPlayingId(art.id)
                              ? 'Pausar Áudio'
                              : neuralAudioUnlocked
                                ? 'Ouvir Áudio IA'
                                : 'Áudio Neural (PRO)'
                        }
                        variant={isPlayingId(art.id) ? 'primary' : 'secondary'}
                        compact
                        fullWidth={false}
                        loading={audioLoadingId === art.id}
                        onPress={() => handleNeuralLawAudio(art)}
                        icon={
                          isPlayingId(art.id) ? (
                            <Pause size={14} color="#FFFFFF" />
                          ) : neuralAudioUnlocked ? (
                            <Headphones size={14} color={colors.accentPrimary} />
                          ) : (
                            <Lock size={13} color={colors.accentAmber} />
                          )
                        }
                      />
                      <Button
                        title={isSaved ? 'No Deck SM-2 ✓' : 'Virar Flashcard'}
                        variant={isSaved ? 'ghost' : 'secondary'}
                        compact
                        fullWidth={false}
                        disabled={isSaved}
                        onPress={() => handleSaveLawFlashcard(art)}
                        icon={<Layers size={14} color={colors.accentGreen} />}
                      />
                    </View>
                  </Card>
                );
              })}
            </View>
          )}
        </ScrollView>

        {/* Modal Diagnóstico Algorítmico do Tópico */}
        <Modal
          visible={Boolean(inspectTopic)}
          animationType="fade"
          transparent
          onRequestClose={() => setInspectTopic(null)}
        >
          <View style={styles.modalBackdrop}>
            <Card elevated hero style={styles.modalCard}>
              <View style={styles.modalHead}>
                <Brain size={20} color={colors.accentPrimary} />
                <Text
                  style={[styles.modalTitle, { color: colors.textPrimary }]}
                >
                  Diagnóstico Algorítmico
                </Text>
              </View>
              <Text style={[styles.topicModalName, { color: colors.textPrimary }]}>
                {inspectTopic?.subjectName} • {inspectTopic?.topic.name}
              </Text>
              <Badge
                label={`${inspectComputed.status} (${inspectComputed.accuracyRate}% precisão)`}
                tone={STATUS_TONE[inspectComputed.status]}
                hasDot
              />
              <Text
                style={[styles.topicModalReason, { color: colors.textSecondary }]}
              >
                {inspectComputed.reason}
              </Text>
              <Text style={[styles.hint, { color: colors.textMuted }]}>
                Regra Argus: 0 questões = Não Estudado • &lt;55% = Ponto Cego • 55–79% = Instável • ≥3 questões com ≥80% = Dominado.
              </Text>

              <View style={styles.modalBtns}>
                <Button
                  title="Fechar"
                  variant="secondary"
                  fullWidth={false}
                  compact
                  onPress={() => setInspectTopic(null)}
                />
                <Button
                  title="Treinar Tópico"
                  fullWidth={false}
                  compact
                  onPress={() => {
                    const subj = inspectTopic?.subjectName;
                    const inst = getExamQuestionInstitutionFilter(activeExam);
                    setInspectTopic(null);
                    router.push({
                      pathname: '/simulator',
                      params: {
                        banca: activeExam.banca,
                        subject: subj,
                        ...(inst ? { institution: inst } : {}),
                      },
                    });
                  }}
                  icon={<Crosshair size={14} color="#FFFFFF" />}
                />
              </View>
            </Card>
          </View>
        </Modal>

        {/* Modal Trocar Edital Principal */}
        <Modal
          visible={pickerModalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setPickerModalOpen(false)}
        >
          <View style={styles.modalBackdrop}>
            <Card elevated hero style={styles.modalCard}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                  Definir Edital Principal
                </Text>
                <Badge
                  label={catalogSource === 'live' ? 'AO VIVO' : 'OFFLINE'}
                  tone={catalogSource === 'live' ? 'green' : 'neutral'}
                  hasDot
                />
              </View>
              <Button
                title={syncingCatalog ? 'Sincronizando...' : 'Atualizar Catálogo'}
                variant="secondary"
                compact
                loading={syncingCatalog}
                onPress={handleManualCatalogSync}
                icon={<RefreshCw size={14} color={colors.accentPrimary} />}
              />
              <ScrollView style={{ maxHeight: 340 }} contentContainerStyle={{ gap: 8 }}>
                {allSelectableExams.map((ex) => {
                  const current = ex.id === activeExam.id;
                  return (
                    <Pressable
                      key={ex.id}
                      onPress={() => {
                        haptics.notifySuccess();
                        setActiveExam(ex);
                        setPickerModalOpen(false);
                      }}
                      style={[
                        styles.pickerRow,
                        {
                          backgroundColor: current
                            ? colors.accentPrimarySoft
                            : colors.bgElevated,
                          borderColor: current
                            ? colors.accentPrimary
                            : colors.borderSubtle,
                        },
                      ]}
                    >
                      <View style={styles.flex1}>
                        <Text
                          style={[
                            styles.pickerTitle,
                            { color: colors.textPrimary },
                          ]}
                        >
                          {ex.title}
                        </Text>
                        <Text
                          style={[styles.pickerSub, { color: colors.textMuted }]}
                        >
                          Banca {ex.banca} • {ex.subjects.length} disciplinas
                        </Text>
                      </View>
                      {current ? (
                        <Check size={18} color={colors.accentPrimary} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
              <Button
                title="Fechar"
                variant="secondary"
                compact
                onPress={() => setPickerModalOpen(false)}
              />
            </Card>
          </View>
        </Modal>

        {/* Modal Analisar Novo Edital com Upload PDF/TXT */}
        <Modal
          visible={editalModalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => {
            if (!parsingEdital) setEditalModalOpen(false);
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
                <View style={styles.modalHead}>
                  <FileText size={20} color={colors.accentPrimary} />
                  <Text
                    style={[styles.modalTitle, { color: colors.textPrimary }]}
                  >
                    Analisar Novo Edital com IA
                  </Text>
                </View>

                {parseError ? (
                  <Text style={{ color: colors.accentRed, fontSize: fontSize.xs }}>
                    {parseError}
                  </Text>
                ) : null}

                <Button
                  title={
                    attachedFileMeta
                      ? `${attachedFileMeta.name} (${attachedFileMeta.sizeLabel})`
                      : 'Anexar PDF ou TXT do Edital'
                  }
                  variant="secondary"
                  compact
                  onPress={handleAttachDocument}
                  icon={<Upload size={15} color={colors.accentPrimary} />}
                />

                <InputField
                  label="Título do concurso"
                  placeholder="Ex: TJ-RJ Analista Judiciário"
                  value={newExamTitle}
                  onChangeText={setNewExamTitle}
                />
                <InputField
                  label="Banca organizadora"
                  placeholder="FGV, Cebraspe, FCC, Vunesp..."
                  value={newExamBanca}
                  onChangeText={setNewExamBanca}
                />
                <InputField
                  label="Conteúdo programático (ou PDF/TXT anexado)"
                  placeholder="Cole aqui as matérias do edital ou anexe um PDF (até 4 MB)..."
                  multiline
                  numberOfLines={4}
                  style={{ minHeight: 86, textAlignVertical: 'top' }}
                  value={newExamText}
                  onChangeText={setNewExamText}
                />

                <View style={styles.modalBtns}>
                  <Button
                    title="Cancelar"
                    variant="secondary"
                    fullWidth={false}
                    disabled={parsingEdital}
                    onPress={() => setEditalModalOpen(false)}
                  />
                  <Button
                    title="Verticalizar & Definir"
                    fullWidth={false}
                    loading={parsingEdital}
                    onPress={handleParseEdital}
                    icon={<Sparkles size={15} color="#FFFFFF" />}
                  />
                </View>
              </Card>
            </ScrollView>
          </KeyboardAvoidingView>
        </Modal>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  headerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  segmentWrap: {
    flex: 1,
    flexDirection: 'row',
    padding: 4,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 9,
  },
  segmentText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    fontWeight: '700',
  },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { padding: 16, paddingTop: 8, paddingBottom: 24 },
  listGap: { gap: 12 },
  principalCard: { gap: 8 },
  rowBetween: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  principalTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  principalMeta: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
  },
  principalActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  hint: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  subjectCard: { gap: 12 },
  subjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  subjectName: {
    flex: 1,
    fontFamily: fonts.extrabold,
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  topicsList: { gap: 8 },
  topicItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  flex1: { flex: 1, gap: 2 },
  topicName: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  topicLaw: {
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  cycleCard: { gap: 10 },
  cycleTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  cycleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  cycleChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  cycleChipText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  cycleDesc: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  daysStrip: {
    gap: 7,
    paddingVertical: 2,
  },
  dayFilterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  dayFilterText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    fontWeight: '700',
  },
  dayCard: { gap: 10 },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  dayDate: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
  },
  blocksList: { gap: 8 },
  blockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  blockSubject: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  strike: {
    textDecorationLine: 'line-through',
    opacity: 0.65,
  },
  blockTopic: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
  },
  blockMeta: {
    fontFamily: fonts.bold,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  trapCard: { gap: 10 },
  trapTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  trapFreq: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  trapTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.base,
    fontWeight: '800',
  },
  trapBody: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  trapReveal: {
    padding: 10,
    borderRadius: radius.md,
    gap: 4,
  },
  trapRevealTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  trapRevealText: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  trapActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  searchWrap: {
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
    paddingVertical: 11,
  },
  lawCard: { gap: 8 },
  lawHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  lawTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  lawText: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  trapNoteBox: {
    flexDirection: 'row',
    gap: 8,
    padding: 10,
    borderRadius: radius.md,
  },
  trapNoteText: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  audioHintText: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  lawFooter: {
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
  modalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.lg,
    fontWeight: '800',
  },
  topicModalName: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  topicModalReason: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  pickerTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  pickerSub: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
  },
  modalBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
});
