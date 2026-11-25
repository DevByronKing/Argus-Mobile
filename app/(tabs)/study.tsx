import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Layers,
  Plus,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { ArgusTopBar } from '@/components/ArgusTopBar';
import { SummariesView } from '@/components/SummariesView';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField } from '@/components/ui/InputField';
import {
  INITIAL_VADE_MECUM,
  TRAP_CHALLENGES,
} from '@/lib/data/initialData';
import { generateDynamicSchedule } from '@/lib/studyCycle';
import type { ExamTopic, VadeMecumArticle } from '@/lib/types';
import { editalApi } from '@/services/api';
import { haptics } from '@/services/haptics';
import { speechService } from '@/services/speech';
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
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.studentProfile);
  const activeExam = useStudyStore((s) => s.activeExam);
  const cycleTopicStatus = useStudyStore((s) => s.cycleTopicStatus);
  const addCustomExam = useStudyStore((s) => s.addCustomExam);
  const completedBlockIds = useStudyStore((s) => s.completedBlockIds);
  const toggleScheduleBlock = useStudyStore((s) => s.toggleScheduleBlock);
  const addFlashcard = useStudyStore((s) => s.addFlashcard);
  const recordArticleRead = useStudyStore((s) => s.recordArticleRead);

  const [segment, setSegment] = useState<StudySegment>('edital');
  const [lawSearch, setLawSearch] = useState('');
  const [trapIndex, setTrapIndex] = useState(0);
  const [trapRevealed, setTrapRevealed] = useState(false);
  const [speakingLawId, setSpeakingLawId] = useState<string | null>(null);
  const [savedLawIds, setSavedLawIds] = useState<string[]>([]);

  const [editalModalOpen, setEditalModalOpen] = useState(false);
  const [newExamTitle, setNewExamTitle] = useState('');
  const [newExamBanca, setNewExamBanca] = useState('FGV');
  const [newExamText, setNewExamText] = useState('');
  const [parsingEdital, setParsingEdital] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const schedule = useMemo(
    () =>
      generateDynamicSchedule(
        activeExam,
        profile.dailyHoursGoal,
        profile.weakSubject
      ),
    [activeExam, profile.dailyHoursGoal, profile.weakSubject]
  );

  const filteredLaws = useMemo(() => {
    const q = lawSearch.trim().toLowerCase();
    if (!q) return INITIAL_VADE_MECUM;
    return INITIAL_VADE_MECUM.filter(
      (art) =>
        art.diploma.toLowerCase().includes(q) ||
        art.title.toLowerCase().includes(q) ||
        art.numberStr.toLowerCase().includes(q) ||
        art.text.toLowerCase().includes(q)
    );
  }, [lawSearch]);

  const currentTrap = TRAP_CHALLENGES[trapIndex % TRAP_CHALLENGES.length];

  const handleToggleLawSpeech = async (art: VadeMecumArticle) => {
    haptics.tapLight();
    if (speakingLawId === art.id) {
      await speechService.stop();
      setSpeakingLawId(null);
      return;
    }
    recordArticleRead();
    const script = `${art.diploma}, ${art.numberStr}. ${art.title}. ${art.text}. Atenção à pegadinha: ${art.bancaTrapNote}`;
    const ok = await speechService.speak(art.id, script, () =>
      setSpeakingLawId(null)
    );
    if (ok) setSpeakingLawId(art.id);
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
    });
    setSavedLawIds((prev) => [...prev, art.id]);
  };

  const handleParseEdital = async () => {
    if (!newExamTitle.trim()) {
      setParseError('Informe o nome do concurso.');
      return;
    }
    setParsingEdital(true);
    setParseError(null);
    try {
      const parsed = await editalApi.parseEdital({
        examTitle: newExamTitle.trim(),
        role: 'Cargo Alvo',
        banca: newExamBanca.trim() || 'FGV',
        editalText: newExamText.trim(),
      });
      addCustomExam(parsed);
      haptics.notifySuccess();
      setEditalModalOpen(false);
      setNewExamTitle('');
      setNewExamText('');
    } catch (err: any) {
      setParseError(err?.message || 'Erro ao verticalizar edital.');
    } finally {
      setParsingEdital(false);
    }
  };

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
                { id: 'edital', label: 'Edital' },
                { id: 'plano', label: 'Plano' },
                { id: 'resumos', label: 'Resumos' },
                { id: 'leis', label: 'Lei Seca' },
              ] as const
            ).map((tab) => {
              const active = segment === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => {
                    haptics.tapLight();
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
              <Text style={[styles.hint, { color: colors.textMuted }]}>
                Edital Verticalizado ({activeExam.title}) • Toque no tópico para alternar o status.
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
                          cycleTopicStatus(subject.id, topic.id);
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
                          label={topic.status}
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
              <Text style={[styles.hint, { color: colors.textMuted }]}>
                Ciclo Meirelles calibrado para {profile.dailyHoursGoal}h/dia • Toque no bloco para concluir.
              </Text>
              {schedule.map((day) => (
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
                              {block.questionsTarget} questões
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
                      Armadilha: "{currentTrap.trapWord}" → Correto: "
                      {currentTrap.originalWord}"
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
                  placeholder="Buscar artigo, diploma ou tema (ex: Art. 37, CTN, LIA)..."
                  placeholderTextColor={colors.textMuted}
                  value={lawSearch}
                  onChangeText={setLawSearch}
                  style={[styles.searchInput, { color: colors.textPrimary }]}
                />
              </View>

              {filteredLaws.map((art) => {
                const isSpeaking = speakingLawId === art.id;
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

                    <View style={styles.lawFooter}>
                      <Button
                        title={isSpeaking ? 'Parar Áudio' : 'Ouvir Artigo'}
                        variant="secondary"
                        compact
                        fullWidth={false}
                        onPress={() => handleToggleLawSpeech(art)}
                        icon={
                          isSpeaking ? (
                            <VolumeX size={14} color={colors.accentRed} />
                          ) : (
                            <Volume2 size={14} color={colors.accentPrimary} />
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

        <Modal visible={editalModalOpen} animationType="slide" transparent>
          <View style={styles.modalBackdrop}>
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

              <InputField
                label="Título do concurso"
                placeholder="Ex: SEFAZ-RJ Auditor Fiscal"
                value={newExamTitle}
                onChangeText={setNewExamTitle}
              />
              <InputField
                label="Banca organizadora"
                placeholder="FGV, Cebraspe, FCC..."
                value={newExamBanca}
                onChangeText={setNewExamBanca}
              />
              <InputField
                label="Conteúdo programático (opcional)"
                placeholder="Cole aqui o trecho de matérias do edital..."
                multiline
                numberOfLines={4}
                style={{ minHeight: 90, textAlignVertical: 'top' }}
                value={newExamText}
                onChangeText={setNewExamText}
              />

              <View style={styles.modalBtns}>
                <Button
                  title="Cancelar"
                  variant="secondary"
                  fullWidth={false}
                  onPress={() => setEditalModalOpen(false)}
                />
                <Button
                  title="Verticalizar"
                  fullWidth={false}
                  loading={parsingEdital}
                  onPress={handleParseEdital}
                  icon={<Sparkles size={15} color="#FFFFFF" />}
                />
              </View>
            </Card>
          </View>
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
  hint: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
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
  modalBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
});
