import React, { useMemo } from 'react';
import {
  Image,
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
  Calendar,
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
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import {
  calculateLevelProgress,
  evaluateAchievements,
} from '@/lib/data/achievements';
import { getGuardianById } from '@/lib/guardians';
import { getDueCards } from '@/lib/sm2';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import {
  GUARDIAN_GRADIENTS,
  fonts,
  fontSize,
  radius,
  useAppTheme,
} from '@/theme/tokens';

export default function HomeTab() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.studentProfile);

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
          {/* Passaporte Cognitivo (Dark Island igual ao Argus Web) */}
          <Card
            hero
            variant="passport"
            gradientColors={GUARDIAN_GRADIENTS[guardian.id]}
            style={styles.passportCard}
          >
            <View style={styles.passportTop}>
              <View style={styles.passportIdentity}>
                <Image source={guardian.image} style={styles.avatar} />
                <View style={styles.flex1}>
                  <View style={styles.badgeRow}>
                    <Badge
                      label="Passaporte Cognitivo"
                      tone="onDark"
                      hasDot
                    />
                    <Pressable
                      onPress={() => router.push('/achievements')}
                      style={styles.xpPill}
                    >
                      <Trophy size={11} color="#FCD34D" />
                      <Text style={styles.xpPillText}>
                        Nv. {levelInfo.level} • {levelInfo.totalXp} XP
                      </Text>
                    </Pressable>
                  </View>
                  <Text style={styles.greeting}>
                    {guardian.emoji} {profile.warName || profile.name}
                  </Text>
                  <Text style={styles.guardianSub}>
                    {guardian.name} • {guardian.archetype}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.examBanner}>
              <View style={styles.examBannerTop}>
                <Text style={styles.examTitle} numberOfLines={1}>
                  {activeExam.title}
                </Text>
                <View style={styles.daysChip}>
                  <Calendar size={12} color="#FCD34D" />
                  <Text style={styles.daysText}>
                    {activeExam.daysRemaining}d
                  </Text>
                </View>
              </View>
              <Text style={styles.examRole}>
                {activeExam.role} • {activeExam.salary}
              </Text>

              <View style={styles.progressBox}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressLabel}>Domínio do Edital</Text>
                  <Text style={styles.progressValue}>{editalMastery}%</Text>
                </View>
                <ProgressBar
                  value={editalMastery}
                  color="#34D399"
                  trackColor="rgba(255, 255, 255, 0.18)"
                />
              </View>
            </View>
          </Card>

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
  passportCard: { gap: 14 },
  passportTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  passportIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  flex1: { flex: 1, gap: 2 },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(251, 191, 36, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(252, 211, 77, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  xpPillText: {
    fontFamily: fonts.extrabold,
    color: '#FDE68A',
    fontSize: 10,
    fontWeight: '800',
  },
  greeting: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: fontSize.lg,
    fontWeight: '800',
    marginTop: 4,
  },
  guardianSub: {
    fontFamily: fonts.medium,
    color: '#E2E8F0',
    fontSize: fontSize.xs,
  },
  examBanner: {
    backgroundColor: 'rgba(2, 6, 23, 0.42)',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    padding: 12,
    gap: 6,
  },
  examBannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  examTitle: {
    flex: 1,
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: fontSize.base,
    fontWeight: '800',
  },
  daysChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(245, 158, 11, 0.22)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  daysText: {
    fontFamily: fonts.extrabold,
    color: '#FCD34D',
    fontSize: 11,
    fontWeight: '800',
  },
  examRole: {
    fontFamily: fonts.medium,
    color: '#CBD5E1',
    fontSize: fontSize.xs,
  },
  progressBox: { gap: 5, marginTop: 4 },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontFamily: fonts.semibold,
    color: '#E2E8F0',
    fontSize: 11,
  },
  progressValue: {
    fontFamily: fonts.extrabold,
    color: '#34D399',
    fontSize: 11,
    fontWeight: '800',
  },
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
