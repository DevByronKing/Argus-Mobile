import React, { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Brain,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crosshair,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingUp,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import {
  GuardianCinematicStage,
  GuardianThumbDock,
} from '@/components/GuardianCinematicStage';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField } from '@/components/ui/InputField';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { getGuardianById } from '@/lib/guardians';
import {
  BANCAS_LIST,
  CAREER_OPTIONS,
  FOCUS_AREA_OPTIONS,
  HOURS_OPTIONS,
  PAIN_POINT_OPTIONS,
  POPULAR_TARGETS,
  getPainPointMeta,
  matchPopularTarget,
  sanitizeWarName,
} from '@/lib/onboardingCatalog';
import type {
  GuardianAnimalId,
  StudentGender,
  StudentProfile,
  StudyPainPointId,
} from '@/lib/types';
import { haptics } from '@/services/haptics';
import { useAuthStore } from '@/store/useAuthStore';
import { useStudyStore } from '@/store/useStudyStore';
import { ARGUS_BRAND } from '@/theme/brand';
import {
  fonts,
  fontSize,
  radius,
  useAppTheme,
} from '@/theme/tokens';

const TOTAL_STEPS = 5;

const GENDER_OPTIONS: { id: StudentGender; label: string }[] = [
  { id: 'masculino', label: 'Masculino' },
  { id: 'feminino', label: 'Feminino' },
  { id: 'outro', label: 'Outro' },
  { id: 'prefiro_nao_informar', label: 'Prefiro não informar' },
];

const FOCUSED_CAREER_IDS = new Set(['policial', 'controle', 'saude']);

function renderPainIcon(id: StudyPainPointId, color: string) {
  switch (id) {
    case 'pegadinhas':
      return <Crosshair size={18} color={color} />;
    case 'esquecimento':
      return <Brain size={18} color={color} />;
    case 'tempo':
      return <Clock size={18} color={color} />;
    case 'estagnado':
      return <TrendingUp size={18} color={color} />;
  }
}

