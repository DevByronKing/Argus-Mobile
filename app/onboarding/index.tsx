import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField } from '@/components/ui/InputField';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { StatBar } from '@/components/ui/StatBar';
import { GUARDIAN_ANIMALS, getGuardianById } from '@/lib/guardians';
import {
  BANCAS_LIST,
  CAREER_OPTIONS,
  FOCUS_AREA_OPTIONS,
  HOURS_OPTIONS,
  POPULAR_TARGETS,
  matchPopularTarget,
  sanitizeWarName,
} from '@/lib/onboardingCatalog';
import type { GuardianAnimalId, StudentProfile } from '@/lib/types';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import {
  GUARDIAN_GRADIENTS,
  fonts,
  fontSize,
  radius,
  useAppTheme,
} from '@/theme/tokens';

const TOTAL_STEPS = 5;

export default function OnboardingScreen() {
  const router = useRouter();
  const { colors, isDark, toggleTheme } = useAppTheme();
  const existingProfile = useAuthStore((s) => s.studentProfile);
  const draft = useAuthStore((s) => s.onboardingDraft);
  const saveOnboardingDraft = useAuthStore((s) => s.saveOnboardingDraft);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const selectExamByTitleOrId = useStudyStore((s) => s.selectExamByTitleOrId);

  const [step, setStep] = useState(draft?.step || 1);
  const [fullName, setFullName] = useState(
    draft?.fullName || existingProfile.name || ''
  );
  const [warName, setWarName] = useState(
    draft?.warName || existingProfile.warName || ''
  );
  const [targetCareer, setTargetCareer] = useState<
    StudentProfile['targetCareer']
  >(draft?.targetCareer || existingProfile.targetCareer || 'tribunais');
  const [targetExamTitle, setTargetExamTitle] = useState(
    draft?.targetExamTitle ||
      existingProfile.targetExamTitle ||
      POPULAR_TARGETS[0].title
  );
  const [targetBanca, setTargetBanca] = useState(
    draft?.targetBanca || existingProfile.targetBanca || 'Vunesp'
  );
  const [dailyHoursGoal, setDailyHoursGoal] = useState(
    draft?.dailyHoursGoal || existingProfile.dailyHoursGoal || 4
  );

  const initialFocusList = useMemo(() => {
    if (draft?.focusSubjects && draft.focusSubjects.length > 0) {
      return draft.focusSubjects;
    }
    if (
      existingProfile.focusSubjects &&
      existingProfile.focusSubjects.length > 0
    ) {
      return existingProfile.focusSubjects;
    }
    return [
      draft?.weakSubject ||
        existingProfile.weakSubject ||
        FOCUS_AREA_OPTIONS[0],
    ];
  }, []);

  const [focusSubjects, setFocusSubjects] = useState<string[]>(initialFocusList);
  const [showAllCareers, setShowAllCareers] = useState(false);
  const [guardianId, setGuardianId] = useState<GuardianAnimalId>(
    draft?.guardianAnimalId || existingProfile.guardianAnimalId || 'gaviao'
  );
  const [examSearch, setExamSearch] = useState('');

  useEffect(() => {
    saveOnboardingDraft({
      step,
      fullName,
      warName,
      targetCareer,
      targetExamTitle,
      targetBanca,
      dailyHoursGoal,
      weakSubject: focusSubjects[0] || FOCUS_AREA_OPTIONS[0],
      focusSubjects,
      guardianAnimalId: guardianId,
    });
  }, [
    step,
    fullName,
    warName,
    targetCareer,
    targetExamTitle,
    targetBanca,
    dailyHoursGoal,
    focusSubjects,
    guardianId,
    saveOnboardingDraft,
  ]);

  const matchedPopular = useMemo(
    () => matchPopularTarget(targetExamTitle),
    [targetExamTitle]
  );

  const recommendedGuardianId = matchedPopular?.recommendedGuardian || 'gaviao';
  const selectedGuardian = useMemo(
    () => getGuardianById(guardianId),
    [guardianId]
  );

  const filteredTargets = useMemo(() => {
    const query = examSearch.trim().toLowerCase();
    return POPULAR_TARGETS.filter((t) => {
      if (query.length > 0) {
        return (
          t.title.toLowerCase().includes(query) ||
          t.banca.toLowerCase().includes(query) ||
          t.description.toLowerCase().includes(query)
        );
      }
      if (showAllCareers) return true;
      return t.career === targetCareer;
    });
  }, [examSearch, targetCareer, showAllCareers]);

  const toggleFocusSubject = (area: string) => {
    haptics.tapLight();
    setFocusSubjects((prev) => {
      if (prev.includes(area)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== area);
      }
      return [...prev, area];
    });
  };

  const dailyQuestionsQuota = Math.max(15, Math.round(dailyHoursGoal * 14));

  const goNext = () => {
    haptics.tapMedium();
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
    }
  };

  const goBack = () => {
    haptics.tapLight();
    if (step > 1) {
      setStep((s) => s - 1);
    }
  };

  const handleFinish = () => {
    haptics.notifySuccess();
    const finalName = fullName.trim() || 'Concurseiro(a)';
    const finalWarName =
      sanitizeWarName(warName).trim() || finalName.split(' ')[0];
    const cleanFocus =
      focusSubjects.length > 0 ? focusSubjects : [FOCUS_AREA_OPTIONS[0]];

    const profile: StudentProfile = {
      ...existingProfile,
      name: finalName,
      warName: finalWarName,
      targetCareer,
      targetExamTitle: targetExamTitle.trim() || POPULAR_TARGETS[0].title,
      targetBanca,
      weakSubject: cleanFocus[0],
      focusSubjects: cleanFocus,
      dailyHoursGoal,
      guardianAnimalId: guardianId,
      createdAt: existingProfile.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    completeOnboarding(profile);
    selectExamByTitleOrId(
      matchedPopular?.matchedExamId ||
        profile.targetExamTitle ||
        'exam-sefaz-sp-2026',
      targetBanca
    );
    router.replace('/(tabs)');
  };

  const careerLabel =
    CAREER_OPTIONS.find((c) => c.id === targetCareer)?.label || 'Carreira';

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <View style={styles.topBar}>
          <View style={styles.topRow}>
            {step > 1 ? (
              <Pressable
                onPress={goBack}
                style={[
                  styles.iconBtn,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderStrong,
                  },
                ]}
              >
                <ChevronLeft size={20} color={colors.textPrimary} />
              </Pressable>
            ) : (
              <View style={styles.backPlaceholder} />
            )}

            <Badge
              label={`Anamnese Cognitiva • ${step}/${TOTAL_STEPS}`}
              tone="brand"
              hasDot
            />

            <Pressable
              onPress={() => {
                haptics.tapLight();
                toggleTheme();
              }}
              style={[
                styles.iconBtn,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderStrong,
                },
              ]}
            >
              {isDark ? (
                <Sun size={16} color="#FBBF24" />
              ) : (
                <Moon size={16} color="#2563EB" />
              )}
            </Pressable>
          </View>
          <ProgressBar
            value={(step / TOTAL_STEPS) * 100}
            color={colors.accentPrimary}
            height={6}
          />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {step === 1 && (
            <View style={styles.section}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Identidade do Estudante
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Como o Argus e seu Guardião Cognitivo devem chamar você durante sua preparação.
              </Text>

              <Card elevated style={styles.card}>
                <InputField
                  label="Nome completo"
                  placeholder="Ex: Luiz Henrique Barbosa"
                  value={fullName}
                  onChangeText={setFullName}
                />
                <InputField
                  label="Nome de guerra (apelido de combate)"
                  placeholder="Ex: Gavião, Águia, Delegada Ana"
                  value={warName}
                  onChangeText={(t) => setWarName(sanitizeWarName(t))}
                  helperText="Aparece no seu Passaporte Cognitivo e no painel diário."
                />
              </Card>
            </View>
          )}

          {step === 2 && (
            <View style={styles.section}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Escolha da Carreira
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Selecione sua área principal para carregarmos editais e questões sob medida.
              </Text>

              <View style={styles.grid}>
                {CAREER_OPTIONS.map((career) => {
                  const selected = targetCareer === career.id;
                  return (
                    <Card
                      key={career.id}
                      active={selected}
                      onPress={() => {
                        setTargetCareer(career.id);
                        setShowAllCareers(false);
                        setExamSearch('');
                        const firstMatch = POPULAR_TARGETS.find(
                          (t) => t.career === career.id
                        );
                        if (firstMatch) {
                          setTargetExamTitle(firstMatch.title);
                          setTargetBanca(firstMatch.banca);
                          setGuardianId(firstMatch.recommendedGuardian);
                        }
                      }}
                      style={styles.careerCard}
                    >
                      <Text style={styles.careerEmoji}>{career.emoji}</Text>
                      <Text
                        style={[
                          styles.careerLabel,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {career.label}
                      </Text>
                      <Text
                        style={[styles.careerSub, { color: colors.textMuted }]}
                      >
                        {career.subtitle}
                      </Text>
                    </Card>
                  );
                })}
              </View>
            </View>
          )}

          {step === 3 && (
            <View style={styles.section}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Concurso & Rotina Real
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Exibindo concursos de {showAllCareers ? 'todas as áreas' : careerLabel}. Você também pode importar seu próprio edital depois.
              </Text>

              <InputField
                label="Filtrar concurso ou digitar personalizado"
                placeholder="Buscar (ex: TJ-SP, TRT, PF, SEFAZ, INSS, OAB)..."
                value={examSearch}
                onChangeText={(txt) => {
                  setExamSearch(txt);
                  if (txt.trim().length >= 3) {
                    setTargetExamTitle(txt.trim());
                  }
                }}
              />

              <View style={styles.filterHeaderRow}>
                <Badge
                  label={`${filteredTargets.length} editais disponíveis`}
                  tone="brand"
                />
                <Pressable
                  onPress={() => {
                    haptics.tapLight();
                    setShowAllCareers((v) => !v);
                  }}
                >
                  <Text
                    style={[
                      styles.toggleAllLink,
                      { color: colors.accentPrimary },
                    ]}
                  >
                    {showAllCareers
                      ? `Filtrar só ${careerLabel}`
                      : 'Ver todas as carreiras'}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.listGap}>
                {filteredTargets.map((item) => {
                  const isSelected = targetExamTitle === item.title;
                  return (
                    <Card
                      key={item.title}
                      active={isSelected}
                      onPress={() => {
                        setTargetExamTitle(item.title);
                        setTargetBanca(item.banca);
                        setTargetCareer(item.career);
                        setGuardianId(item.recommendedGuardian);
                      }}
                      style={styles.examOption}
                    >
                      <View style={styles.examHeader}>
                        <Text style={styles.examIcon}>{item.icon}</Text>
                        <View style={styles.flex1}>
                          <Text
                            style={[
                              styles.examTitle,
                              { color: colors.textPrimary },
                            ]}
                          >
                            {item.title}
                          </Text>
                          <Text
                            style={[
                              styles.examMeta,
                              { color: colors.textMuted },
                            ]}
                          >
                            Banca {item.banca} • {item.tag}
                          </Text>
                        </View>
                        {isSelected ? (
                          <Check size={18} color={colors.accentPrimary} />
                        ) : null}
                      </View>
                    </Card>
                  );
                })}
              </View>

              <Text style={[styles.blockTitle, { color: colors.textPrimary }]}>
                Banca principal
              </Text>
              <View style={styles.chipsRow}>
                {BANCAS_LIST.map((b) => {
                  const active = targetBanca === b;
                  return (
                    <Pressable
                      key={b}
                      onPress={() => {
                        haptics.tapLight();
                        setTargetBanca(b);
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
                          {
                            color: active ? '#FFFFFF' : colors.textSecondary,
                          },
                        ]}
                      >
                        {b}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.blockTitle, { color: colors.textPrimary }]}>
                Horas líquidas disponíveis por dia ({dailyHoursGoal}h/dia)
              </Text>
              <View style={styles.chipsRow}>
                {HOURS_OPTIONS.map((h) => {
                  const active = dailyHoursGoal === h;
                  return (
                    <Pressable
                      key={h}
                      onPress={() => {
                        haptics.tapLight();
                        setDailyHoursGoal(h);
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
                      <Clock
                        size={13}
                        color={active ? '#FFFFFF' : colors.textMuted}
                      />
                      <Text
                        style={[
                          styles.chipText,
                          {
                            color: active ? '#FFFFFF' : colors.textSecondary,
                          },
                        ]}
                      >
                        {h}h
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.blockTitle, { color: colors.textPrimary }]}>
                Disciplinas que exigem mais blindagem ({focusSubjects.length}{' '}
                {focusSubjects.length === 1 ? 'selecionada' : 'selecionadas'})
              </Text>
              <Text style={[styles.focusHint, { color: colors.textMuted }]}>
                Toque para selecionar uma ou mais matérias prioritárias no seu ciclo.
              </Text>
              <View style={styles.chipsRow}>
                {FOCUS_AREA_OPTIONS.map((area) => {
                  const active = focusSubjects.includes(area);
                  return (
                    <Pressable
                      key={area}
                      onPress={() => toggleFocusSubject(area)}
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
                      {active ? <Check size={12} color="#FFFFFF" /> : null}
                      <Text
                        style={[
                          styles.chipText,
                          {
                            color: active ? '#FFFFFF' : colors.textSecondary,
                          },
                        ]}
                      >
                        {area}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {step === 4 && (
            <View style={styles.section}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Guardião Cognitivo
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Toque nos avatares abaixo para inspecionar cada arquétipo e escolher seu guardião contra a banca {targetBanca}.
              </Text>

              {/* Faixa horizontal rápida de seleção com 7 Guardiões */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.avatarStrip}
              >
                {GUARDIAN_ANIMALS.map((g) => {
                  const isSelected = guardianId === g.id;
                  const isRec = recommendedGuardianId === g.id;
                  return (
                    <Pressable
                      key={g.id}
                      onPress={() => {
                        haptics.tapLight();
                        setGuardianId(g.id);
                      }}
                      style={[
                        styles.avatarPill,
                        {
                          backgroundColor: isSelected
                            ? colors.accentPrimarySoft
                            : colors.bgSurface,
                          borderColor: isSelected
                            ? colors.accentPrimary
                            : colors.borderStrong,
                        },
                      ]}
                    >
                      <Image source={g.image} style={styles.stripImg} />
                      <Text
                        style={[
                          styles.stripName,
                          {
                            color: isSelected
                              ? colors.accentPrimary
                              : colors.textPrimary,
                          },
                        ]}
                        numberOfLines={1}
                      >
                        {g.name.split(' ')[0]}
                      </Text>
                      {isRec ? (
                        <View style={styles.recDot}>
                          <Text style={styles.recDotText}>IDEAL</Text>
                        </View>
                      ) : null}
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* Palco Hero em Grande Destaque para o Guardião Selecionado */}
              <Card hero variant="passport" style={styles.heroGuardianCard}>
                <LinearGradient
                  colors={GUARDIAN_GRADIENTS[selectedGuardian.id]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.heroPortraitStage}
                >
                  <View style={styles.heroBadgeTop}>
                    <Badge
                      label={selectedGuardian.archetype}
                      tone="onDark"
                      hasDot
                    />
                    {recommendedGuardianId === selectedGuardian.id ? (
                      <Badge
                        label={`Recomendado • ${targetBanca}`}
                        tone="green"
                      />
                    ) : null}
                  </View>

                  <View style={styles.heroPortraitFrame}>
                    <Image
                      source={selectedGuardian.image}
                      style={styles.heroPortraitImg}
                      resizeMode="cover"
                    />
                  </View>

                  <Text style={styles.heroGuardianTitle}>
                    {selectedGuardian.emoji} {selectedGuardian.name}
                  </Text>
                  <Text style={styles.heroGuardianSuper}>
                    {selectedGuardian.superpower}
                  </Text>
                </LinearGradient>

                <Text
                  style={[
                    styles.guardianQuote,
                    { color: '#E2E8F0', textAlign: 'center' },
                  ]}
                >
                  "{selectedGuardian.motto}"
                </Text>

                <View style={styles.statsBox}>
                  <StatBar
                    label="Foco"
                    value={selectedGuardian.stats.foco}
                    color={selectedGuardian.accentColor}
                  />
                  <StatBar
                    label="Velocidade"
                    value={selectedGuardian.stats.velocidade}
                    color="#38BDF8"
                  />
                  <StatBar
                    label="Resiliência"
                    value={selectedGuardian.stats.resiliencia}
                    color="#34D399"
                  />
                  <StatBar
                    label="Estratégia"
                    value={selectedGuardian.stats.estrategia}
                    color="#818CF8"
                  />
                </View>

                <View style={styles.verdictNote}>
                  <ShieldCheck size={18} color="#34D399" />
                  <Text style={styles.verdictText}>
                    {selectedGuardian.bonus}
                  </Text>
                </View>
              </Card>
            </View>
          )}

          {step === 5 && (
            <View style={styles.section}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Passaporte Cognitivo
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Seu ecossistema foi calibrado para {targetExamTitle}.
              </Text>

              <Card
                hero
                variant="passport"
                gradientColors={GUARDIAN_GRADIENTS[selectedGuardian.id]}
                style={styles.passportCard}
              >
                <View style={styles.passportHeader}>
                  <Image
                    source={selectedGuardian.image}
                    style={styles.passportImg}
                  />
                  <View style={styles.flex1}>
                    <Badge
                      label="PASSAPORTE COGNITIVO ATIVO"
                      tone="onDark"
                      hasDot
                    />
                    <Text style={styles.passportWarName}>
                      {selectedGuardian.emoji}{' '}
                      {warName.trim() || fullName.trim() || 'Guerreiro(a)'}
                    </Text>
                    <Text style={styles.passportRole}>
                      {selectedGuardian.name} • {selectedGuardian.archetype}
                    </Text>
                  </View>
                </View>

                <View style={styles.passportGrid}>
                  <View style={styles.passportMetric}>
                    <Text style={styles.metricLabel}>Concurso Alvo</Text>
                    <Text style={styles.metricValue} numberOfLines={2}>
                      {targetExamTitle}
                    </Text>
                  </View>
                  <View style={styles.passportMetric}>
                    <Text style={styles.metricLabel}>Banca & Cota</Text>
                    <Text style={styles.metricValue}>
                      {targetBanca} • {dailyQuestionsQuota} q/dia
                    </Text>
                  </View>
                  <View style={styles.passportMetric}>
                    <Text style={styles.metricLabel}>Meta Diária</Text>
                    <Text style={styles.metricValue}>
                      {dailyHoursGoal}h líquidas
                    </Text>
                  </View>
                  <View style={styles.passportMetric}>
                    <Text style={styles.metricLabel}>Blindagem Ativa</Text>
                    <Text style={styles.metricValue} numberOfLines={2}>
                      {focusSubjects.join(', ')}
                    </Text>
                  </View>
                </View>

                <View style={styles.verdictNote}>
                  <ShieldCheck size={18} color="#34D399" />
                  <Text style={styles.verdictText}>
                    {selectedGuardian.bonus}
                  </Text>
                </View>
              </Card>
            </View>
          )}
        </ScrollView>

        <View
          style={[
            styles.bottomBar,
            {
              borderTopColor: colors.borderSubtle,
              backgroundColor: colors.bgSurface,
            },
          ]}
        >
          {step < TOTAL_STEPS ? (
            <Button
              title="Continuar"
              onPress={goNext}
              icon={<ChevronRight size={18} color="#FFFFFF" />}
            />
          ) : (
            <Button
              title="Entrar na Plataforma Argus"
              variant="success"
              onPress={handleFinish}
              icon={<Sparkles size={18} color="#FFFFFF" />}
            />
          )}
        </View>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8, gap: 10 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 35,
    height: 35,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backPlaceholder: { width: 35, height: 35 },
  scroll: { padding: 16, paddingBottom: 32 },
  section: { gap: 14 },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xxl,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  card: { gap: 14 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  careerCard: {
    width: '48%',
    gap: 6,
  },
  careerEmoji: { fontSize: 26 },
  careerLabel: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  careerSub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
  },
  filterHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  toggleAllLink: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xs,
    fontWeight: '800',
  },
  listGap: { gap: 10 },
  examOption: { padding: 14 },
  examHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  examIcon: { fontSize: 24 },
  flex1: { flex: 1 },
  examTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  examMeta: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  blockTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
    marginTop: 6,
  },
  focusHint: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    marginTop: -6,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  avatarStrip: {
    gap: 10,
    paddingVertical: 2,
  },
  avatarPill: {
    width: 82,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    alignItems: 'center',
    gap: 5,
    position: 'relative',
  },
  stripImg: {
    width: 52,
    height: 52,
    borderRadius: 14,
  },
  stripName: {
    fontFamily: fonts.bold,
    fontSize: 11,
    fontWeight: '700',
  },
  recDot: {
    position: 'absolute',
    top: -4,
    right: -2,
    backgroundColor: '#059669',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
  },
  recDotText: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '800',
  },
  heroGuardianCard: {
    gap: 14,
  },
  heroPortraitStage: {
    borderRadius: radius.lg,
    padding: 16,
    alignItems: 'center',
    gap: 10,
  },
  heroBadgeTop: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  heroPortraitFrame: {
    width: 196,
    height: 196,
    borderRadius: 32,
    borderWidth: 2.5,
    borderColor: 'rgba(255, 255, 255, 0.55)',
    overflow: 'hidden',
    backgroundColor: 'rgba(2, 6, 23, 0.4)',
    marginVertical: 4,
  },
  heroPortraitImg: {
    width: '100%',
    height: '100%',
  },
  heroGuardianTitle: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: fontSize.xxl,
    fontWeight: '800',
    textAlign: 'center',
  },
  heroGuardianSuper: {
    fontFamily: fonts.semibold,
    color: '#E0F2FE',
    fontSize: fontSize.xs,
    textAlign: 'center',
  },
  guardianQuote: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    fontStyle: 'italic',
  },
  statsBox: { gap: 8 },
  passportCard: { gap: 16 },
  passportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  passportImg: {
    width: 72,
    height: 72,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  passportWarName: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: fontSize.xl,
    fontWeight: '800',
    marginTop: 6,
  },
  passportRole: {
    fontFamily: fonts.medium,
    color: '#E2E8F0',
    fontSize: fontSize.sm,
  },
  passportGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  passportMetric: {
    width: '48%',
    backgroundColor: 'rgba(2, 6, 23, 0.42)',
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    gap: 4,
  },
  metricLabel: {
    fontFamily: fonts.medium,
    color: '#CBD5E1',
    fontSize: fontSize.xs,
  },
  metricValue: {
    fontFamily: fonts.bold,
    color: '#FFFFFF',
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  verdictNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.35)',
    padding: 12,
    borderRadius: radius.md,
  },
  verdictText: {
    flex: 1,
    fontFamily: fonts.bold,
    color: '#ECFDF5',
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  bottomBar: {
    padding: 16,
    borderTopWidth: 1,
  },
});
