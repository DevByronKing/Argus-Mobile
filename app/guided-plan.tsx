import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Activity,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Circle,
  Compass,
  Feather,
  Layers,
  ShieldCheck,
  Target,
  Timer,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { INITIAL_EXAMS } from '@/lib/data/initialData';
import {
  getExamFamily,
  getExamShortLabel,
} from '@/lib/examScope';
import { calculateGuidedPlan, type GuidedPhaseId } from '@/lib/guidedPlan';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, spacing, useAppTheme } from '@/theme/tokens';

export default function GuidedPlanScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();

  const profile = useAuthStore((s) => s.studentProfile);
  const activeExam = useStudyStore((s) => s.activeExam);
  const setActiveExam = useStudyStore((s) => s.setActiveExam);
  const topicStats = useStudyStore((s) => s.topicStats);
  const completedGuidedMilestones = useStudyStore(
    (s) => s.completedGuidedMilestones
  );
  const toggleGuidedMilestone = useStudyStore((s) => s.toggleGuidedMilestone);

  const plan = useMemo(
    () =>
      calculateGuidedPlan(
        activeExam,
        profile.dailyHoursGoal || 4,
        topicStats || {}
      ),
    [activeExam, profile.dailyHoursGoal, topicStats]
  );

  const [selectedPhaseId, setSelectedPhaseId] = useState<GuidedPhaseId>('base');
  const selectedPhase = useMemo(
    () => plan.phases.find((p) => p.id === selectedPhaseId) || plan.phases[0],
    [plan.phases, selectedPhaseId]
  );

  const completedCount = useMemo(
    () =>
      plan.milestones.filter((m) => completedGuidedMilestones.includes(m.id))
        .length,
    [plan.milestones, completedGuidedMilestones]
  );
  const milestonePct =
    plan.milestones.length > 0
      ? Math.round((completedCount / plan.milestones.length) * 100)
      : 0;

  const examFamily = useMemo(() => getExamFamily(activeExam), [activeExam]);
  const isPrf = examFamily === 'prf';
  const familyExams = useMemo(
    () => INITIAL_EXAMS.filter((e) => getExamFamily(e) === examFamily),
    [examFamily]
  );

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader
          title="Trilha Guiada por Fases"
          subtitle="Base → Aprofundamento → Revisão → Reta Final"
          showBack
        />

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Seletor agrupado: PRF | BACEN | EBSERH */}
          <Text style={[styles.microLabel, { color: colors.textMuted }]}>
            FOCO BETA • 3 CONCURSOS
          </Text>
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
                      const first = INITIAL_EXAMS.find(
                        (e) => getExamFamily(e) === fam.id
                      );
                      if (first) setActiveExam(first);
                    }
                  }}
                  style={[
                    styles.switchChip,
                    {
                      flex: 1,
                      alignItems: 'center',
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
                      styles.switchChipText,
                      { color: active ? '#FFFFFF' : colors.textPrimary },
                    ]}
                  >
                    {fam.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {familyExams.length > 1 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.switcherRow}
            >
              {familyExams.map((exam) => {
                const active = activeExam.id === exam.id;
                const label = getExamShortLabel(exam)
                  .replace(/^BACEN\s+/i, '')
                  .replace(/^EBSERH\s+/i, '');
                return (
                  <Pressable
                    key={exam.id}
                    onPress={() => {
                      haptics.tapLight();
                      setActiveExam(exam);
                    }}
                    style={[
                      styles.switchChip,
                      {
                        backgroundColor: active
                          ? colors.accentPrimarySoft
                          : colors.bgSurface,
                        borderColor: active
                          ? colors.accentPrimary
                          : colors.borderSubtle,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.switchChipText,
                        {
                          color: active
                            ? colors.accentPrimary
                            : colors.textSecondary,
                        },
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          {/* Hero do Edital & Contagem Regressiva */}
          <Card hero style={styles.heroCard}>
            <View style={styles.heroTopRow}>
              <Badge
                label={plan.noticeStatusBadge}
                tone={plan.isProjected ? 'amber' : 'green'}
                hasDot
              />
              <Badge label={activeExam.banca} tone="blue" />
            </View>

            <Text style={[styles.heroTitle, { color: colors.textPrimary }]}>
              {activeExam.title}
            </Text>
            <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
              {activeExam.role} • {activeExam.salary}
            </Text>

            <View style={styles.kpiRow}>
              <View
                style={[
                  styles.kpiBox,
                  {
                    backgroundColor: colors.bgElevated,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <CalendarClock size={16} color={colors.accentCyan} />
                <Text style={[styles.kpiVal, { color: colors.textPrimary }]}>
                  {plan.totalDaysRemaining}d
                </Text>
                <Text style={[styles.kpiLbl, { color: colors.textMuted }]}>
                  até a prova
                </Text>
              </View>
              <View
                style={[
                  styles.kpiBox,
                  {
                    backgroundColor: colors.bgElevated,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Compass size={16} color={colors.accentPrimary} />
                <Text style={[styles.kpiVal, { color: colors.textPrimary }]}>
                  {plan.totalWeeksRemaining} sem
                </Text>
                <Text style={[styles.kpiLbl, { color: colors.textMuted }]}>
                  {plan.modeLabel.includes('Sprint') ? 'Sprint' : 'Ciclo'}
                </Text>
              </View>
              <View
                style={[
                  styles.kpiBox,
                  {
                    backgroundColor: colors.bgElevated,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Target size={16} color={colors.accentGreen} />
                <Text style={[styles.kpiVal, { color: colors.textPrimary }]}>
                  {profile.dailyHoursGoal || 4}h/dia
                </Text>
                <Text style={[styles.kpiLbl, { color: colors.textMuted }]}>
                  ritmo alvo
                </Text>
              </View>
            </View>

            <View style={styles.cutoffBox}>
              <Text style={[styles.cutoffTitle, { color: colors.textPrimary }]}>
                Regras oficiais de aprovação e corte
              </Text>
              {plan.minimumCutoffRules.map((rule, idx) => (
                <View key={idx} style={styles.ruleRow}>
                  <ShieldCheck
                    size={13}
                    color={colors.accentCyan}
                    style={{ marginTop: 2 }}
                  />
                  <Text
                    style={[styles.ruleText, { color: colors.textSecondary }]}
                  >
                    {rule}
                  </Text>
                </View>
              ))}
            </View>
          </Card>

          {/* Seletor das 4 Fases */}
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            As 4 Fases até a Prova
          </Text>
          <View style={styles.phaseGrid}>
            {plan.phases.map((phase) => {
              const active = phase.id === selectedPhase.id;
              return (
                <Pressable
                  key={phase.id}
                  onPress={() => {
                    haptics.tapLight();
                    setSelectedPhaseId(phase.id);
                  }}
                  style={[
                    styles.phaseChip,
                    {
                      backgroundColor: active
                        ? colors.accentPrimarySoft
                        : colors.bgSurface,
                      borderColor: active
                        ? colors.accentPrimary
                        : colors.borderStrong,
                    },
                  ]}
                >
                  <View style={styles.phaseChipTop}>
                    <Text
                      style={[
                        styles.phaseWeek,
                        {
                          color: active
                            ? colors.accentPrimary
                            : colors.textMuted,
                        },
                      ]}
                    >
                      Sem. {phase.startWeek}–{phase.endWeek}
                    </Text>
                    <Badge
                      label={phase.status === 'ativa' ? 'ATUAL' : `${phase.durationWeeks}s`}
                      tone={phase.status === 'ativa' ? 'green' : 'neutral'}
                    />
                  </View>
                  <Text
                    style={[
                      styles.phaseChipTitle,
                      { color: colors.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {phase.title.split('•')[1]?.trim() || phase.title}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Detalhes da Fase Selecionada */}
          <Card active style={styles.phaseDetailCard}>
            <View style={styles.phaseDetailHeader}>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.phaseDetailTitle,
                    { color: colors.textPrimary },
                  ]}
                >
                  {selectedPhase.title}
                </Text>
                <Text
                  style={[
                    styles.phaseDetailSub,
                    { color: colors.textSecondary },
                  ]}
                >
                  {selectedPhase.subtitle}
                </Text>
              </View>
              <Badge
                label={`${selectedPhase.sharePct}% do tempo`}
                tone="cyan"
              />
            </View>

            <Text style={[styles.microLabel, { color: colors.textMuted }]}>
              METAS SEMANAIS DESTA FASE
            </Text>
            <View style={styles.targetsGrid}>
              <View
                style={[
                  styles.targetPill,
                  { backgroundColor: colors.bgElevated },
                ]}
              >
                <Timer size={14} color={colors.accentPrimary} />
                <Text style={[styles.targetVal, { color: colors.textPrimary }]}>
                  {selectedPhase.weeklyTargets.studyHours}h
                </Text>
                <Text style={[styles.targetLbl, { color: colors.textMuted }]}>
                  estudo/sem
                </Text>
              </View>
              <View
                style={[
                  styles.targetPill,
                  { backgroundColor: colors.bgElevated },
                ]}
              >
                <BookOpen size={14} color={colors.accentCyan} />
                <Text style={[styles.targetVal, { color: colors.textPrimary }]}>
                  {selectedPhase.weeklyTargets.questions}q
                </Text>
                <Text style={[styles.targetLbl, { color: colors.textMuted }]}>
                  questões/sem
                </Text>
              </View>
              <View
                style={[
                  styles.targetPill,
                  { backgroundColor: colors.bgElevated },
                ]}
              >
                <Layers size={14} color={colors.accentIndigo} />
                <Text style={[styles.targetVal, { color: colors.textPrimary }]}>
                  {selectedPhase.weeklyTargets.flashcards}
                </Text>
                <Text style={[styles.targetLbl, { color: colors.textMuted }]}>
                  cards SM-2
                </Text>
              </View>
              <View
                style={[
                  styles.targetPill,
                  { backgroundColor: colors.bgElevated },
                ]}
              >
                <Feather size={14} color={colors.accentGreen} />
                <Text style={[styles.targetVal, { color: colors.textPrimary }]}>
                  {selectedPhase.weeklyTargets.discursives}
                </Text>
                <Text style={[styles.targetLbl, { color: colors.textMuted }]}>
                  discursiva
                </Text>
              </View>
              <View
                style={[
                  styles.targetPill,
                  { backgroundColor: colors.bgElevated },
                ]}
              >
                <Target size={14} color={colors.accentAmber} />
                <Text style={[styles.targetVal, { color: colors.textPrimary }]}>
                  {selectedPhase.weeklyTargets.mockExams}
                </Text>
                <Text style={[styles.targetLbl, { color: colors.textMuted }]}>
                  simulados
                </Text>
              </View>
              {isPrf && (
                <View
                  style={[
                    styles.targetPill,
                    { backgroundColor: colors.accentRedSoft },
                  ]}
                >
                  <Activity size={14} color={colors.accentRed} />
                  <Text style={[styles.targetVal, { color: colors.accentRed }]}>
                    {selectedPhase.weeklyTargets.tafSessions}x
                  </Text>
                  <Text style={[styles.targetLbl, { color: colors.accentRed }]}>
                    treinos TAF
                  </Text>
                </View>
              )}
            </View>

            <Text style={[styles.microLabel, { color: colors.textMuted }]}>
              ENTREGÁVEIS DA FASE
            </Text>
            {selectedPhase.keyDeliverables.map((item, idx) => (
              <View key={idx} style={styles.ruleRow}>
                <CheckCircle2
                  size={14}
                  color={colors.accentGreen}
                  style={{ marginTop: 2 }}
                />
                <Text style={[styles.ruleText, { color: colors.textPrimary }]}>
                  {item}
                </Text>
              </View>
            ))}

            <View style={styles.actionRow}>
              <Button
                title="Simulador"
                compact
                style={{ flex: 1 }}
                onPress={() =>
                  router.push({
                    pathname: '/simulator',
                    params: { banca: activeExam.banca },
                  })
                }
              />
              <Button
                title="Simulados"
                variant="secondary"
                compact
                style={{ flex: 1 }}
                onPress={() => router.push('/mock-exam')}
              />
              <Button
                title={isPrf ? 'TAF & Etapas' : 'Etapas'}
                variant="secondary"
                compact
                style={{ flex: 1 }}
                onPress={() => router.push('/exam-stages')}
              />
            </View>
          </Card>

          {/* Prioridade 80/20 das Matérias */}
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Matérias de Maior Peso (80/20)
          </Text>
          <Card style={styles.priorityCard}>
            {plan.topPrioritySubjects.map((sub) => (
              <View key={sub.name} style={styles.subjectRow}>
                <View style={styles.subjectHead}>
                  <Text
                    style={[styles.subjectName, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {sub.name}
                  </Text>
                  <Text
                    style={[styles.subjectMeta, { color: colors.accentCyan }]}
                  >
                    {sub.relevancePercentage}% • {sub.masteryPct}% dom.
                  </Text>
                </View>
                <ProgressBar
                  value={sub.masteryPct}
                  color={
                    sub.masteryPct >= 75
                      ? colors.accentGreen
                      : sub.masteryPct >= 40
                        ? colors.accentAmber
                        : colors.accentPrimary
                  }
                  height={6}
                />
              </View>
            ))}
          </Card>

          {/* Checklist de Metas da Trilha */}
          <View style={styles.milestoneHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Checklist da Trilha Guiada
            </Text>
            <Badge
              label={`${completedCount}/${plan.milestones.length} • ${milestonePct}%`}
              tone={milestonePct >= 80 ? 'green' : 'blue'}
            />
          </View>
          <ProgressBar
            value={milestonePct}
            color={colors.accentGreen}
            height={7}
          />
          <View style={styles.milestoneList}>
            {plan.milestones.map((m) => {
              const done = completedGuidedMilestones.includes(m.id);
              return (
                <Card
                  key={m.id}
                  style={[
                    styles.milestoneCard,
                    done && { borderColor: colors.accentGreen },
                  ]}
                >
                  <View style={styles.milestoneRow}>
                    <Pressable
                      onPress={() => {
                        haptics.tapLight();
                        toggleGuidedMilestone(m.id);
                      }}
                      style={styles.checkHit}
                    >
                      {done ? (
                        <CheckCircle2 size={20} color={colors.accentGreen} />
                      ) : (
                        <Circle size={20} color={colors.textMuted} />
                      )}
                    </Pressable>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.milestoneTitle,
                          {
                            color: done
                              ? colors.textMuted
                              : colors.textPrimary,
                            textDecorationLine: done ? 'line-through' : 'none',
                          },
                        ]}
                      >
                        {m.title}
                      </Text>
                      <Text
                        style={[
                          styles.milestoneDetail,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {m.detail}
                      </Text>
                    </View>
                    {m.route && (
                      <Pressable
                        onPress={() => {
                          haptics.tapLight();
                          router.push(m.route as never);
                        }}
                        style={styles.goBtn}
                      >
                        <ChevronRight size={18} color={colors.accentPrimary} />
                      </Pressable>
                    )}
                  </View>
                </Card>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.sm },
  microLabel: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 0.7,
    marginTop: 4,
  },
  switcherRow: { gap: 8, paddingVertical: 4 },
  switchChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  switchChipText: { fontFamily: fonts.bold, fontSize: fontSize.xs },
  heroCard: { padding: spacing.md, gap: 10 },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  heroTitle: { fontFamily: fonts.extrabold, fontSize: fontSize.lg },
  heroSub: { fontFamily: fonts.medium, fontSize: fontSize.xs },
  kpiRow: { flexDirection: 'row', gap: 8, marginTop: 2 },
  kpiBox: {
    flex: 1,
    padding: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    gap: 3,
  },
  kpiVal: { fontFamily: fonts.extrabold, fontSize: fontSize.md },
  kpiLbl: { fontFamily: fonts.medium, fontSize: 10 },
  cutoffBox: { gap: 5, marginTop: 4 },
  cutoffTitle: { fontFamily: fonts.bold, fontSize: fontSize.xs },
  ruleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  ruleText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  sectionTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    marginTop: 6,
  },
  phaseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  phaseChip: {
    width: '48.5%',
    padding: 11,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: 6,
  },
  phaseChipTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  phaseWeek: { fontFamily: fonts.bold, fontSize: 10 },
  phaseChipTitle: { fontFamily: fonts.bold, fontSize: fontSize.xs },
  phaseDetailCard: { padding: spacing.md, gap: 10 },
  phaseDetailHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  phaseDetailTitle: { fontFamily: fonts.extrabold, fontSize: fontSize.md },
  phaseDetailSub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  targetsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  targetPill: {
    minWidth: '30%',
    flexGrow: 1,
    padding: 9,
    borderRadius: radius.sm,
    alignItems: 'center',
    gap: 2,
  },
  targetVal: { fontFamily: fonts.extrabold, fontSize: fontSize.sm },
  targetLbl: { fontFamily: fonts.medium, fontSize: 10 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  priorityCard: { padding: spacing.md, gap: 10 },
  subjectRow: { gap: 4 },
  subjectHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  subjectName: { flex: 1, fontFamily: fonts.semibold, fontSize: fontSize.xs },
  subjectMeta: { fontFamily: fonts.bold, fontSize: 10 },
  milestoneHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  milestoneList: { gap: 8, marginTop: 4 },
  milestoneCard: { padding: 12 },
  milestoneRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkHit: { padding: 2 },
  milestoneTitle: { fontFamily: fonts.bold, fontSize: fontSize.xs },
  milestoneDetail: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 15,
    marginTop: 2,
  },
  goBtn: { padding: 4 },
});
