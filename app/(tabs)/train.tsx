import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Activity,
  Brain,
  ChevronRight,
  Crosshair,
  Feather,
  Layers,
  ShieldAlert,
  Timer,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { ArgusTopBar } from '@/components/ArgusTopBar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { MOCK_FULL_EXAMS } from '@/lib/data/mockExams';
import {
  flashcardMatchesExam,
  getExamFamily,
  getExamQuestionInstitutionFilter,
  getExamShortLabel,
  mistakeMatchesExam,
  mockExamMatchesExam,
} from '@/lib/examScope';
import { getDueCards } from '@/lib/sm2';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

export default function TrainTab() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const activeExam = useStudyStore((s) => s.activeExam);
  const flashcards = useStudyStore((s) => s.flashcards);
  const mistakes = useStudyStore((s) => s.mistakes);

  const examFamily = useMemo(() => getExamFamily(activeExam), [activeExam]);
  const examLabel = useMemo(() => getExamShortLabel(activeExam), [activeExam]);
  const institutionFilter = useMemo(
    () => getExamQuestionInstitutionFilter(activeExam),
    [activeExam]
  );

  const dueCount = useMemo(
    () =>
      getDueCards(flashcards.filter((c) => flashcardMatchesExam(c, activeExam)))
        .length,
    [flashcards, activeExam]
  );
  const pendingMistakes = useMemo(
    () =>
      mistakes.filter((m) => !m.isOvercome && mistakeMatchesExam(m, activeExam))
        .length,
    [mistakes, activeExam]
  );
  const scopedMocksCount = useMemo(
    () =>
      MOCK_FULL_EXAMS.filter((m) => mockExamMatchesExam(m, activeExam)).length,
    [activeExam]
  );

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ArgusTopBar showExamContext />

        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.pageHead}>
            <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>
              Pilar Praticar
            </Text>
            <Text style={[styles.pageSub, { color: colors.textMuted }]}>
              Treino direcionado exclusivamente para {examLabel} ({activeExam.banca}).
            </Text>
          </View>

          <Card hero active style={styles.heroCard}>
            <View style={styles.rowBetween}>
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: colors.accentPrimarySoft },
                ]}
              >
                <Crosshair size={22} color={colors.accentPrimary} />
              </View>
              <Badge
                label={`${examLabel} • ${activeExam.banca}`}
                tone="brand"
                hasDot
              />
            </View>

            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Simulador de Questões
            </Text>
            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
              Filtrado automaticamente para {activeExam.title} com tesoura de eliminação e Diagnóstico IA.
            </Text>

            <Button
              title={`Treinar ${examLabel} (${activeExam.banca})`}
              onPress={() =>
                router.push({
                  pathname: '/simulator',
                  params: {
                    banca: activeExam.banca,
                    ...(institutionFilter
                      ? { institution: institutionFilter }
                      : {}),
                  },
                })
              }
            />
          </Card>

          <Card
            elevated
            onPress={() => router.push('/mock-exam')}
            style={styles.moduleCard}
          >
            <View style={styles.moduleRow}>
              <View
                style={[
                  styles.moduleIcon,
                  { backgroundColor: colors.accentAmberSoft },
                ]}
              >
                <Timer size={22} color={colors.accentAmber} />
              </View>
              <View style={styles.flex1}>
                <View style={styles.titleRow}>
                  <Text
                    style={[styles.moduleTitle, { color: colors.textPrimary }]}
                  >
                    Simulados Cronometrados
                  </Text>
                  <Badge
                    label={`${scopedMocksCount || 1} caderno${scopedMocksCount === 1 ? '' : 's'}`}
                    tone="amber"
                  />
                </View>
                <Text
                  style={[styles.moduleSub, { color: colors.textSecondary }]}
                >
                  Simulado direcionado para {examLabel} ({activeExam.banca}), Folha de Respostas e correção oficial.
                </Text>
              </View>
              <ChevronRight size={20} color={colors.textMuted} />
            </View>
          </Card>

          <Card
            elevated
            onPress={() => router.push('/flashcards')}
            style={styles.moduleCard}
          >
            <View style={styles.moduleRow}>
              <View
                style={[
                  styles.moduleIcon,
                  { backgroundColor: colors.accentCyanSoft },
                ]}
              >
                <Layers size={22} color={colors.accentCyan} />
              </View>
              <View style={styles.flex1}>
                <View style={styles.titleRow}>
                  <Text
                    style={[styles.moduleTitle, { color: colors.textPrimary }]}
                  >
                    Cartões de Memorização
                  </Text>
                  <Badge
                    label={dueCount > 0 ? `${dueCount} hoje` : 'Em dia'}
                    tone={dueCount > 0 ? 'cyan' : 'green'}
                  />
                </View>
                <Text
                  style={[styles.moduleSub, { color: colors.textSecondary }]}
                >
                  Repetição espaçada SM-2 com Flip 3D e gestos de swipe 100% offline.
                </Text>
              </View>
              <ChevronRight size={20} color={colors.textMuted} />
            </View>
          </Card>

          <Card
            elevated
            onPress={() => router.push('/mistakes')}
            style={styles.moduleCard}
          >
            <View style={styles.moduleRow}>
              <View
                style={[
                  styles.moduleIcon,
                  { backgroundColor: colors.accentRedSoft },
                ]}
              >
                <ShieldAlert size={22} color={colors.accentRed} />
              </View>
              <View style={styles.flex1}>
                <View style={styles.titleRow}>
                  <Text
                    style={[styles.moduleTitle, { color: colors.textPrimary }]}
                  >
                    Meus Erros para Revisar
                  </Text>
                  <Badge
                    label={`${pendingMistakes} pendentes`}
                    tone={pendingMistakes > 0 ? 'red' : 'green'}
                  />
                </View>
                <Text
                  style={[styles.moduleSub, { color: colors.textSecondary }]}
                >
                  Modo Revanche: refaça questões erradas, registre anotações e blinde seus pontos cegos.
                </Text>
              </View>
              <ChevronRight size={20} color={colors.textMuted} />
            </View>
          </Card>

          <Card
            elevated
            onPress={() => router.push('/discursive')}
            style={styles.moduleCard}
          >
            <View style={styles.moduleRow}>
              <View
                style={[
                  styles.moduleIcon,
                  { backgroundColor: colors.accentGreenSoft },
                ]}
              >
                <Feather size={22} color={colors.accentGreen} />
              </View>
              <View style={styles.flex1}>
                <View style={styles.titleRow}>
                  <Text
                    style={[styles.moduleTitle, { color: colors.textPrimary }]}
                  >
                    Treino de Redação & Discursivas
                  </Text>
                  <Badge label="Banca IA" tone="green" />
                </View>
                <Text
                  style={[styles.moduleSub, { color: colors.textSecondary }]}
                >
                  Propostas por banca com avaliação de quesitos, gramática e nota 0–100.
                </Text>
              </View>
              <ChevronRight size={20} color={colors.textMuted} />
            </View>
          </Card>

          <Card
            elevated
            onPress={() => router.push('/psychometrics')}
            style={styles.moduleCard}
          >
            <View style={styles.moduleRow}>
              <View
                style={[
                  styles.moduleIcon,
                  { backgroundColor: colors.accentIndigoSoft },
                ]}
              >
                <Brain size={22} color={colors.accentIndigo} />
              </View>
              <View style={styles.flex1}>
                <View style={styles.titleRow}>
                  <Text
                    style={[styles.moduleTitle, { color: colors.textPrimary }]}
                  >
                    Análise de Pegadinhas da Banca
                  </Text>
                  <Badge label="Psicometria" tone="brand" />
                </View>
                <Text
                  style={[styles.moduleSub, { color: colors.textSecondary }]}
                >
                  Os 8 arquétipos de distratores e a Regra de Ouro contra a banca {activeExam.banca}.
                </Text>
              </View>
              <ChevronRight size={20} color={colors.textMuted} />
            </View>
          </Card>

          <Card
            elevated
            onPress={() => router.push('/exam-stages')}
            style={styles.moduleCard}
          >
            <View style={styles.moduleRow}>
              <View
                style={[
                  styles.moduleIcon,
                  { backgroundColor: colors.accentRedSoft },
                ]}
              >
                <Activity size={22} color={colors.accentRed} />
              </View>
              <View style={styles.flex1}>
                <View style={styles.titleRow}>
                  <Text
                    style={[styles.moduleTitle, { color: colors.textPrimary }]}
                  >
                    {examFamily === 'prf'
                      ? 'TAF & Etapas Pós-Prova (PRF)'
                      : examFamily === 'bacen'
                        ? 'Etapas Pós-Prova • BACEN 2027'
                        : examFamily === 'ebserh'
                          ? 'Etapas Pós-Prova • EBSERH'
                          : 'TAF & Etapas Pós-Prova'}
                  </Text>
                  <Badge label={examLabel} tone="green" />
                </View>
                <Text
                  style={[styles.moduleSub, { color: colors.textSecondary }]}
                >
                  {examFamily === 'prf'
                    ? 'Calculadora dos 5 testes (Anexo III PRF 2021) e cronograma pós-prova PRF.'
                    : examFamily === 'bacen'
                      ? 'Prova de Títulos (10 pts), Sindicância de Vida Pregressa e PROCAP.'
                      : examFamily === 'ebserh'
                        ? 'Prova de Títulos, Heteroidentificação, Avaliação PcD e Admissão CLT.'
                        : 'Etapas pós-prova e checklists organizados por concurso.'}
                </Text>
              </View>
              <ChevronRight size={20} color={colors.textMuted} />
            </View>
          </Card>
        </ScrollView>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 14, paddingBottom: 24 },
  pageHead: { gap: 3 },
  pageTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xl,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  pageSub: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
  },
  heroCard: { gap: 12 },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xl,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  cardSub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  moduleCard: { padding: 16 },
  moduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  moduleIcon: {
    width: 46,
    height: 46,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex1: { flex: 1, gap: 4 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  moduleTitle: {
    flex: 1,
    fontFamily: fonts.extrabold,
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  moduleSub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
});
