import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { BANCAS_LIST } from '@/lib/onboardingCatalog';
import { BANCA_QUESTION_COUNTS } from '@/lib/questions';
import { getDueCards } from '@/lib/sm2';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

export default function TrainTab() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.studentProfile);
  const flashcards = useStudyStore((s) => s.flashcards);
  const mistakes = useStudyStore((s) => s.mistakes);

  const [selectedBanca, setSelectedBanca] = useState<string>(
    profile.targetBanca || 'Todas'
  );

  const dueCount = useMemo(() => getDueCards(flashcards).length, [flashcards]);
  const pendingMistakes = useMemo(
    () => mistakes.filter((m) => !m.isOvercome).length,
    [mistakes]
  );

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ArgusTopBar showExamContext={false} />

        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.pageHead}>
            <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>
              Pilar Praticar
            </Text>
            <Text style={[styles.pageSub, { color: colors.textMuted }]}>
              Simulador de questões, simulados cronometrados, SM-2 e Modo Revanche.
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
                label={`${BANCA_QUESTION_COUNTS.Total} questões auditadas`}
                tone="brand"
                hasDot
              />
            </View>

            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Simulador de Questões
            </Text>
            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
              Com tesoura de eliminação, zoom de fonte e Diagnóstico Cognitivo com IA.
            </Text>

            <View style={styles.chipsRow}>
              {['Todas', ...BANCAS_LIST].map((banca) => {
                const active = selectedBanca === banca;
                return (
                  <Pressable
                    key={banca}
                    onPress={() => {
                      haptics.tapLight();
                      setSelectedBanca(banca);
                    }}
                    style={[
                      styles.chip,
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
                        styles.chipText,
                        { color: active ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {banca}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Button
              title={`Iniciar Simulador (${selectedBanca})`}
              onPress={() =>
                router.push({
                  pathname: '/simulator',
                  params: { banca: selectedBanca },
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
                    label={`${MOCK_FULL_EXAMS.length} cadernos`}
                    tone="amber"
                  />
                </View>
                <Text
                  style={[styles.moduleSub, { color: colors.textSecondary }]}
                >
                  Banco oficial ao vivo + cadernos auditados por órgão, Folha de Respostas e penalidade Cebraspe 1x1.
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
                  Os 8 arquétipos de distratores e a Regra de Ouro contra Cebraspe, FGV, FCC e Vunesp.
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
                    TAF PRF & Etapas Pós-Prova
                  </Text>
                  <Badge label="2027" tone="green" />
                </View>
                <Text
                  style={[styles.moduleSub, { color: colors.textSecondary }]}
                >
                  Calculadora oficial dos 5 testes (Anexo III PRF 2021) e checklists PRF / BACEN 2027.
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
