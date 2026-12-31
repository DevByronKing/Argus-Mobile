import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Minus,
  Plus,
  Save,
  ShieldCheck,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { getExamFamily, getExamShortLabel } from '@/lib/examScope';
import {
  BACEN_POST_EXAM_STAGES,
  EBSERH_POST_EXAM_STAGES,
  PRF_POST_EXAM_STAGES,
  TAF_OFFICIAL_REFERENCE_TABLE,
  evaluatePrfTaf,
  type PostExamStage,
  type TafInput,
  type TafSex,
} from '@/lib/prfTaf';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, spacing, useAppTheme } from '@/theme/tokens';

type PrfTab = 'taf' | 'prf';
type OtherFamilyTab = 'prf' | 'bacen' | 'ebserh';

function defaultInputForSex(sex: TafSex): TafInput {
  return sex === 'M'
    ? {
        sex: 'M',
        barraFixa: 5,
        shuttleRunSeconds: 12.8,
        impulsaoHorizontalMeters: 2.15,
        abdominalReps: 44,
        corrida12MinMeters: 2550,
      }
    : {
        sex: 'F',
        barraFixa: 16,
        shuttleRunSeconds: 14.8,
        impulsaoHorizontalMeters: 1.72,
        abdominalReps: 35,
        corrida12MinMeters: 2250,
      };
}

