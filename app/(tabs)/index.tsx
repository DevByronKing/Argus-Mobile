import React, { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Activity,
  Award,
  BookOpen,
  Compass,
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
import { Card } from '@/components/ui/Card';
import {
  calculateLevelProgress,
  evaluateAchievements,
} from '@/lib/data/achievements';
import { getGuardianById } from '@/lib/guardians';
import {
  flashcardMatchesExam,
  getExamFamily,
  getExamShortLabel,
  mistakeMatchesExam,
  mockExamMatchesExam,
} from '@/lib/examScope';
import { MOCK_FULL_EXAMS } from '@/lib/data/mockExams';
import { matchPopularTarget } from '@/lib/onboardingCatalog';
import { getDueCards } from '@/lib/sm2';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import {
  fonts,
  fontSize,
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

  const examFamily = useMemo(() => getExamFamily(activeExam), [activeExam]);
  const examLabel = useMemo(() => getExamShortLabel(activeExam), [activeExam]);

  const guardian = useMemo(
    () => getGuardianById(profile.guardianAnimalId),
    [profile.guardianAnimalId]
  );

  const recommendedGuardianId = useMemo(
    () => matchPopularTarget(profile.targetExamTitle)?.recommendedGuardian || guardian.id,
    [profile.targetExamTitle, guardian.id]
  );

  const dueFlashcardsCount = useMemo(
    () =>
      getDueCards(flashcards.filter((c) => flashcardMatchesExam(c, activeExam)))
        .length,
    [flashcards, activeExam]
  );

  const pendingMistakesCount = useMemo(
    () =>
      mistakes.filter((m) => !m.isOvercome && mistakeMatchesExam(m, activeExam))
        .length,
    [mistakes, activeExam]
  );

  const scopedMocksCount = useMemo(
    () => MOCK_FULL_EXAMS.filter((m) => mockExamMatchesExam(m, activeExam)).length,
    [activeExam]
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
      sub: `${examLabel} • ${activeExam.banca}`,
      icon: Crosshair,
      color: colors.accentPrimary,
      bg: colors.accentPrimarySoft,
      route: '/simulator',
    },
    {
      title: 'Simulados',
      sub:
        scopedMocksCount > 0
          ? `${scopedMocksCount} caderno${scopedMocksCount > 1 ? 's' : ''} • ${activeExam.banca}`
          : `Cronometrado • ${activeExam.banca}`,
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
      sub: `Direto ao ponto • ${examLabel}`,
      icon: BookOpen,
      color: colors.accentIndigo,
      bg: colors.accentIndigoSoft,
      route: '/summaries',
    },
    {
      title: 'Redação & Peças',
      sub: `Correção ${activeExam.banca}`,
      icon: Feather,
      color: colors.accentGreen,
      bg: colors.accentGreenSoft,
      route: '/discursive',
    },
    {
      title: 'Concursos Abertos',
      sub: 'PRF, BACEN & EBSERH',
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
    {
      title: 'Trilha Guiada',
      sub: `4 fases • ${examLabel}`,
      icon: Compass,
      color: colors.accentCyan,
      bg: colors.accentCyanSoft,
      route: '/guided-plan',
    },
    {
      title: examFamily === 'prf' ? 'TAF & Etapas PRF' : `Etapas ${examLabel}`,
      sub:
        examFamily === 'prf'
          ? '5 testes + etapas PRF'
          : examFamily === 'bacen'
            ? 'Títulos, Sindicância & PROCAP'
            : 'Títulos, cotas & CLT',
      icon: Activity,
      color: colors.accentRed,
      bg: colors.accentRedSoft,
      route: '/exam-stages',
    },
  ];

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
                cartões para hoje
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
                  Revanche
                </Text>
              </View>
              <Text style={[styles.metricNum, { color: colors.accentRed }]}>
                {pendingMistakesCount}
              </Text>
              <Text style={[styles.metricFoot, { color: colors.textMuted }]}>
                erros p/ revisar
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
                Acesso Rápido
              </Text>
            </View>
          </View>

          <View style={styles.quickGrid}>
            {quickActions.slice(0, 4).map((item) => {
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

          <View style={{ paddingTop: 4, alignItems: 'center', opacity: 0.82 }}>
            <GoogleAIEngineBadge variant="compact" />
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
