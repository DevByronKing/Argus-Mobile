import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle2, Layers, Plus } from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { FlashcardDeckCard } from '@/components/FlashcardDeckCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField } from '@/components/ui/InputField';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import {
  calculateNextReview,
  getDueCards,
  mapSimpleRatingToQuality,
  type SimpleRating,
} from '@/lib/sm2';
import type { ExamNotice, Flashcard } from '@/lib/types';
import { haptics } from '@/services/haptics';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

function cardMatchesExam(card: Flashcard, exam: ExamNotice): boolean {
  const haystack = `${card.subjectName} ${card.topicName} ${(card.tags || []).join(' ')}`.toLowerCase();
  const banca = (exam.banca || '').toLowerCase();
  if (banca && haystack.includes(banca)) return true;

  const examTerms = [
    exam.title,
    exam.institution,
    ...exam.subjects.map((s) => s.name),
  ]
    .join(' ')
    .toLowerCase()
    .split(/[^a-z0-9áéíóúãõç]+/)
    .filter((w) => w.length >= 4 && w !== 'direito');

  return examTerms.some((term) => haystack.includes(term));
}

export default function FlashcardsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const activeExam = useStudyStore((s) => s.activeExam);
  const flashcards = useStudyStore((s) => s.flashcards);
  const reviewFlashcard = useStudyStore((s) => s.reviewFlashcard);
  const addFlashcard = useStudyStore((s) => s.addFlashcard);

  const [scope, setScope] = useState<'edital' | 'all'>('edital');
  const [flipped, setFlipped] = useState(false);
  const [reviewedInSession, setReviewedInSession] = useState(0);
  const [correctInSession, setCorrectInSession] = useState(0);
  const [showAllMode, setShowAllMode] = useState(false);
  const [allIdx, setAllIdx] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [newSubject, setNewSubject] = useState(
    activeExam.subjects[0]?.name || 'Direito Administrativo'
  );
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  const scopedCards = useMemo(() => {
    if (scope === 'all') return flashcards;
    const matched = flashcards.filter((c) => cardMatchesExam(c, activeExam));
    return matched.length > 0 ? matched : flashcards;
  }, [flashcards, activeExam, scope]);

  const dueCards = useMemo(() => getDueCards(scopedCards), [scopedCards]);
  const activeDeck = showAllMode ? scopedCards : dueCards;
  const currentCard = showAllMode
    ? activeDeck[allIdx % Math.max(1, activeDeck.length)]
    : activeDeck[0];

  const sessionTotalTarget = Math.max(1, reviewedInSession + activeDeck.length);
  const sessionProgress = Math.round(
    (reviewedInSession / sessionTotalTarget) * 100
  );

  const handleRate = (rating: SimpleRating) => {
    if (!currentCard) return;
    const quality = mapSimpleRatingToQuality(rating);
    if (quality < 3) {
      haptics.notifyWarning();
    } else {
      haptics.notifySuccess();
      setCorrectInSession((c) => c + 1);
    }

    reviewFlashcard(currentCard.id, quality);
    setReviewedInSession((c) => c + 1);
    setFlipped(false);
    if (showAllMode) {
      setAllIdx((i) => i + 1);
    }
  };

  const handleCreateCard = () => {
    if (!newFront.trim() || !newBack.trim()) {
      setCreateError('Preencha a frente (pergunta) e o verso (resposta).');
      haptics.notifyWarning();
      return;
    }
    setCreateError(null);
    addFlashcard({
      subjectName: newSubject.trim() || 'Geral',
      topicName: 'Cartão Personalizado',
      front: newFront.trim(),
      back: newBack.trim(),
      nextReviewDate: new Date().toISOString().split('T')[0],
      tags: [activeExam.banca, activeExam.institution],
    });
    haptics.notifySuccess();
    setNewFront('');
    setNewBack('');
    setModalOpen(false);
  };

  const previews = useMemo(() => {
    if (!currentCard) return null;
    return {
      again: calculateNextReview(
        currentCard,
        mapSimpleRatingToQuality('again')
      ).intervalDays,
      hard: calculateNextReview(
        currentCard,
        mapSimpleRatingToQuality('hard')
      ).intervalDays,
      good: calculateNextReview(
        currentCard,
        mapSimpleRatingToQuality('good')
      ).intervalDays,
      easy: calculateNextReview(
        currentCard,
        mapSimpleRatingToQuality('easy')
      ).intervalDays,
    };
  }, [currentCard]);

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader
          title="Memorização SM-2"
          subtitle={`Offline • ${reviewedInSession} revisados (${correctInSession} acertos)`}
          showBack
          rightSlot={
            <Pressable
              onPress={() => {
                haptics.tapLight();
                setModalOpen(true);
              }}
              style={[
                styles.addBtn,
                { backgroundColor: colors.accentPrimary },
              ]}
            >
              <Plus size={18} color="#FFFFFF" />
            </Pressable>
          }
        />

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Filtro de Alinhamento com o Edital em Foco */}
          <View style={styles.scopeRow}>
            <Pressable
              onPress={() => {
                setScope('edital');
                setFlipped(false);
                setAllIdx(0);
              }}
              style={[
                styles.scopeChip,
                {
                  backgroundColor:
                    scope === 'edital' ? colors.accentPrimary : colors.bgSurface,
                  borderColor:
                    scope === 'edital'
                      ? colors.accentPrimary
                      : colors.borderStrong,
                },
              ]}
            >
              <Text
                style={[
                  styles.scopeChipText,
                  {
                    color: scope === 'edital' ? '#FFFFFF' : colors.textSecondary,
                  },
                ]}
                numberOfLines={1}
              >
                Meu Edital ({activeExam.banca})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setScope('all');
                setFlipped(false);
                setAllIdx(0);
              }}
              style={[
                styles.scopeChip,
                {
                  backgroundColor:
                    scope === 'all' ? colors.accentPrimary : colors.bgSurface,
                  borderColor:
                    scope === 'all' ? colors.accentPrimary : colors.borderStrong,
                },
              ]}
            >
              <Text
                style={[
                  styles.scopeChipText,
                  {
                    color: scope === 'all' ? '#FFFFFF' : colors.textSecondary,
                  },
                ]}
              >
                Todos ({flashcards.length})
              </Text>
            </Pressable>
          </View>

          <View style={styles.progressSection}>
            <View style={styles.topInfo}>
              <Badge
                label={
                  showAllMode
                    ? `Modo Livre (${scopedCards.length} cartões)`
                    : `${dueCards.length} vencem hoje`
                }
                tone="brand"
                hasDot
              />
              <Pressable
                onPress={() => {
                  haptics.tapLight();
                  setShowAllMode((v) => !v);
                  setFlipped(false);
                }}
              >
                <Text
                  style={[styles.modeSwitch, { color: colors.accentPrimary }]}
                >
                  {showAllMode ? 'Ver só vencidos' : 'Praticar todos'}
                </Text>
              </Pressable>
            </View>
            <ProgressBar
              value={sessionProgress}
              color={colors.accentPrimary}
              height={6}
            />
          </View>

          {!currentCard ? (
            <Card hero elevated style={styles.emptyCard}>
              <CheckCircle2 size={44} color={colors.accentGreen} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                Deck SM-2 em dia!
              </Text>
              <Text
                style={[styles.emptySub, { color: colors.textSecondary }]}
              >
                Você concluiu as revisões de hoje para {activeExam.title}. Pode praticar todo o baralho ou resolver questões no Simulador para gerar novos cartões automaticamente.
              </Text>
              <View style={styles.emptyActions}>
                <Button
                  title="Praticar Todos os Cartões"
                  onPress={() => setShowAllMode(true)}
                />
                <Button
                  title="Ir para o Simulador"
                  variant="secondary"
                  onPress={() =>
                    router.push({
                      pathname: '/simulator',
                      params: { banca: activeExam.banca },
                    })
                  }
                />
              </View>
            </Card>
          ) : (
            <View style={styles.playerBox}>
              <FlashcardDeckCard
                card={currentCard}
                isFlipped={flipped}
                onToggleFlip={() => setFlipped((f) => !f)}
                onSwipeRate={(rating) => handleRate(rating)}
              />

              {flipped && previews ? (
                <View style={styles.ratingsGrid}>
                  <Pressable
                    onPress={() => handleRate('again')}
                    style={[
                      styles.rateBtn,
                      {
                        backgroundColor: colors.accentRedSoft,
                        borderColor: colors.accentRed,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.rateTitle, { color: colors.accentRed }]}
                    >
                      Errei
                    </Text>
                    <Text
                      style={[styles.rateDays, { color: colors.textMuted }]}
                    >
                      {previews.again}d
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleRate('hard')}
                    style={[
                      styles.rateBtn,
                      {
                        backgroundColor: colors.accentAmberSoft,
                        borderColor: colors.accentAmber,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.rateTitle, { color: colors.accentAmber }]}
                    >
                      Difícil
                    </Text>
                    <Text
                      style={[styles.rateDays, { color: colors.textMuted }]}
                    >
                      {previews.hard}d
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleRate('good')}
                    style={[
                      styles.rateBtn,
                      {
                        backgroundColor: colors.accentPrimarySoft,
                        borderColor: colors.accentPrimary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.rateTitle,
                        { color: colors.accentPrimary },
                      ]}
                    >
                      Bom
                    </Text>
                    <Text
                      style={[styles.rateDays, { color: colors.textMuted }]}
                    >
                      {previews.good}d
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleRate('easy')}
                    style={[
                      styles.rateBtn,
                      {
                        backgroundColor: colors.accentGreenSoft,
                        borderColor: colors.accentGreen,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.rateTitle, { color: colors.accentGreen }]}
                    >
                      Fácil
                    </Text>
                    <Text
                      style={[styles.rateDays, { color: colors.textMuted }]}
                    >
                      {previews.easy}d
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <Button
                  title="Virar Cartão"
                  onPress={() => {
                    haptics.tapLight();
                    setFlipped(true);
                  }}
                  icon={<Layers size={17} color="#FFFFFF" />}
                />
              )}
            </View>
          )}
        </ScrollView>

        <Modal
          visible={modalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => {
            setCreateError(null);
            setModalOpen(false);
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
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                  Novo Cartão de Memorização
                </Text>
                {createError ? (
                  <Text style={{ color: colors.accentRed, fontSize: fontSize.xs }}>
                    {createError}
                  </Text>
                ) : null}
                <InputField
                  label="Matéria"
                  value={newSubject}
                  onChangeText={setNewSubject}
                />
                <InputField
                  label="Frente (Pergunta)"
                  placeholder="Ex: Qual o prazo da posse na Lei 8.112/90?"
                  multiline
                  value={newFront}
                  onChangeText={(txt) => {
                    setNewFront(txt);
                    if (createError) setCreateError(null);
                  }}
                />
                <InputField
                  label="Verso (Resposta)"
                  placeholder="Ex: 30 dias contados da publicação do ato."
                  multiline
                  value={newBack}
                  onChangeText={(txt) => {
                    setNewBack(txt);
                    if (createError) setCreateError(null);
                  }}
                />
                <View style={styles.modalBtns}>
                  <Button
                    title="Cancelar"
                    variant="secondary"
                    fullWidth={false}
                    onPress={() => {
                      setCreateError(null);
                      setModalOpen(false);
                    }}
                  />
                  <Button
                    title="Salvar"
                    fullWidth={false}
                    onPress={handleCreateCard}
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
  addBtn: {
    width: 35,
    height: 35,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { padding: 16, gap: 14, flexGrow: 1 },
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
  progressSection: { gap: 10 },
  topInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modeSwitch: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  emptyCard: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 28,
  },
  emptyActions: {
    width: '100%',
    gap: 8,
    marginTop: 4,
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
  },
  playerBox: { gap: 16 },
  ratingsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  rateBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radius.md,
    alignItems: 'center',
    gap: 3,
    borderWidth: 1.5,
  },
  rateTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  rateDays: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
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
  modalBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
});
