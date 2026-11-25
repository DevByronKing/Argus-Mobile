import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle2, Trophy } from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import {
  calculateLevelProgress,
  evaluateAchievements,
} from '@/lib/data/achievements';
import type { AchievementCategory, AchievementTier } from '@/lib/types';
import { haptics } from '@/services/haptics';
import { useStudyStore } from '@/store/useStudyStore';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

const TIER_LABEL: Record<
  AchievementTier,
  { label: string; tone: 'amber' | 'cyan' | 'green' | 'brand' }
> = {
  bronze: { label: 'BRONZE', tone: 'amber' },
  silver: { label: 'PRATA', tone: 'cyan' },
  gold: { label: 'OURO', tone: 'green' },
  diamond: { label: 'DIAMANTE', tone: 'brand' },
};

export default function AchievementsScreen() {
  const { colors } = useAppTheme();
  const metrics = useStudyStore((s) => s.metrics);
  const activeExam = useStudyStore((s) => s.activeExam);
  const mistakes = useStudyStore((s) => s.mistakes);
  const discursiveHistory = useStudyStore((s) => s.discursiveHistory);
  const dailyMissions = useStudyStore((s) => s.dailyMissions);

  const [category, setCategory] = useState<AchievementCategory>('todas');

  const achievements = useMemo(
    () =>
      evaluateAchievements({
        metrics,
        activeExam,
        mistakes,
        discursiveHistory,
        dailyMissions,
      }),
    [metrics, activeExam, mistakes, discursiveHistory, dailyMissions]
  );

  const levelInfo = useMemo(
    () =>
      calculateLevelProgress(
        achievements,
        dailyMissions,
        metrics.totalAnswered
      ),
    [achievements, dailyMissions, metrics.totalAnswered]
  );

  const unlockedCount = useMemo(
    () => achievements.filter((a) => a.unlocked).length,
    [achievements]
  );

  const visibleList = useMemo(
    () =>
      category === 'todas'
        ? achievements
        : achievements.filter((a) => a.category === category),
    [achievements, category]
  );

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader
          title="Conquistas & Patente XP"
          subtitle="Gamificação cognitiva sincronizada com sua evolução real"
          showBack
        />

        <ScrollView contentContainerStyle={styles.scroll}>
          <Card hero variant="passport" style={styles.heroCard}>
            <View style={styles.rowBetween}>
              <Badge
                label={`Patente Nível ${levelInfo.level}`}
                tone="onDark"
                hasDot
              />
              <Text style={styles.xpTotal}>{levelInfo.totalXp} XP Total</Text>
            </View>

            <View style={styles.rowBetween}>
              <View style={styles.flex1}>
                <Text style={styles.levelTitle}>{levelInfo.levelTitle}</Text>
                <Text style={styles.levelSub}>
                  {unlockedCount} de {achievements.length} insígnias desbloqueadas
                </Text>
              </View>
              <Trophy size={36} color="#FBBF24" />
            </View>

            <ProgressBar
              value={levelInfo.progressPct}
              color="#34D399"
              trackColor="rgba(255, 255, 255, 0.2)"
              height={9}
            />
            <Text style={styles.xpCaption}>
              {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP para a próxima patente
            </Text>
          </Card>

          <View style={styles.catsRow}>
            {(
              [
                { id: 'todas', label: 'Todas' },
                { id: 'bancas', label: 'Bancas' },
                { id: 'lei_seca', label: 'Lei Seca' },
                { id: 'disciplina', label: 'Disciplina' },
                { id: 'elite', label: 'Elite' },
              ] as const
            ).map((cat) => {
              const active = category === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => {
                    haptics.tapLight();
                    setCategory(cat.id);
                  }}
                  style={[
                    styles.catChip,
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
                      styles.catText,
                      { color: active ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {visibleList.map((ach) => {
            const tierMeta = TIER_LABEL[ach.tier];
            return (
              <Card
                key={ach.id}
                elevated
                active={ach.unlocked}
                style={styles.achCard}
              >
                <View style={styles.achTop}>
                  <View
                    style={[
                      styles.emojiCircle,
                      {
                        backgroundColor: ach.unlocked
                          ? colors.accentGreenSoft
                          : colors.bgElevated,
                      },
                    ]}
                  >
                    <Text style={styles.emoji}>{ach.icon}</Text>
                  </View>
                  <View style={styles.flex1}>
                    <View style={styles.rowBetween}>
                      <Badge label={tierMeta.label} tone={tierMeta.tone} />
                      <Badge
                        label={`+${ach.xpReward} XP`}
                        tone={ach.unlocked ? 'green' : 'neutral'}
                      />
                    </View>
                    <Text
                      style={[styles.achTitle, { color: colors.textPrimary }]}
                    >
                      {ach.title}
                    </Text>
                  </View>
                  {ach.unlocked ? (
                    <CheckCircle2 size={20} color={colors.accentGreen} />
                  ) : null}
                </View>

                <Text
                  style={[styles.achDesc, { color: colors.textSecondary }]}
                >
                  {ach.description}
                </Text>

                <View style={styles.progFooter}>
                  <ProgressBar
                    value={ach.progress}
                    color={
                      ach.unlocked ? colors.accentGreen : colors.accentPrimary
                    }
                    height={6}
                  />
                  <Text style={[styles.progMeta, { color: colors.textMuted }]}>
                    {ach.currentValue}/{ach.targetValue} {ach.unit} (
                    {ach.progress}%)
                  </Text>
                </View>
              </Card>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 12, paddingBottom: 36 },
  heroCard: { gap: 10 },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  flex1: { flex: 1, gap: 3 },
  xpTotal: {
    fontFamily: fonts.extrabold,
    color: '#FCD34D',
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  levelTitle: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: fontSize.xl,
    fontWeight: '800',
  },
  levelSub: {
    fontFamily: fonts.medium,
    color: '#CBD5E1',
    fontSize: fontSize.xs,
  },
  xpCaption: {
    fontFamily: fonts.semibold,
    color: '#BAE6FD',
    fontSize: 11,
  },
  catsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  catChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  catText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  achCard: { gap: 10 },
  achTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  emojiCircle: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 22 },
  achTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.sm,
    fontWeight: '800',
    marginTop: 4,
  },
  achDesc: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  progFooter: { gap: 5 },
  progMeta: {
    fontFamily: fonts.bold,
    fontSize: 11,
    fontWeight: '700',
  },
});