export default function ExamStagesScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.studentProfile);
  const activeExam = useStudyStore((s) => s.activeExam);
  const completedStageItems = useStudyStore((s) => s.completedStageItems);
  const toggleStageItem = useStudyStore((s) => s.toggleStageItem);
  const lastTafRecord = useStudyStore((s) => s.lastTafRecord);
  const saveTafRecord = useStudyStore((s) => s.saveTafRecord);

  const examFamily = useMemo(() => getExamFamily(activeExam), [activeExam]);
  const examLabel = useMemo(() => getExamShortLabel(activeExam), [activeExam]);

  const [prfTab, setPrfTab] = useState<PrfTab>('taf');
  const [otherFamily, setOtherFamily] = useState<OtherFamilyTab>('prf');
  const [taf, setTaf] = useState<TafInput>(() => {
    if (lastTafRecord) {
      return {
        sex: lastTafRecord.sex,
        barraFixa: lastTafRecord.barraFixa,
        shuttleRunSeconds: lastTafRecord.shuttleRunSeconds,
        impulsaoHorizontalMeters: lastTafRecord.impulsaoHorizontalMeters,
        abdominalReps: lastTafRecord.abdominalReps,
        corrida12MinMeters: lastTafRecord.corrida12MinMeters,
      };
    }
    return defaultInputForSex(profile.gender === 'feminino' ? 'F' : 'M');
  });
  const [savedNotice, setSavedNotice] = useState(false);

  const evaluation = useMemo(() => evaluatePrfTaf(taf), [taf]);

  const adjustField = (
    field: keyof Omit<TafInput, 'sex'>,
    delta: number,
    min: number,
    decimals = 0
  ) => {
    haptics.tapLight();
    setSavedNotice(false);
    setTaf((prev) => {
      const next = Math.max(min, Number((prev[field] + delta).toFixed(decimals)));
      return { ...prev, [field]: next };
    });
  };

  const setNumericField = (
    field: keyof Omit<TafInput, 'sex'>,
    raw: string
  ) => {
    const normalized = raw.replace(',', '.');
    const parsed = parseFloat(normalized);
    setSavedNotice(false);
    setTaf((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
    }));
  };

  const switchSex = (sex: TafSex) => {
    haptics.tapLight();
    setSavedNotice(false);
    setTaf(defaultInputForSex(sex));
  };

  const handleSave = () => {
    saveTafRecord(taf);
    haptics.notifySuccess();
    setSavedNotice(true);
  };

  const renderStagesList = (stages: PostExamStage[], label: string) => {
    const allItems = stages.flatMap((s) => s.checklist);
    const doneCount = allItems.filter((i) =>
      completedStageItems.includes(i.id)
    ).length;
    const pct =
      allItems.length > 0 ? Math.round((doneCount / allItems.length) * 100) : 0;

    return (
      <View style={{ gap: spacing.sm }}>
        <Card style={styles.summaryCard}>
          <View style={styles.rowBetween}>
            <Text style={[styles.summaryTitle, { color: colors.textPrimary }]}>
              {label}
            </Text>
            <Badge
              label={`${doneCount}/${allItems.length} • ${pct}%`}
              tone={pct >= 80 ? 'green' : 'blue'}
            />
          </View>
          <ProgressBar value={pct} color={colors.accentGreen} height={7} />
        </Card>

        {stages.map((stage) => (
          <Card key={stage.id} style={styles.stageCard}>
            <View style={styles.rowBetween}>
              <Text style={[styles.stageOrder, { color: colors.accentCyan }]}>
                ETAPA {stage.order}
              </Text>
              <Badge
                label={stage.nature}
                tone={stage.nature.includes('Eliminatória') ? 'amber' : 'blue'}
              />
            </View>
            <Text style={[styles.stageTitle, { color: colors.textPrimary }]}>
              {stage.title}
            </Text>
            <Text style={[styles.stageSummary, { color: colors.textSecondary }]}>
              {stage.summary}
            </Text>
            <View style={styles.checkList}>
              {stage.checklist.map((item) => {
                const done = completedStageItems.includes(item.id);
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      haptics.tapLight();
                      toggleStageItem(item.id);
                    }}
                    style={[
                      styles.checkRow,
                      {
                        backgroundColor: colors.bgElevated,
                        borderColor: done
                          ? colors.accentGreen
                          : colors.borderSubtle,
                      },
                    ]}
                  >
                    {done ? (
                      <CheckCircle2 size={18} color={colors.accentGreen} />
                    ) : (
                      <Circle size={18} color={colors.textMuted} />
                    )}
                    <Text
                      style={[
                        styles.checkText,
                        {
                          color: done ? colors.textMuted : colors.textPrimary,
                          textDecorationLine: done ? 'line-through' : 'none',
                        },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>
        ))}
      </View>
    );
  };

  const fields: {
    key: keyof Omit<TafInput, 'sex'>;
    resultId: 'barra' | 'shuttle' | 'impulsao' | 'abdominal' | 'corrida';
    step: number;
    decimals: number;
    min: number;
  }[] = [
    { key: 'barraFixa', resultId: 'barra', step: 1, decimals: 0, min: 0 },
    { key: 'shuttleRunSeconds', resultId: 'shuttle', step: 0.2, decimals: 2, min: 8 },
    { key: 'impulsaoHorizontalMeters', resultId: 'impulsao', step: 0.05, decimals: 2, min: 1 },
    { key: 'abdominalReps', resultId: 'abdominal', step: 1, decimals: 0, min: 0 },
    { key: 'corrida12MinMeters', resultId: 'corrida', step: 50, decimals: 0, min: 1000 },
  ];

  const effectiveFamily: OtherFamilyTab =
    examFamily === 'other' ? otherFamily : examFamily;
  const headerTitle =
    examFamily === 'prf'
      ? 'TAF & Etapas • PRF 2027'
      : examFamily === 'bacen'
        ? 'Etapas Pós-Prova • BACEN 2027'
        : examFamily === 'ebserh'
          ? 'Etapas Pós-Prova • EBSERH'
          : 'Etapas Pós-Prova';
  const headerSubtitle =
    examFamily === 'prf'
      ? 'Anexo III PRF 2021 + Checklist Exclusivo PRF'
      : examFamily === 'bacen'
        ? `${examLabel} • Edital nº 01/2026`
        : examFamily === 'ebserh'
          ? `${examLabel} • Admissão CLT na Rede HU`
          : 'Selecione um concurso para ver suas etapas';

  const tab: 'taf' | 'prf' | 'bacen' | 'ebserh' =
    effectiveFamily === 'prf' ? prfTab : effectiveFamily;

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScreenHeader
          title={headerTitle}
          subtitle={headerSubtitle}
          showBack
        />

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Edital customizado fora do trio foco: abas separadas por concurso */}
          {examFamily === 'other' && (
            <View
              style={[
                styles.tabsWrap,
                {
                  backgroundColor: colors.bgElevated,
                  borderColor: colors.borderStrong,
                },
              ]}
            >
              {(
                [
                  { id: 'prf', label: 'PRF' },
                  { id: 'bacen', label: 'BACEN' },
                  { id: 'ebserh', label: 'EBSERH' },
                ] as const
              ).map((item) => {
                const active = otherFamily === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      haptics.tapLight();
                      setOtherFamily(item.id);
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
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {/* Abas internas EXCLUSIVAS da PRF (TAF PRF | Etapas PRF) */}
          {effectiveFamily === 'prf' && (
            <View
              style={[
                styles.tabsWrap,
                {
                  backgroundColor: colors.bgElevated,
                  borderColor: colors.borderStrong,
                },
              ]}
            >
              {(
                [
                  { id: 'taf', label: 'TAF PRF' },
                  { id: 'prf', label: 'Etapas PRF' },
                ] as const
              ).map((item) => {
                const active = prfTab === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      haptics.tapLight();
                      setPrfTab(item.id);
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
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {tab === 'taf' && (
            <View style={{ gap: spacing.sm }}>
              {/* Veredito oficial */}
              <Card
                hero
                style={[
                  styles.verdictCard,
                  {
                    borderColor: evaluation.approved
                      ? colors.accentGreen
                      : colors.accentRed,
                  },
                ]}
              >
                <View style={styles.rowBetween}>
                  <View style={styles.verdictBadgeRow}>
                    {evaluation.approved ? (
                      <ShieldCheck size={20} color={colors.accentGreen} />
                    ) : (
                      <AlertTriangle size={20} color={colors.accentRed} />
                    )}
                    <Badge
                      label={evaluation.approved ? 'APTO' : 'INAPTO'}
                      tone={evaluation.approved ? 'green' : 'red'}
                    />
                  </View>
                  <Text
                    style={[styles.avgScore, { color: colors.textPrimary }]}
                  >
                    Média {evaluation.averageScore.toFixed(2)}
                  </Text>
                </View>

                <Text
                  style={[styles.verdictTitle, { color: colors.textPrimary }]}
                >
                  {evaluation.verdictTitle}
                </Text>
                <Text
                  style={[styles.verdictReason, { color: colors.textSecondary }]}
                >
                  {evaluation.verdictReason}
                </Text>

                <View style={styles.sexRow}>
                  {(['M', 'F'] as const).map((sex) => {
                    const active = taf.sex === sex;
                    return (
                      <Pressable
                        key={sex}
                        onPress={() => switchSex(sex)}
                        style={[
                          styles.sexBtn,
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
                            styles.sexBtnText,
                            { color: active ? '#FFFFFF' : colors.textPrimary },
                          ]}
                        >
                          {sex === 'M' ? 'Masculino' : 'Feminino'}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </Card>

              {/* Os 5 Testes */}
              {fields.map(({ key, resultId, step, decimals, min }) => {
                const res = evaluation.tests.find((t) => t.id === resultId)!;
                return (
                  <Card key={key} style={styles.testCard}>
                    <View style={styles.rowBetween}>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.testLabel,
                            { color: colors.textPrimary },
                          ]}
                        >
                          {res.label}
                        </Text>
                        <Text
                          style={[
                            styles.testMeta,
                            { color: colors.textMuted },
                          ]}
                        >
                          Mín: {res.minimumRequiredLabel} • Máx (5,0):{' '}
                          {res.maxScoreLabel}
                        </Text>
                      </View>
                      <Badge
                        label={`${res.score.toFixed(1)} pt`}
                        tone={
                          !res.passedMinimum
                            ? 'red'
                            : res.score >= 4
                              ? 'green'
                              : res.score >= 3
                                ? 'blue'
                                : 'amber'
                        }
                      />
                    </View>

                    <View style={styles.stepperRow}>
                      <Pressable
                        onPress={() => adjustField(key, -step, min, decimals)}
                        style={[
                          styles.stepBtn,
                          {
                            backgroundColor: colors.bgElevated,
                            borderColor: colors.borderStrong,
                          },
                        ]}
                      >
                        <Minus size={18} color={colors.textPrimary} />
                      </Pressable>

                      <View
                        style={[
                          styles.inputWrap,
                          {
                            backgroundColor: colors.bgElevated,
                            borderColor: colors.borderSubtle,
                          },
                        ]}
                      >
                        <TextInput
                          value={String(taf[key])}
                          onChangeText={(txt) => setNumericField(key, txt)}
                          keyboardType="decimal-pad"
                          style={[styles.numInput, { color: colors.textPrimary }]}
                        />
                        <Text
                          style={[styles.unitTxt, { color: colors.textMuted }]}
                        >
                          {res.unitLabel}
                        </Text>
                      </View>

                      <Pressable
                        onPress={() => adjustField(key, step, min, decimals)}
                        style={[
                          styles.stepBtn,
                          {
                            backgroundColor: colors.bgElevated,
                            borderColor: colors.borderStrong,
                          },
                        ]}
                      >
                        <Plus size={18} color={colors.textPrimary} />
                      </Pressable>
                    </View>

                    <Text
                      style={[styles.tipText, { color: colors.textSecondary }]}
                    >
                      {res.tip}
                    </Text>
                  </Card>
                );
              })}

              <Button
                title={
                  savedNotice
                    ? 'Marca salva com sucesso!'
                    : 'Salvar Marca de Treino'
                }
                icon={<Save size={16} color="#FFFFFF" />}
                onPress={handleSave}
              />

              {/* Tabela de Referência Oficial */}
              <Card style={styles.refCard}>
                <View style={styles.refHead}>
                  <Activity size={16} color={colors.accentCyan} />
                  <Text
                    style={[styles.refTitle, { color: colors.textPrimary }]}
                  >
                    Tabela Oficial • Edital PRF nº 1/2021 (Anexo III)
                  </Text>
                </View>
                <Text
                  style={[styles.refNote, { color: colors.textSecondary }]}
                >
                  Regra eliminatória: ≥ 2,00 pontos em CADA teste E média
                  aritmética ≥ 3,00 no conjunto dos 5 testes.
                </Text>
                {TAF_OFFICIAL_REFERENCE_TABLE.map((row) => (
                  <View
                    key={row.label}
                    style={[
                      styles.refRow,
                      { borderTopColor: colors.borderSubtle },
                    ]}
                  >
                    <Text
                      style={[styles.refLabel, { color: colors.textPrimary }]}
                    >
                      {row.label}
                    </Text>
                    <Text
                      style={[styles.refVal, { color: colors.textSecondary }]}
                    >
                      M: {row.male}
                    </Text>
                    <Text
                      style={[styles.refVal, { color: colors.textSecondary }]}
                    >
                      F: {row.female}
                    </Text>
                  </View>
                ))}
              </Card>
            </View>
          )}

          {tab === 'prf' &&
            renderStagesList(
              PRF_POST_EXAM_STAGES,
              'Checklist das Etapas Pós-Prova • PRF'
            )}

          {tab === 'bacen' &&
            renderStagesList(
              BACEN_POST_EXAM_STAGES,
              'Checklist Oficial • BACEN 2027 (FGV)'
            )}

          {tab === 'ebserh' &&
            renderStagesList(
              EBSERH_POST_EXAM_STAGES,
              'Checklist das Etapas Pós-Prova • EBSERH'
            )}

          <Card style={{ padding: 14, gap: 10 }}>
            <Text
              style={{
                fontFamily: fonts.regular,
                fontSize: fontSize.xs,
                lineHeight: 18,
                color: colors.textSecondary,
              }}
            >
              Exibindo exclusivamente as etapas do seu edital ativo ({examLabel}).
              Para ver outro concurso (PRF, BACEN ou EBSERH), altere o edital na aba Estudar.
            </Text>
            <Button
              title="Trocar edital ativo em Estudar"
              variant="secondary"
              compact
              onPress={() => router.push('/(tabs)/study')}
            />
          </Card>
        </ScrollView>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.sm },
  tabsWrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  tabText: { fontFamily: fonts.bold, fontSize: fontSize.xs },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  verdictCard: { padding: spacing.md, gap: 8, borderWidth: 1.5 },
  verdictBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  avgScore: { fontFamily: fonts.extrabold, fontSize: fontSize.lg },
  verdictTitle: { fontFamily: fonts.extrabold, fontSize: fontSize.md },
  verdictReason: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  sexRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  sexBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
  },
  sexBtnText: { fontFamily: fonts.bold, fontSize: fontSize.xs },
  testCard: { padding: 14, gap: 8 },
  testLabel: { fontFamily: fonts.bold, fontSize: fontSize.sm },
  testMeta: { fontFamily: fonts.medium, fontSize: 10, marginTop: 2 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepBtn: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrap: {
    flex: 1,
    height: 42,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  numInput: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    minWidth: 50,
    textAlign: 'center',
  },
  unitTxt: { fontFamily: fonts.semibold, fontSize: fontSize.xs },
  tipText: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 16 },
  refCard: { padding: spacing.md, gap: 8, marginTop: 4 },
  refHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  refTitle: { fontFamily: fonts.bold, fontSize: fontSize.xs, flex: 1 },
  refNote: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 16 },
  refRow: { borderTopWidth: 1, paddingTop: 7, gap: 2 },
  refLabel: { fontFamily: fonts.bold, fontSize: fontSize.xs },
  refVal: { fontFamily: fonts.regular, fontSize: 11 },
  summaryCard: { padding: spacing.md, gap: 8 },
  summaryTitle: { fontFamily: fonts.extrabold, fontSize: fontSize.sm },
  stageCard: { padding: spacing.md, gap: 6 },
  stageOrder: { fontFamily: fonts.bold, fontSize: 10, letterSpacing: 0.7 },
  stageTitle: { fontFamily: fonts.extrabold, fontSize: fontSize.sm },
  stageSummary: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  checkList: { gap: 6, marginTop: 4 },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 10,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  checkText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
});
