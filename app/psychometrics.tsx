import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Brain, Crosshair, ShieldCheck, Sparkles } from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StatBar } from '@/components/ui/StatBar';
import {
  BANCA_PSYCHOMETRIC_PROFILES,
  PSYCHOMETRIC_DISTRACTORS,
} from '@/lib/data/psychometrics';
import {
  getExamQuestionInstitutionFilter,
  getExamShortLabel,
} from '@/lib/examScope';
import { haptics } from '@/services/haptics';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

export default function PsychometricsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const activeExam = useStudyStore((s) => s.activeExam);
  const examLabel = useMemo(() => getExamShortLabel(activeExam), [activeExam]);
  const defaultBanca = activeExam.banca === 'FGV' ? 'FGV' : 'Cebraspe';
  const [selectedBanca, setSelectedBanca] = useState<'Cebraspe' | 'FGV'>(
    defaultBanca
  );
  const [lastExamBanca, setLastExamBanca] = useState(activeExam.banca);
  if (activeExam.banca !== lastExamBanca) {
    setLastExamBanca(activeExam.banca);
    setSelectedBanca(defaultBanca);
  }

  const bancaProfile = useMemo(
    () =>
      BANCA_PSYCHOMETRIC_PROFILES.find((p) => p.banca === selectedBanca) ||
      BANCA_PSYCHOMETRIC_PROFILES[0],
    [selectedBanca]
  );

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader
          title="Engenharia Reversa de Bancas"
          subtitle={`Psicometria • Foco ${examLabel}`}
          showBack
        />

        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.bancaTabs}>
            {(['Cebraspe', 'FGV'] as const).map((banca) => {
              const active = selectedBanca === banca;
              return (
                <Pressable
                  key={banca}
                  onPress={() => {
                    haptics.tapLight();
                    setSelectedBanca(banca);
                  }}
                  style={[
                    styles.bancaChip,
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
                      styles.bancaChipText,
                      { color: active ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {banca}
                    {activeExam.banca === banca ? ' • Ativa' : ''}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Card hero variant="passport" style={styles.heroCard}>
            <View style={styles.rowBetween}>
              <Badge
                label={`${bancaProfile.totalQuestionsMapped.toLocaleString('pt-BR')} itens mapeados`}
                tone="onDark"
                hasDot
              />
              <Text style={styles.effBadge}>
                Discriminação: {bancaProfile.discriminationEfficiency}%
              </Text>
            </View>
            <Text style={styles.heroTitle}>{bancaProfile.title}</Text>
            <Text style={styles.heroTagline}>{bancaProfile.tagline}</Text>
            <Text style={styles.heroBody}>
              {bancaProfile.examinerPsychologicalProfile}
            </Text>

            <View style={styles.antidoteBox}>
              <View style={styles.rowGap}>
                <ShieldCheck size={16} color="#34D399" />
                <Text style={styles.antidoteLabel}>
                  Regra de Ouro do Antídoto ({bancaProfile.banca})
                </Text>
              </View>
              <Text style={styles.antidoteBody}>
                {bancaProfile.antidoteGoldenRule}
              </Text>
            </View>

            <Button
              title={`Treinar Questões ${bancaProfile.banca}`}
              variant="emerald"
              compact
              onPress={() => {
                const inst =
                  bancaProfile.banca === activeExam.banca
                    ? getExamQuestionInstitutionFilter(activeExam)
                    : undefined;
                router.push({
                  pathname: '/simulator',
                  params: {
                    banca: bancaProfile.banca,
                    ...(inst ? { institution: inst } : {}),
                  },
                });
              }}
              icon={<Crosshair size={15} color="#FFFFFF" />}
            />
          </Card>

          <Card elevated style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Distribuição de Armadilhas da {bancaProfile.banca}
            </Text>
            {bancaProfile.distractorDistribution.map((dist) => (
              <StatBar
                key={dist.type}
                label={dist.name}
                value={dist.percentage}
                color={dist.color}
              />
            ))}
          </Card>

          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Os 8 Arquétipos de Distratores
            </Text>
            <Badge label="Catálogo Tático" tone="brand" />
          </View>

          {PSYCHOMETRIC_DISTRACTORS.map((item) => (
            <Card key={item.id} elevated style={styles.distractorCard}>
              <View style={styles.rowBetween}>
                <Badge label={item.bancaSpecialty} tone="brand" />
                <Badge
                  label={`Letalidade ${item.severity}`}
                  tone={
                    item.severity === 'Crítica'
                      ? 'red'
                      : item.severity === 'Alta'
                        ? 'amber'
                        : 'cyan'
                  }
                />
              </View>

              <View style={styles.rowGap}>
                <Brain size={18} color={colors.accentPrimary} />
                <Text
                  style={[styles.distractorTitle, { color: colors.textPrimary }]}
                >
                  {item.name}
                </Text>
              </View>

              <Text
                style={[styles.distractorDesc, { color: colors.textSecondary }]}
              >
                {item.examinerLogic}
              </Text>

              <View
                style={[
                  styles.exampleBox,
                  { backgroundColor: colors.bgElevated },
                ]}
              >
                <Text
                  style={[styles.exampleText, { color: colors.textPrimary }]}
                >
                  Exemplo Real: {item.exampleSnippet}
                </Text>
              </View>

              <View
                style={[
                  styles.strategyBox,
                  { backgroundColor: colors.accentGreenSoft },
                ]}
              >
                <Sparkles size={14} color={colors.accentGreen} />
                <Text
                  style={[styles.strategyText, { color: colors.accentGreen }]}
                >
                  {item.antidoteStrategy}
                </Text>
              </View>
            </Card>
          ))}
        </ScrollView>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 14, paddingBottom: 36 },
  bancaTabs: { flexDirection: 'row', gap: 8 },
  bancaChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  bancaChipText: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  heroCard: { gap: 12 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  effBadge: {
    fontFamily: fonts.extrabold,
    color: '#34D399',
    fontSize: 11,
    fontWeight: '800',
  },
  heroTitle: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: fontSize.lg,
    fontWeight: '800',
  },
  heroTagline: {
    fontFamily: fonts.bold,
    color: '#93C5FD',
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  heroBody: {
    fontFamily: fonts.regular,
    color: '#E2E8F0',
    fontSize: fontSize.xs,
    lineHeight: 19,
  },
  antidoteBox: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.35)',
    borderRadius: radius.md,
    padding: 12,
    gap: 5,
  },
  antidoteLabel: {
    fontFamily: fonts.extrabold,
    color: '#6EE7B7',
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  antidoteBody: {
    fontFamily: fonts.medium,
    color: '#F8FAFC',
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  sectionCard: { gap: 12 },
  sectionTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  distractorCard: { gap: 10 },
  distractorTitle: {
    flex: 1,
    fontFamily: fonts.extrabold,
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  distractorDesc: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  exampleBox: {
    padding: 10,
    borderRadius: radius.sm,
  },
  exampleText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  strategyBox: {
    flexDirection: 'row',
    gap: 8,
    padding: 10,
    borderRadius: radius.md,
  },
  strategyText: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
});
