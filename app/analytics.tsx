import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Award,
  Brain,
  ChevronRight,
  Clock,
  Flame,
  TrendingUp,
  Trophy,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StatBar } from '@/components/ui/StatBar';
import { getExamShortLabel, mistakeMatchesExam } from '@/lib/examScope';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, useAppTheme } from '@/theme/tokens';

export default function AnalyticsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const activeExam = useStudyStore((s) => s.activeExam);
  const metrics = useStudyStore((s) => s.metrics);
  const mistakes = useStudyStore((s) => s.mistakes);
  const discursiveHistory = useStudyStore((s) => s.discursiveHistory);
  const mockExamHistory = useStudyStore((s) => s.mockExamHistory);

  const examLabel = getExamShortLabel(activeExam);
  const scopedMistakes = mistakes.filter((m) =>
    mistakeMatchesExam(m, activeExam)
  );
  const overcomeCount = scopedMistakes.filter((m) => m.isOvercome).length;
  const hasRealEvidence =
    metrics.totalAnswered > 0 || mockExamHistory.length > 0;
  const orderedBancaAlignment = [...metrics.bancaAlignment].sort((a, b) => {
    const aActive = a.banca.toLowerCase() === activeExam.banca.toLowerCase() ? 1 : 0;
    const bActive = b.banca.toLowerCase() === activeExam.banca.toLowerCase() ? 1 : 0;
    return bActive - aActive;
  });

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader
          title="Meu Desempenho"
          subtitle={`${examLabel} • Evolução real`}
          showBack
        />
        <ScrollView contentContainerStyle={styles.scroll}>
          <Card hero variant="passport" style={styles.heroCard}>
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.heroLabel}>Probabilidade de Aprovação</Text>
                <Text style={styles.heroNum}>
                  {metrics.probabilityOfPassing}%
                </Text>
              </View>
              <Badge
                label={`Corte Est.: ${metrics.estimatedCutoffScore}%`}
                tone="onDark"
                hasDot
              />
            </View>
            <ProgressBar
              value={metrics.probabilityOfPassing}
              color="#34D399"
              trackColor="rgba(255, 255, 255, 0.18)"
              height={10}
            />
            <Text style={styles.heroFoot}>
              {hasRealEvidence
                ? `Baseado na precisão líquida (${metrics.globalAccuracy}%), ${mockExamHistory.length} simulado(s), domínio do edital e constância.`
                : 'Resolva suas primeiras questões no Simulador para calcular sua probabilidade real de aprovação.'}
            </Text>
          </Card>

          <View style={styles.grid}>
            <Card style={styles.kpiCard}>
              <Award size={18} color={colors.accentGreen} />
              <Text style={[styles.kpiNum, { color: colors.textPrimary }]}>
                {metrics.totalAnswered}
              </Text>
              <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>
                Questões resolvidas
              </Text>
            </Card>

            <Card style={styles.kpiCard}>
              <Flame size={18} color={colors.accentAmber} />
              <Text style={[styles.kpiNum, { color: colors.textPrimary }]}>
                {metrics.streakDays}d
              </Text>
              <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>
                Constância atual
              </Text>
            </Card>

            <Card style={styles.kpiCard}>
              <Clock size={18} color={colors.accentPrimary} />
              <Text style={[styles.kpiNum, { color: colors.textPrimary }]}>
                {metrics.totalStudyMinutes || 0}m
              </Text>
              <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>
                Minutos líquidos
              </Text>
            </Card>

            <Card style={styles.kpiCard}>
              <TrendingUp size={18} color={colors.accentIndigo} />
              <Text style={[styles.kpiNum, { color: colors.textPrimary }]}>
                {overcomeCount}/{scopedMistakes.length}
              </Text>
              <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>
                Erros superados
              </Text>
            </Card>
          </View>

          <Card
            elevated
            style={[
              styles.sectionCard,
              {
                borderColor: 'rgba(245, 158, 11, 0.35)',
                backgroundColor: colors.accentAmberSoft,
              },
            ]}
          >
            <View style={styles.rowGap}>
              <Flame size={18} color={colors.accentAmber} />
              <Text style={[styles.ctaTitle, { color: colors.textPrimary }]}>
                Regra da Constância
              </Text>
            </View>
            <Text style={[styles.ctaSub, { color: colors.textSecondary, lineHeight: 18 }]}>
              Conta +1 dia por dia do calendário ao abrir o app ou concluir estudo (questões, flashcards, resumos, simulados ou redação). Ficar mais de 1 dia sem acessar reinicia em 1d.
            </Text>
          </Card>

          <Card
            elevated
            onPress={() => router.push('/psychometrics')}
            style={styles.ctaRowCard}
          >
            <View style={styles.rowBetween}>
              <View style={styles.rowGap}>
                <Brain size={20} color={colors.accentPrimary} />
                <View style={styles.flex1}>
                  <Text
                    style={[styles.ctaTitle, { color: colors.textPrimary }]}
                  >
                    Engenharia Reversa de Distratores
                  </Text>
                  <Text
                    style={[styles.ctaSub, { color: colors.textSecondary }]}
                  >
                    Raio-X psicométrico da banca {activeExam.banca} (Cebraspe e FGV)
                  </Text>
                </View>
              </View>
              <ChevronRight size={18} color={colors.textMuted} />
            </View>
          </Card>

          <Card
            elevated
            onPress={() => router.push('/achievements')}
            style={styles.ctaRowCard}
          >
            <View style={styles.rowBetween}>
              <View style={styles.rowGap}>
                <Trophy size={20} color={colors.accentAmber} />
                <View style={styles.flex1}>
                  <Text
                    style={[styles.ctaTitle, { color: colors.textPrimary }]}
                  >
                    Conquistas & Patente XP
                  </Text>
                  <Text
                    style={[styles.ctaSub, { color: colors.textSecondary }]}
                  >
                    Acompanhe suas medalhas desbloqueadas e progressão de nível
                  </Text>
                </View>
              </View>
              <ChevronRight size={18} color={colors.textMuted} />
            </View>
          </Card>

          <Card elevated style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Alinhamento por Banca Examinadora
            </Text>
            {orderedBancaAlignment.map((b) => (
              <StatBar
                key={b.banca}
                label={`${b.banca}${b.banca.toLowerCase() === activeExam.banca.toLowerCase() ? ' • Ativa' : ''} (Exigência ${b.bancaRequirement}%)`}
                value={b.userProficiency}
                color={
                  b.userProficiency >= b.bancaRequirement
                    ? colors.accentGreen
                    : colors.accentPrimary
                }
              />
            ))}
          </Card>

          <Card elevated style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Radiografia Psicométrica de Erros
            </Text>
            <StatBar
              label="Pegadinha da Banca"
              value={Math.min(
                100,
                metrics.errorDistribution.pegadinha_banca * 15
              )}
              color="#F43F5E"
            />
            <StatBar
              label="Lacuna Teórica"
              value={Math.min(
                100,
                metrics.errorDistribution.lacuna_teorica * 15
              )}
              color="#4F46E5"
            />
            <StatBar
              label="Leitura Apressada"
              value={Math.min(
                100,
                metrics.errorDistribution.leitura_apressada * 15
              )}
              color="#F59E0B"
            />
            <StatBar
              label="Curva de Esquecimento"
              value={Math.min(
                100,
                metrics.errorDistribution.curva_esquecimento * 15
              )}
              color="#06B6D4"
            />
          </Card>

          <Card elevated style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Discursivas Corrigidas ({discursiveHistory.length})
            </Text>
            <Text style={[styles.subNote, { color: colors.textSecondary }]}>
              {discursiveHistory.length > 0
                ? `Última nota: ${discursiveHistory[0].evaluation.finalScore}/100`
                : 'Nenhuma redação avaliada ainda nesta sessão.'}
            </Text>
          </Card>
        </ScrollView>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 14, paddingBottom: 32 },
  heroCard: { gap: 10 },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  flex1: { flex: 1, gap: 2 },
  heroLabel: {
    fontFamily: fonts.medium,
    color: '#CBD5E1',
    fontSize: fontSize.xs,
  },
  heroNum: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: fontSize.xxxl,
    fontWeight: '800',
  },
  heroFoot: {
    fontFamily: fonts.regular,
    color: '#E2E8F0',
    fontSize: fontSize.xs,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiCard: { width: '48%', gap: 6 },
  kpiNum: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xl,
    fontWeight: '800',
  },
  kpiLabel: { fontFamily: fonts.medium, fontSize: fontSize.xs },
  ctaRowCard: { paddingVertical: 14 },
  ctaTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  ctaSub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
  },
  sectionCard: { gap: 12 },
  sectionTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  subNote: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
  },
});
