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
import { CheckCircle2, RotateCcw, ShieldAlert } from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { getExamShortLabel, mistakeMatchesExam } from '@/lib/examScope';
import type { MistakeEntry } from '@/lib/types';
import { haptics } from '@/services/haptics';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

export default function MistakesScreen() {
  const { colors } = useAppTheme();
  const activeExam = useStudyStore((s) => s.activeExam);
  const mistakes = useStudyStore((s) => s.mistakes);
  const markMistakeOvercome = useStudyStore((s) => s.markMistakeOvercome);
  const updateMistakeNote = useStudyStore((s) => s.updateMistakeNote);

  const examLabel = useMemo(() => getExamShortLabel(activeExam), [activeExam]);

  const [filter, setFilter] = useState<'pendentes' | 'superados'>('pendentes');
  const [revancheEntry, setRevancheEntry] = useState<MistakeEntry | null>(null);
  const [revancheSelected, setRevancheSelected] = useState<string | null>(null);
  const [revancheResult, setRevancheResult] = useState<'win' | 'miss' | null>(
    null
  );

  const filtered = useMemo(
    () =>
      mistakes.filter(
        (m) =>
          mistakeMatchesExam(m, activeExam) &&
          (filter === 'pendentes' ? !m.isOvercome : m.isOvercome)
      ),
    [mistakes, activeExam, filter]
  );

  const handleStartRevanche = (entry: MistakeEntry) => {
    haptics.tapMedium();
    setRevancheEntry(entry);
    setRevancheSelected(null);
    setRevancheResult(null);
  };

  const handleConfirmRevanche = () => {
    if (!revancheEntry || !revancheSelected) return;
    const chosen = revancheEntry.question.options.find(
      (o) => o.id === revancheSelected
    );
    if (chosen?.isCorrect) {
      haptics.notifySuccess();
      setRevancheResult('win');
      markMistakeOvercome(revancheEntry.id);
    } else {
      haptics.notifyError();
      setRevancheResult('miss');
    }
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader
          title="Meus Erros"
          subtitle={`${examLabel} • Modo Revanche`}
          showBack
        />

        <View
          style={[
            styles.tabsRow,
            {
              backgroundColor: colors.bgElevated,
              borderColor: colors.borderStrong,
            },
          ]}
        >
          {(['pendentes', 'superados'] as const).map((tab) => {
            const active = filter === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => {
                  haptics.tapLight();
                  setFilter(tab);
                }}
                style={[
                  styles.tabBtn,
                  active && { backgroundColor: colors.accentPrimary },
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    { color: active ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {tab === 'pendentes' ? 'Pontos Cegos' : 'Superados'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {filtered.length === 0 ? (
            <Card elevated hero style={styles.emptyCard}>
              <ShieldAlert size={36} color={colors.accentAmber} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                {filter === 'pendentes'
                  ? 'Nenhum erro pendente'
                  : 'Nenhum erro superado ainda'}
              </Text>
              <Text
                style={[styles.emptySub, { color: colors.textSecondary }]}
              >
                Quando você errar uma questão no Simulador, ela aparece automaticamente aqui para revisão no Modo Revanche.
              </Text>
            </Card>
          ) : (
            filtered.map((entry) => (
              <Card key={entry.id} elevated style={styles.entryCard}>
                <View style={styles.entryTop}>
                  <Badge
                    label={`${entry.question.banca} • ${entry.question.subjectName}`}
                    tone="brand"
                  />
                  <Badge
                    label={entry.isOvercome ? 'SUPERADO' : 'REVISAR'}
                    tone={entry.isOvercome ? 'green' : 'red'}
                  />
                </View>

                <Text style={[styles.statement, { color: colors.textPrimary }]}>
                  {entry.question.statement}
                </Text>
                <Text style={[styles.advice, { color: colors.accentAmber }]}>
                  {entry.actionableAdvice}
                </Text>

                <TextInput
                  placeholder="Sua anotação pessoal de revisão..."
                  placeholderTextColor={colors.textMuted}
                  value={entry.userPersonalNote || ''}
                  onChangeText={(txt) => updateMistakeNote(entry.id, txt)}
                  style={[
                    styles.noteInput,
                    {
                      backgroundColor: colors.bgInput,
                      borderColor: colors.borderStrong,
                      color: colors.textPrimary,
                    },
                  ]}
                />

                {!entry.isOvercome ? (
                  <Button
                    title="Iniciar Modo Revanche"
                    compact
                    onPress={() => handleStartRevanche(entry)}
                    icon={<RotateCcw size={15} color="#FFFFFF" />}
                  />
                ) : null}
              </Card>
            ))
          )}
        </ScrollView>

        <Modal
          visible={Boolean(revancheEntry)}
          animationType="slide"
          transparent
          onRequestClose={() => setRevancheEntry(null)}
        >
          <View style={styles.modalBackdrop}>
            <Card elevated hero style={styles.modalCard}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Modo Revanche
              </Text>
              <ScrollView style={{ maxHeight: 380 }}>
                <Text
                  style={[styles.statement, { color: colors.textPrimary }]}
                >
                  {revancheEntry?.question.statement}
                </Text>
                <View style={styles.optionsList}>
                  {revancheEntry?.question.options.map((opt) => {
                    const selected = revancheSelected === opt.id;
                    return (
                      <Pressable
                        key={opt.id}
                        disabled={Boolean(revancheResult)}
                        onPress={() => setRevancheSelected(opt.id)}
                        style={[
                          styles.optBtn,
                          {
                            backgroundColor: selected
                              ? colors.accentPrimarySoft
                              : colors.bgElevated,
                            borderColor: selected
                              ? colors.accentPrimary
                              : colors.borderStrong,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.optText,
                            { color: colors.textPrimary },
                          ]}
                        >
                          {opt.text}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {revancheResult === 'win' ? (
                  <View
                    style={[
                      styles.resultBox,
                      { backgroundColor: colors.accentGreenSoft },
                    ]}
                  >
                    <CheckCircle2 size={18} color={colors.accentGreen} />
                    <Text
                      style={[
                        styles.resultText,
                        { color: colors.accentGreen },
                      ]}
                    >
                      Erro superado! Questão movida para Superados.
                    </Text>
                  </View>
                ) : revancheResult === 'miss' ? (
                  <View
                    style={[
                      styles.resultBox,
                      { backgroundColor: colors.accentRedSoft },
                    ]}
                  >
                    <Text
                      style={[styles.resultText, { color: colors.accentRed }]}
                    >
                      Ainda não! Dica: {revancheEntry?.feedback}
                    </Text>
                  </View>
                ) : null}
              </ScrollView>

              <View style={styles.modalBtns}>
                <Button
                  title="Fechar"
                  variant="secondary"
                  fullWidth={false}
                  onPress={() => setRevancheEntry(null)}
                />
                {!revancheResult ? (
                  <Button
                    title="Confirmar"
                    fullWidth={false}
                    disabled={!revancheSelected}
                    onPress={handleConfirmRevanche}
                  />
                ) : null}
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
  tabsRow: {
    flexDirection: 'row',
    margin: 16,
    marginBottom: 8,
    padding: 4,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 9,
  },
  tabText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  scroll: { padding: 16, gap: 12, paddingBottom: 32 },
  emptyCard: { alignItems: 'center', gap: 10, paddingVertical: 28 },
  emptyTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.lg,
    fontWeight: '800',
  },
  emptySub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  entryCard: { gap: 10 },
  entryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  statement: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    lineHeight: 21,
  },
  advice: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  noteInput: {
    fontFamily: fonts.regular,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: fontSize.xs,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: { gap: 12 },
  modalTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.lg,
    fontWeight: '800',
  },
  optionsList: { gap: 8, marginTop: 12 },
  optBtn: {
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  optText: { fontFamily: fonts.medium, fontSize: fontSize.sm },
  resultBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    padding: 10,
    borderRadius: radius.md,
  },
  resultText: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
    lineHeight: 18,
  },
  modalBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
});
