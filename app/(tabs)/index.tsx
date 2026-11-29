import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Award,
  BookOpen,
  Crosshair,
  Feather,
  Flame,
  Layers,
  Radar,
  ShieldAlert,
  Timer,
  Trophy,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { ArgusTopBar } from '@/components/ArgusTopBar';
import { GoogleAIEngineBadge } from '@/components/GoogleAIEngineBadge';
import { HomeGuardianShowcase } from '@/components/HomeGuardianShowcase';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import {
  calculateLevelProgress,
  evaluateAchievements,
} from '@/lib/data/achievements';
import { getGuardianById } from '@/lib/guardians';
import { matchPopularTarget } from '@/lib/onboardingCatalog';
import { getDueCards } from '@/lib/sm2';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import {
  fonts,
  fontSize,
  radius,
  useAppTheme,
} from '@/theme/tokens';

export default function HomeTab() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.studentProfile);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const activeExam = useStudyStore((s) => s.activeExam);
  const metrics = useStudyStore((s) => s.metrics);
  const flashcards = useStudyStore((s) => s.flashcards);
  const mistakes = useStudyStore((s) => s.mistakes);
  const discursiveHistory = useStudyStore((s) => s.discursiveHistory);
  const dailyMissions = useStudyStore((s) => s.dailyMissions);

  const guardian = useMemo(
    () => getGuardianById(profile.guardianAnimalId),
    [profile.guardianAnimalId]
  );

  const recommendedGuardianId = useMemo(
    () => matchPopularTarget(profile.targetExamTitle)?.recommendedGuardian || guardian.id,
    [profile.targetExamTitle, guardian.id]
  );

  const dueFlashcardsCount = useMemo(
    () => getDueCards(flashcards).length,
    [flashcards]
  );

  const pendingMistakesCount = useMemo(
    () => mistakes.filter((m) => !m.isOvercome).length,
    [mistakes]
  );

  const editalMastery = useMemo(() => {
    const topics = activeExam.subjects.flatMap((s) => s.topics);
    if (topics.length === 0) return 0;
    const dominated = topics.filter((t) => t.status === 'Dominado').length;
    return Math.round((dominated / topics.length) * 100);
  }, [activeExam]);

  const levelInfo = useMemo(() => {
    const achs = evaluateAchievements({
      metrics,
      activeExam,
      mistakes,
      discursiveHistory,
      dailyMissions,
    });
    return calculateLevelProgress(achs, dailyMissions, metrics.totalAnswered);
  }, [metrics, activeExam, mistakes, discursiveHistory, dailyMissions]);

  const quickActions = [
    {
      title: 'Simulador',
      sub: 'Questões + Tesoura',
      icon: Crosshair,
      color: colors.accentPrimary,
      bg: colors.accentPrimarySoft,
      route: '/simulator',
    },
    {
      title: 'Simulados',
      sub: 'Cebraspe 1x1, FGV & Ao Vivo',
      icon: Timer,
      color: colors.accentAmber,
      bg: colors.accentAmberSoft,
      route: '/mock-exam',
    },
    {
      title: 'Memorização',
      sub: `${dueFlashcardsCount} cartões hoje`,
      icon: Layers,
      color: colors.accentCyan,
      bg: colors.accentCyanSoft,
      route: '/flashcards',
    },
    {
      title: 'Meus Erros',
      sub: `${pendingMistakesCount} para revanche`,
      icon: ShieldAlert,
      color: colors.accentRed,
      bg: colors.accentRedSoft,
      route: '/mistakes',
    },
    {
      title: 'Resumos',
      sub: 'Direto ao ponto e macetes',
      icon: BookOpen,
      color: colors.accentIndigo,
      bg: colors.accentIndigoSoft,
      route: '/summaries',
    },
    {
      title: 'Redação & Peças',
      sub: 'Correção com IA',
      icon: Feather,
      color: colors.accentGreen,
      bg: colors.accentGreenSoft,
      route: '/discursive',
    },
    {
      title: 'Concursos Abertos',
      sub: 'Radar nacional & TRTs',
      icon: Radar,
      color: colors.accentPrimary,
      bg: colors.accentPrimarySoft,
      route: '/radar',
    },
    {
      title: 'Conquistas XP',
      sub: `Nível ${levelInfo.level} • ${levelInfo.totalXp} XP`,
      icon: Trophy,
      color: colors.accentAmber,
      bg: colors.accentAmberSoft,
      route: '/achievements',
    },
  ];

  const resolveMissionRoute = (actionTab?: string) => {
    if (!actionTab) return;
    if (actionTab === 'study' || actionTab === 'vademecum') {
      router.push('/(tabs)/study');
      return;
    }
    if (actionTab === 'questions' || actionTab === 'simulator') {
      router.push('/simulator');
      return;
    }
    if (actionTab === 'discursivas' || actionTab === 'discursive') {
      router.push('/discursive');
      return;
    }
    if (actionTab === 'flashcards') {
      router.push('/flashcards');
      return;
    }
    router.push(`/${actionTab}` as any);
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ArgusTopBar showExamContext />

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Passaporte Cognitivo (Palco Cinematográfico Obsidian) */}
          <HomeGuardianShowcase
            guardian={guardian}
            recommendedId={recommendedGuardianId}
            warName={profile.warName || profile.name}
            level={levelInfo.level}
            totalXp={levelInfo.totalXp}
            examTitle={activeExam.title}
            examRole={activeExam.role}
            examSalary={activeExam.salary}
            daysRemaining={activeExam.daysRemaining}
            editalMastery={editalMastery}
            onSelectGuardian={(id) => {
              haptics.tapLight();
              updateProfile({ guardianAnimalId: id });
            }}
            onPressAchievements={() => router.push('/achievements')}
            onPressExamBanner={() => router.push('/(tabs)/study')}
          />

          <GoogleAIEngineBadge variant="hero" />

          {/* KPIs de Alta Performance */}
          <View style={styles.metricsGrid}>
            <Card
              style={styles.metricCard}
              onPress={() => router.push('/analytics')}
            >
              <View style={styles.metricRow}>
                <Award size={16} color={colors.accentGreen} />
                <Text
                  style={[styles.metricTitle, { color: colors.textMuted }]}
                >
                  Precisão Líquida
                </Text>
              </View>
              <Text
                style={[styles.metricNum, { color: colors.accentGreen }]}
              >
                {metrics.globalAccuracy}%
              </Text>
              <Text style={[styles.metricFoot, { color: colors.textMuted }]}>
                {metrics.totalCorrect}/{metrics.totalAnswered} acertos
              </Text>
            </Card>

            <Card
              style={styles.metricCard}
              onPress={() => router.push('/achievements')}
            >
              <View style={styles.metricRow}>
                <Flame size={16} color={colors.accentAmber} />
                <Text
                  style={[styles.metricTitle, { color: colors.textMuted }]}
                >
                  Constância
                </Text>
              </View>
              <Text
                style={[styles.metricNum, { color: colors.accentAmber }]}
              >
                {metrics.streakDays}d
              </Text>
              <Text style={[styles.metricFoot, { color: colors.textMuted }]}>
                {metrics.totalStudyMinutes || 0} min acumulados
              </Text>
            </Card>

            <Card
              style={styles.metricCard}
              onPress={() => router.push('/flashcards')}
            >
              <View style={styles.metricRow}>
                <Layers size={16} color={colors.accentPrimary} />
                <Text
                  style={[styles.metricTitle, { color: colors.textMuted }]}
                >
                  Memorização SM-2
                </Text>
              </View>
              <Text
                style={[styles.metricNum, { color: colors.accentPrimary }]}
              >
                {dueFlashcardsCount}
              </Text>
              <Text style={[styles.metricFoot, { color: colors.textMuted }]}>
                vencem hoje (offline)
              </Text>
            </Card>

            <Card
              style={styles.metricCard}
              onPress={() => router.push('/mistakes')}
            >
              <View style={styles.metricRow}>
                <ShieldAlert size={16} color={colors.accentRed} />
                <Text
                  style={[styles.metricTitle, { color: colors.textMuted }]}
                >
                  Modo Revanche
                </Text>
              </View>
              <Text style={[styles.metricNum, { color: colors.accentRed }]}>
                {pendingMistakesCount}
              </Text>
              <Text style={[styles.metricFoot, { color: colors.textMuted }]}>
                pontos cegos ativos
              </Text>
            </Card>
          </View>

          <View style={styles.sectionHeader}>
            <View style={styles.accentBarRow}>
              <View
                style={[
                  styles.sectionBar,
                  { backgroundColor: colors.accentPrimary },
                ]}
              />
              <Text
                style={[styles.sectionTitle, { color: colors.textPrimary }]}
              >
                Os 4 Pilares da Aprovação
              </Text>
            </View>
            <Badge label="Ecossistema Argus" tone="brand" />
          </View>

          <View style={styles.quickGrid}>
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.title}
                  onPress={() => router.push(item.route as any)}
                  style={styles.quickCard}
                >
                  <View
                    style={[styles.iconWrap, { backgroundColor: item.bg }]}
                  >
                    <Icon size={20} color={item.color} />
                  </View>
                  <Text
                    style={[styles.quickTitle, { color: colors.textPrimary }]}
                  >
                    {item.title}
                  </Text>
                  <Text
                    style={[styles.quickSub, { color: colors.textMuted }]}
                  >
                    {item.sub}
                  </Text>
                </Card>
              );
            })}
          </View>

          <View style={styles.sectionHeader}>
            <View style={styles.accentBarRow}>
              <View
                style={[
                  styles.sectionBar,
                  { backgroundColor: colors.accentGreen },
                ]}
              />
              <Text
                style={[styles.sectionTitle, { color: colors.textPrimary }]}
              >
                Missões Cognitivas de Hoje
              </Text>
            </View>
            <Badge label="XP Diário" tone="green" />
          </View>

          <View style={styles.missionsList}>
            {dailyMissions.map((mission) => {
              const pct = Math.round((mission.current / mission.target) * 100);
              return (
                <Card
                  key={mission.id}
                  onPress={() => resolveMissionRoute(mission.actionTab)}
                  style={styles.missionCard}
                >
                  <View style={styles.missionTop}>
                    <Badge
                      label={
                        mission.completed
                          ? 'CONCLUÍDA'
                          : `+${mission.xpReward} XP`
                      }
                      tone={mission.completed ? 'green' : 'brand'}
                    />
                    <Text
                      style={[
                        styles.missionCounter,
                        { color: colors.textMuted },
                      ]}
                    >
                      {mission.current}/{mission.target}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.missionTitle,
                      { color: colors.textPrimary },
                    ]}
                  >
                    {mission.title}
                  </Text>
                  <ProgressBar
                    value={pct}
                    color={
                      mission.completed
                        ? colors.accentGreen
                        : colors.accentPrimary
                    }
                    height={6}
                  />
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
  scroll: { padding: 16, gap: 18, paddingBottom: 24 },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metricCard: {
    width: '48%',
    gap: 5,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metricTitle: {
    fontFamily: fonts.bold,
    fontSize: 11,
    fontWeight: '700',
  },
  metricNum: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xxl,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  metricFoot: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accentBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionBar: {
    width: 4,
    height: 18,
    borderRadius: 2,
  },
  sectionTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickCard: {
    width: '48%',
    gap: 7,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  quickSub: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  missionsList: { gap: 10 },
  missionCard: { gap: 8 },
  missionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  missionCounter: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  missionTitle: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
});