export default function OnboardingScreen() {
  const router = useRouter();
  const { colors, isDark, toggleTheme } = useAppTheme();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasActivePlan = useAuthStore((s) => s.hasActivePlan);
  const existingProfile = useAuthStore((s) => s.studentProfile);
  const draft = useAuthStore((s) => s.onboardingDraft);
  const saveOnboardingDraft = useAuthStore((s) => s.saveOnboardingDraft);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const enterDemoMode = useAuthStore((s) => s.enterDemoMode);
  const selectExamByTitleOrId = useStudyStore((s) => s.selectExamByTitleOrId);

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [step, setStep] = useState(
    Math.min(TOTAL_STEPS, Math.max(1, draft?.step || 1))
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [step]);
  const [mainPainPoint, setMainPainPoint] = useState<StudyPainPointId>(
    draft?.mainPainPoint || existingProfile.mainPainPoint || 'pegadinhas'
  );
  const [fullName, setFullName] = useState(() => {
    const raw = draft?.fullName || existingProfile.name || '';
    return raw === 'Concurseiro(a)' ? '' : raw;
  });
  const [warName, setWarName] = useState(
    draft?.warName || existingProfile.warName || ''
  );
  const [ageInput, setAgeInput] = useState(() => {
    const val = draft?.age ?? existingProfile.age;
    return typeof val === 'number' && val > 0 ? String(val) : '';
  });
  const [gender, setGender] = useState<StudentGender | undefined>(
    draft?.gender ?? existingProfile.gender
  );
  const [step2Error, setStep2Error] = useState<string | null>(null);
  const [targetCareer, setTargetCareer] = useState<
    StudentProfile['targetCareer']
  >(() => {
    const candidate = draft?.targetCareer || existingProfile.targetCareer;
    return candidate && FOCUSED_CAREER_IDS.has(candidate)
      ? candidate
      : 'policial';
  });
  const [targetExamTitle, setTargetExamTitle] = useState(
    draft?.targetExamTitle ||
      (existingProfile.targetExamTitle &&
      /(prf|bacen|banco central|ebserh)/i.test(existingProfile.targetExamTitle)
        ? existingProfile.targetExamTitle
        : POPULAR_TARGETS[0].title)
  );
  const [targetBanca, setTargetBanca] = useState(
    draft?.targetBanca || existingProfile.targetBanca || 'Cebraspe'
  );
  const [dailyHoursGoal, setDailyHoursGoal] = useState(
    draft?.dailyHoursGoal || existingProfile.dailyHoursGoal || 4
  );

  const [focusSubjects, setFocusSubjects] = useState<string[]>(() => {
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
  });
  const [showAllCareers, setShowAllCareers] = useState(false);
  const [guardianId, setGuardianId] = useState<GuardianAnimalId>(
    draft?.guardianAnimalId || existingProfile.guardianAnimalId || 'lobo'
  );
  const [examSearch, setExamSearch] = useState('');
  const [commitmentSigned, setCommitmentSigned] = useState<boolean>(
    Boolean(draft?.commitmentSigned || existingProfile.commitmentSignedAt)
  );

  useEffect(() => {
    const parsedAge = Number(ageInput);
    saveOnboardingDraft({
      step,
      fullName,
      warName,
      age:
        Number.isInteger(parsedAge) && parsedAge >= 14 && parsedAge <= 99
          ? parsedAge
          : undefined,
      gender,
      targetCareer,
      targetExamTitle,
      targetBanca,
      dailyHoursGoal,
      weakSubject: focusSubjects[0] || FOCUS_AREA_OPTIONS[0],
      focusSubjects,
      guardianAnimalId: guardianId,
      mainPainPoint,
      commitmentSigned,
    });
  }, [
    step,
    fullName,
    warName,
    ageInput,
    gender,
    targetCareer,
    targetExamTitle,
    targetBanca,
    dailyHoursGoal,
    focusSubjects,
    guardianId,
    mainPainPoint,
    commitmentSigned,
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
  const painMeta = useMemo(
    () => getPainPointMeta(mainPainPoint),
    [mainPainPoint]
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
  const weeklyHours = dailyHoursGoal * 7;

  const goNext = () => {
    if (step === 2) {
      const cleanName = fullName.trim();
      const parsedAge = Number(ageInput);
      if (cleanName.length < 2) {
        setStep2Error('Informe seu nome (mínimo de 2 letras) para continuar.');
        haptics.notifyWarning();
        return;
      }
      if (!Number.isInteger(parsedAge) || parsedAge < 14 || parsedAge > 99) {
        setStep2Error('Informe uma idade válida entre 14 e 99 anos.');
        haptics.notifyWarning();
        return;
      }
      if (!gender) {
        setStep2Error('Selecione uma opção de gênero para personalizar seu perfil.');
        haptics.notifyWarning();
        return;
      }
      setStep2Error(null);
    }
    haptics.tapMedium();
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
    }
  };

  const goBack = () => {
    haptics.tapLight();
    setStep2Error(null);
    if (step > 1) {
      setStep((s) => s - 1);
    }
  };

  const handleFinish = () => {
    if (!commitmentSigned) {
      setCommitmentSigned(true);
      haptics.notifySuccess();
    } else {
      haptics.notifySuccess();
    }

    const finalName = fullName.trim() || 'Concurseiro(a)';
    const finalWarName =
      sanitizeWarName(warName).trim() || finalName.split(' ')[0];
    const parsedAge = Number(ageInput);
    const cleanFocus =
      focusSubjects.length > 0 ? focusSubjects : [FOCUS_AREA_OPTIONS[0]];
    const nowIso = new Date().toISOString();

    const profile: StudentProfile = {
      ...existingProfile,
      name: finalName,
      warName: finalWarName,
      age:
        Number.isInteger(parsedAge) && parsedAge >= 14 && parsedAge <= 99
          ? parsedAge
          : existingProfile.age,
      gender: gender ?? existingProfile.gender,
      targetCareer,
      targetExamTitle: targetExamTitle.trim() || POPULAR_TARGETS[0].title,
      targetBanca,
      weakSubject: cleanFocus[0],
      focusSubjects: cleanFocus,
      dailyHoursGoal,
      guardianAnimalId: guardianId,
      mainPainPoint,
      commitmentSignedAt: nowIso,
      createdAt: existingProfile.createdAt || nowIso,
      updatedAt: nowIso,
    };

    if (!isAuthenticated) {
      enterDemoMode();
    }

    completeOnboarding(profile);
    selectExamByTitleOrId(
      matchedPopular?.matchedExamId ||
        profile.targetExamTitle ||
        'exam-prf-2027',
      targetBanca
    );

    if (hasActivePlan) {
      router.replace('/(tabs)');
    } else {
      router.replace('/upgrade?source=onboarding');
    }
  };

  const careerLabel =
    CAREER_OPTIONS.find((c) => c.id === targetCareer)?.label || 'Carreira';
  // Mantém o tema atual do usuário (claro/escuro) sem piscar a tela inteira para preto na etapa 4
  const isCinematicStep = false;

  const content = (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <View style={styles.topRow}>
          {step > 1 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Voltar etapa"
              hitSlop={8}
              onPress={goBack}
              style={[
                styles.iconBtn,
                isCinematicStep
                  ? styles.cinematicIconBtn
                  : {
                      backgroundColor: colors.bgSurface,
                      borderColor: colors.borderStrong,
                    },
              ]}
            >
              <ChevronLeft
                size={20}
                color={isCinematicStep ? '#FFFFFF' : colors.textPrimary}
              />
            </Pressable>
          ) : !isAuthenticated ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Já tenho conta, ir para login"
              hitSlop={8}
              onPress={() => {
                haptics.tapLight();
                router.push('/(auth)/login');
              }}
              style={[
                styles.loginPill,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderStrong,
                },
              ]}
            >
              <Text
                style={[styles.loginPillText, { color: colors.accentPrimary }]}
              >
                Já tenho conta
              </Text>
            </Pressable>
          ) : (
            <View style={styles.backPlaceholder} />
          )}

          <Badge
            label={`Anamnese • ${step}/${TOTAL_STEPS}`}
            tone={isCinematicStep ? 'onDark' : 'brand'}
            hasDot
          />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'
            }
            hitSlop={8}
            onPress={() => {
              haptics.tapLight();
              toggleTheme();
            }}
            style={[
              styles.iconBtn,
              isCinematicStep
                ? styles.cinematicIconBtn
                : {
                    backgroundColor: colors.bgSurface,
                    borderColor: colors.borderStrong,
                  },
            ]}
          >
            {isDark || isCinematicStep ? (
              <Sun
                size={16}
                color={isCinematicStep ? ARGUS_BRAND.colors.cyan : '#FBBF24'}
              />
            ) : (
              <Moon size={16} color="#2563EB" />
            )}
          </Pressable>
        </View>
        <ProgressBar
          value={(step / TOTAL_STEPS) * 100}
          color={
            isCinematicStep ? selectedGuardian.accentColor : colors.accentPrimary
          }
          trackColor={
            isCinematicStep ? 'rgba(255, 255, 255, 0.14)' : undefined
          }
          height={6}
        />
      </View>

      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* PASSO 1: DOR PRINCIPAL (ALTA CONSCIÊNCIA & ZERO FRICÇÃO) */}
          {step === 1 && (
            <View style={styles.section}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                O que mais trava sua nota hoje?
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Escolha seu maior obstáculo atual para o Argus calibrar seu ciclo e seu plano de blindagem.
              </Text>

              <View style={styles.listGap}>
                {PAIN_POINT_OPTIONS.map((option) => {
                  const selected = mainPainPoint === option.id;
                  return (
                    <Card
                      key={option.id}
                      active={selected}
                      onPress={() => {
                        haptics.tapLight();
                        setMainPainPoint(option.id);
                      }}
                      style={styles.painCard}
                    >
                      <View style={styles.painRow}>
                        <View
                          style={[
                            styles.painIconWrap,
                            {
                              backgroundColor: selected
                                ? colors.accentPrimary
                                : colors.accentPrimarySoft,
                            },
                          ]}
                        >
                          {renderPainIcon(
                            option.id,
                            selected ? '#FFFFFF' : colors.accentPrimary
                          )}
                        </View>
                        <View style={styles.flex1}>
                          <Text
                            style={[
                              styles.painTitle,
                              { color: colors.textPrimary },
                            ]}
                          >
                            {option.title}
                          </Text>
                          <Text
                            style={[
                              styles.painSub,
                              { color: colors.textSecondary },
                            ]}
                          >
                            {option.subtitle}
                          </Text>
                        </View>
                        {selected ? (
                          <CheckCircle2
                            size={19}
                            color={colors.accentPrimary}
                          />
                        ) : null}
                      </View>

                      {selected ? (
                        <View
                          style={[
                            styles.antidoteStrip,
                            { backgroundColor: colors.accentPrimarySoft },
                          ]}
                        >
                          <Text
                            style={[
                              styles.antidoteStripLabel,
                              { color: colors.accentPrimary },
                            ]}
                          >
                            ◆ Antídoto Argus: {option.antidoteLabel}
                          </Text>
                          <Text
                            style={[
                              styles.antidoteStripText,
                              { color: colors.textSecondary },
                            ]}
                          >
                            {option.antidoteDetail}
                          </Text>
                        </View>
                      ) : null}
                    </Card>
                  );
                })}
              </View>
            </View>
          )}

          {/* PASSO 2: CONCURSO ALVO & IDENTIDADE */}
          {step === 2 && (
            <View style={styles.section}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Seu Foco & Identidade
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Nesta fase beta, concentramos preparação completa em 3 concursos: PRF, BACEN e EBSERH.
              </Text>

              <View style={styles.listGap}>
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
                      style={styles.careerCardFull}
                    >
                      <View style={styles.careerRow}>
                        <View style={styles.flex1}>
                          <Text
                            style={[
                              styles.careerLabel,
                              { color: colors.textPrimary },
                            ]}
                          >
                            {career.label}
                          </Text>
                          <Text
                            style={[
                              styles.careerSub,
                              { color: colors.textMuted },
                            ]}
                          >
                            {career.subtitle}
                          </Text>
                        </View>
                        {selected ? (
                          <CheckCircle2
                            size={19}
                            color={colors.accentPrimary}
                          />
                        ) : null}
                      </View>
                    </Card>
                  );
                })}
              </View>

              <Card elevated style={styles.card}>
                <InputField
                  label="Seu nome *"
                  placeholder="Ex: Ana Paula, Lucas Mendes"
                  value={fullName}
                  onChangeText={(t) => {
                    const clean = sanitizeWarName(t);
                    setFullName(clean);
                    setWarName(clean.split(' ')[0] || clean);
                    if (step2Error) setStep2Error(null);
                  }}
                  helperText="Personaliza seu plano tático, notificações e Tutor IA."
                />

                <InputField
                  label="Sua idade *"
                  placeholder="Ex: 26"
                  keyboardType="number-pad"
                  maxLength={2}
                  value={ageInput}
                  onChangeText={(t) => {
                    const digits = t.replace(/[^0-9]/g, '').slice(0, 2);
                    setAgeInput(digits);
                    if (step2Error) setStep2Error(null);
                  }}
                  helperText="Usada para orientar metas realistas de estudo e TAF."
                />

                <View style={styles.genderBlock}>
                  <Text
                    style={[styles.genderLabel, { color: colors.textPrimary }]}
                  >
                    Gênero *
                  </Text>
                  <Text
                    style={[styles.genderHint, { color: colors.textMuted }]}
                  >
                    Ajuda a pré-selecionar a tabela correta no TAF PRF quando aplicável.
                  </Text>
                  <View style={styles.chipsRow}>
                    {GENDER_OPTIONS.map((opt) => {
                      const active = gender === opt.id;
                      return (
                        <Pressable
                          key={opt.id}
                          accessibilityRole="button"
                          accessibilityState={{ selected: active }}
                          onPress={() => {
                            haptics.tapLight();
                            setGender(opt.id);
                            if (step2Error) setStep2Error(null);
                          }}
                          style={[
                            styles.chip,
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
                          {active ? <Check size={12} color="#FFFFFF" /> : null}
                          <Text
                            style={[
                              styles.chipText,
                              {
                                color: active ? '#FFFFFF' : colors.textSecondary,
                              },
                            ]}
                          >
                            {opt.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {step2Error ? (
                  <Text
                    accessibilityRole="alert"
                    style={[styles.step2ErrorText, { color: colors.accentRed }]}
                  >
                    {step2Error}
                  </Text>
                ) : null}
              </Card>
            </View>
          )}

          {/* PASSO 3: CONCURSO, BANCA & ROTINA REAL */}
          {step === 3 && (
            <View style={styles.section}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Cargo & Rotina Real
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Exibindo cargos de{' '}
                {showAllCareers ? 'PRF, BACEN e EBSERH' : careerLabel}. Você poderá alternar entre editais a qualquer momento.
              </Text>

              <InputField
                label="Filtrar cargo ou digitar personalizado"
                placeholder="Buscar (ex: PRF, BACEN Auditor, Técnico, EBSERH)..."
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
                  label={`${filteredTargets.length} ${
                    filteredTargets.length === 1
                      ? 'edital disponível'
                      : 'editais disponíveis'
                  }`}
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

          {/* PASSO 4: GUARDIÃO COGNITIVO (SEM TROCAR O TEMA DA TELA) */}
          {step === 4 && (
            <View style={styles.section}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Escolha seu Guardião
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Seu aliado visual de foco e constância contra a banca {targetBanca}.
              </Text>

              <View style={styles.passportObsidianCard}>
                <GuardianCinematicStage
                  guardian={selectedGuardian}
                  isRecommended={recommendedGuardianId === selectedGuardian.id}
                  targetBanca={targetBanca}
                />
                <GuardianThumbDock
                  selectedId={guardianId}
                  recommendedId={recommendedGuardianId}
                  onSelect={(id) => {
                    haptics.tapLight();
                    setGuardianId(id);
                  }}
                />
              </View>
            </View>
          )}

          {/* PASSO 5: ENTREGA DO PLANO PERSONALIZADO + PACTO DE POSSE */}
          {step === 5 && (
            <View style={styles.section}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Seu Plano Tático Está Pronto
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Calibrado para {targetExamTitle} ({targetBanca}) com foco no seu principal gargalo.
              </Text>

              <View style={styles.passportObsidianCard}>
                <View style={styles.passportBadgeHead}>
                  <Badge
                    label="PLANO 80/20 CALIBRADO"
                    tone="onDark"
                    hasDot
                  />
                  <Text style={styles.passportWarName} numberOfLines={1}>
                    {warName.trim() || fullName.trim() || 'Futuro(a) Aprovado(a)'}
                  </Text>
                </View>

                <GuardianCinematicStage
                  guardian={selectedGuardian}
                  isRecommended={recommendedGuardianId === selectedGuardian.id}
                  targetBanca={targetBanca}
                />

                {/* Bloco de Entrega Concreta do Plano */}
                <View style={styles.planHighlightBox}>
                  <Text style={styles.planHighlightEyebrow}>
                    ◆ ANTÍDOTO ATIVADO PARA SUA DOR
                  </Text>
                  <Text style={styles.planHighlightTitle}>
                    {painMeta.antidoteLabel}
                  </Text>
                  <Text style={styles.planHighlightDesc}>
                    {painMeta.antidoteDetail}
                  </Text>
                </View>

                <View style={styles.passportGrid}>
                  <View style={styles.passportMetric}>
                    <Text style={styles.metricLabel}>Rotina Semanal</Text>
                    <Text style={styles.metricValue}>
                      {dailyHoursGoal}h/dia • {weeklyHours}h/sem
                    </Text>
                  </View>
                  <View style={styles.passportMetric}>
                    <Text style={styles.metricLabel}>Cota de Questões</Text>
                    <Text style={styles.metricValue}>
                      {dailyQuestionsQuota} q/dia ({targetBanca})
                    </Text>
                  </View>
                  <View style={styles.passportMetric}>
                    <Text style={styles.metricLabel}>Retenção SM-2</Text>
                    <Text style={styles.metricValue}>Revisão automática</Text>
                  </View>
                  <View style={styles.passportMetric}>
                    <Text style={styles.metricLabel}>Blindagem</Text>
                    <Text style={styles.metricValue} numberOfLines={2}>
                      {focusSubjects.join(', ')}
                    </Text>
                  </View>
                </View>
              </View>

              {/* PACTO DE POSSE (COMMITMENT) */}
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: commitmentSigned }}
                onPress={() => {
                  const next = !commitmentSigned;
                  setCommitmentSigned(next);
                  if (next) haptics.notifySuccess();
                  else haptics.tapLight();
                }}
                style={[
                  styles.pactCard,
                  {
                    backgroundColor: commitmentSigned
                      ? colors.accentPrimarySoft
                      : colors.bgSurface,
                    borderColor: commitmentSigned
                      ? colors.accentPrimary
                      : colors.borderStrong,
                  },
                ]}
              >
                <View style={styles.pactHeader}>
                  <View style={styles.pactTitleRow}>
                    <ShieldCheck
                      size={18}
                      color={
                        commitmentSigned
                          ? colors.accentPrimary
                          : colors.textMuted
                      }
                    />
                    <Text
                      style={[styles.pactTitle, { color: colors.textPrimary }]}
                    >
                      Pacto de Compromisso
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.pactCheckBox,
                      {
                        backgroundColor: commitmentSigned
                          ? colors.accentPrimary
                          : 'transparent',
                        borderColor: commitmentSigned
                          ? colors.accentPrimary
                          : colors.borderStrong,
                      },
                    ]}
                  >
                    {commitmentSigned ? (
                      <Check size={14} color="#FFFFFF" />
                    ) : null}
                  </View>
                </View>

                <Text
                  style={[styles.pactBody, { color: colors.textSecondary }]}
                >
                  {`"Comprometo-me a cumprir ${dailyHoursGoal}h/dia com foco nos meus pontos cegos e revisões SM-2 rumo à aprovação em ${targetExamTitle}."`}
                </Text>

                <Text
                  style={[
                    styles.pactSeal,
                    {
                      color: commitmentSigned
                        ? colors.accentPrimary
                        : colors.textMuted,
                    },
                  ]}
                >
                  {commitmentSigned
                    ? `◆ Pacto selado por ${warName.trim() || fullName.trim() || 'você'}`
                    : 'Toque aqui para assinar seu compromisso'}
                </Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        style={[
          styles.bottomBar,
          isCinematicStep
            ? {
                borderTopColor: 'rgba(255, 255, 255, 0.10)',
                backgroundColor: '#080C14',
              }
            : {
                borderTopColor: colors.borderSubtle,
                backgroundColor: colors.bgSurface,
              },
        ]}
      >
        {isCinematicStep ? (
          <GuardianThumbDock
            selectedId={guardianId}
            recommendedId={recommendedGuardianId}
            onSelect={(id) => {
              haptics.tapLight();
              setGuardianId(id);
            }}
          />
        ) : null}

        {step < TOTAL_STEPS ? (
          <Button
            title={
              isCinematicStep
                ? `Continuar com ${selectedGuardian.name.split(' ')[0]}`
                : 'Continuar'
            }
            onPress={goNext}
            icon={<ChevronRight size={18} color="#FFFFFF" />}
          />
        ) : (
          <Button
            title={
              commitmentSigned
                ? 'Ativar Meu Plano Agora'
                : 'Assinar Pacto e Ativar Plano'
            }
            variant={commitmentSigned ? 'success' : 'primary'}
            onPress={handleFinish}
            icon={<Sparkles size={18} color="#FFFFFF" />}
          />
        )}
      </View>
    </SafeAreaView>
  );

  if (isCinematicStep) {
    return (
      <View style={styles.cinematicShell}>
        <StatusBar style="light" />
        {content}
      </View>
    );
  }

  return <AmbientCanvas>{content}</AmbientCanvas>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8, gap: 10 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginPill: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  loginPillText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    fontWeight: '700',
  },
  cinematicShell: {
    flex: 1,
    backgroundColor: '#080C14',
  },
  cinematicIconBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  cinematicHead: {
    alignItems: 'center',
    gap: 2,
    marginBottom: 2,
  },
  cinematicTitle: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: 22,
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  cinematicSub: {
    fontFamily: fonts.medium,
    color: '#94A3B8',
    fontSize: fontSize.xs,
    textAlign: 'center',
  },
  backPlaceholder: { width: 40, height: 40 },
  scroll: { padding: 16, paddingBottom: 56 },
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
  painCard: {
    padding: 14,
    gap: 10,
  },
  painRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  painIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  painTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  painSub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 17,
    marginTop: 3,
  },
  antidoteStrip: {
    borderRadius: radius.md,
    padding: 10,
    gap: 3,
  },
  antidoteStripLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 11,
    fontWeight: '800',
  },
  antidoteStripText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    lineHeight: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  careerCard: {
    width: '48%',
    gap: 6,
  },
  careerCardFull: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 15,
  },
  careerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  genderBlock: {
    gap: 8,
  },
  genderLabel: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  genderHint: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 16,
    marginTop: -4,
  },
  step2ErrorText: {
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    fontWeight: '600',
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
  passportObsidianCard: {
    backgroundColor: '#080C14',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    padding: 16,
    gap: 14,
    shadowColor: '#000000',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  passportBadgeHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  passportWarName: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  planHighlightBox: {
    backgroundColor: 'rgba(56, 189, 248, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.28)',
    borderRadius: radius.md,
    padding: 12,
    gap: 4,
  },
  planHighlightEyebrow: {
    fontFamily: fonts.extrabold,
    color: ARGUS_BRAND.colors.cyan,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  planHighlightTitle: {
    fontFamily: fonts.extrabold,
    color: '#FFFFFF',
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  planHighlightDesc: {
    fontFamily: fonts.regular,
    color: '#CBD5E1',
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
  passportGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  passportMetric: {
    width: '48%',
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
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
  pactCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 15,
    gap: 10,
  },
  pactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  pactTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pactTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  pactCheckBox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pactBody: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
    lineHeight: 19,
    fontStyle: 'italic',
  },
  pactSeal: {
    fontFamily: fonts.bold,
    fontSize: 11,
    fontWeight: '700',
  },
  bottomBar: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
    borderTopWidth: 1,
    gap: 10,
  },
});
