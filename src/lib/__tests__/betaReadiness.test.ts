import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import {
  EBSERH_2027_EXAMS,
  EBSERH_2027_QUESTIONS,
  EBSERH_DISCURSIVE_PROMPTS,
  EBSERH_FLASHCARDS,
  EBSERH_SUMMARIES,
  EBSERH_TRAP_CHALLENGES,
  EBSERH_VADE_MECUM,
} from '../data/ebserhData.ts';
import {
  INITIAL_EXAMS,
  INITIAL_FLASHCARDS,
  INITIAL_METRICS,
  INITIAL_VADE_MECUM,
  MOCK_DISCURSIVE_PROMPTS,
  TRAP_CHALLENGES,
} from '../data/initialData.ts';
import { MOCK_FULL_EXAMS } from '../data/mockExams.ts';
import { INITIAL_MICRO_SUMMARIES } from '../data/summaries.ts';
import {
  discursiveMatchesExam,
  flashcardMatchesExam,
  getExamFamily,
  getExamFamilyTag,
  mockExamMatchesExam,
  summaryMatchesExam,
  trapMatchesExam,
  vadeMecumMatchesExam,
} from '../examScope.ts';
import {
  evaluateDiscursiveLocally,
  generateDiagnosisLocally,
} from '../localAiFallback.ts';
import {
  DEFAULT_NOTIFICATION_PREFS,
  buildNotificationPlan,
} from '../notificationCatalog.ts';
import {
  extractOAuthTokenFromUrl,
  isOAuthCallbackUrl,
} from '../oauthDeepLink.ts';
import {
  calculatePassProbability,
  updateStreakOnActivity,
} from '../studyStreak.ts';

test('oauthDeepLink parses #hash, ?query, and triple-slash callbacks safely', () => {
  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.payload.signature';
  assert.equal(
    extractOAuthTokenFromUrl(`argus-app:///auth/callback#access_token=${token}&token_type=bearer`),
    token
  );
  assert.equal(
    extractOAuthTokenFromUrl(`argus-app://auth/callback?token=${encodeURIComponent(token)}`),
    token
  );
  assert.equal(extractOAuthTokenFromUrl('argus-app://auth/callback#access_token=short'), null);
  assert.equal(isOAuthCallbackUrl('argus-app:///auth/callback#refresh_token=abc'), true);
  assert.equal(isOAuthCallbackUrl('argus-app://simulator'), false);
});

test('studyStreak updates day-by-day, resets after gap, and preserves on rollback', () => {
  const d1 = updateStreakOnActivity({ streakDays: 0 }, new Date(2026, 11, 29, 10, 0));
  assert.equal(d1.streakDays, 1);
  assert.equal(d1.lastActiveDate, '2026-12-29');

  const sameDay = updateStreakOnActivity(d1, new Date(2026, 11, 29, 20, 0));
  assert.equal(sameDay.streakDays, 1);

  const d2 = updateStreakOnActivity(sameDay, new Date(2026, 11, 30, 8, 0));
  assert.equal(d2.streakDays, 2);

  const rollback = updateStreakOnActivity(d2, new Date(2026, 11, 29, 9, 0));
  assert.equal(rollback.streakDays, 2);

  const afterGap = updateStreakOnActivity(d2, new Date(2027, 0, 2, 10, 0));
  assert.equal(afterGap.streakDays, 1);

  const legacy = updateStreakOnActivity({ streakDays: 3 }, new Date(2026, 11, 31, 10, 0));
  assert.equal(legacy.streakDays, 3);
});

test('calculatePassProbability starts honestly at 0% and grows with real evidence', () => {
  assert.equal(INITIAL_METRICS.probabilityOfPassing, 0);
  assert.equal(
    calculatePassProbability({
      totalAnswered: 0,
      globalAccuracy: 0,
      mockExamsCount: 0,
      averageMockPercentage: 0,
      editalMasteryPct: 0,
      streakDays: 1,
    }),
    0
  );

  const early = calculatePassProbability({
    totalAnswered: 5,
    globalAccuracy: 60,
    mockExamsCount: 0,
    averageMockPercentage: 0,
    editalMasteryPct: 10,
    streakDays: 1,
  });
  const strong = calculatePassProbability({
    totalAnswered: 80,
    globalAccuracy: 85,
    mockExamsCount: 2,
    averageMockPercentage: 82,
    editalMasteryPct: 75,
    streakDays: 14,
  });
  assert.ok(early > 0 && early < strong);
  assert.ok(strong <= 98 && strong >= 70);
});

test('localAiFallback produces structured discursive evaluation and diagnosis', () => {
  const evalLow = evaluateDiscursiveLocally({
    essayText: 'Texto muito curto sem profundidade jurídica.',
    promptTitle: 'Acesso ao SUS e EBSERH',
    banca: 'FGV',
    motivatingText: 'Disserte sobre a EBSERH.',
    mandatoryTopics: [
      { id: 't1', description: 'Natureza jurídica da EBSERH e Lei 12.550', maxPoints: 50 },
      { id: 't2', description: 'Princípios do SUS na Lei 8.080', maxPoints: 50 },
    ],
    minLines: 15,
    maxLines: 30,
    totalLinesUsed: 2,
  });
  assert.ok(evalLow.finalScore >= 0 && evalLow.finalScore <= 100);
  assert.equal(evalLow.criteriaGrades.length, 2);
  assert.ok(evalLow.improvements.length > 0);

  const evalGood = evaluateDiscursiveLocally({
    essayText:
      'Inicialmente, a EBSERH possui natureza jurídica de empresa pública federal vinculada ao MEC, nos termos da Lei 12.550/2011. Ademais, sua atuação observa os princípios do SUS previstos na Lei 8.080/1990, tais como universalidade, integralidade e equidade, garantindo atendimento gratuito à população. Portanto, conforme o Art. 37 da CF/88, o regime de pessoal é celetista mediante concurso público, assegurando eficiência e transparência na gestão dos hospitais universitários federais.\n'.repeat(
        4
      ),
    promptTitle: 'Acesso ao SUS e EBSERH',
    banca: 'FGV',
    motivatingText: 'Disserte sobre a EBSERH.',
    mandatoryTopics: [
      { id: 't1', description: 'Natureza jurídica da EBSERH e Lei 12.550', maxPoints: 50 },
      { id: 't2', description: 'Princípios do SUS na Lei 8.080', maxPoints: 50 },
    ],
    minLines: 10,
    maxLines: 30,
    totalLinesUsed: 18,
  });
  assert.ok(evalGood.finalScore > evalLow.finalScore);

  const diag = generateDiagnosisLocally({
    questionStatement: 'Art. 37 da CF/88 trata dos princípios LIMPE.',
    banca: 'FGV',
    subject: 'Direito Administrativo',
    topic: 'Princípios',
    selectedOptionText: 'Razoabilidade é princípio expresso',
    isCorrect: false,
    confidenceLevel: 'alta',
    knownLawArticle: 'Art. 37, caput, CF/88',
  });
  assert.equal(diag.errorType, 'pegadinha_banca');
  assert.ok(diag.actionableAdvice.length > 20);
  assert.ok(diag.flashcardFront.length > 10);
});

test('examScope enforces strict isolation across PRF, BACEN, and EBSERH while sharing Art. 37 CF', () => {
  const prf = INITIAL_EXAMS.find((e) => e.id === 'exam-prf-2027')!;
  const bacen = INITIAL_EXAMS.find((e) => e.id === 'exam-bacen-auditor-p1-2027')!;
  const ebserh = INITIAL_EXAMS.find((e) => e.id === 'exam-ebserh-adm-2027')!;

  assert.equal(getExamFamily(prf), 'prf');
  assert.equal(getExamFamilyTag(prf), 'PRF');
  assert.equal(getExamFamily(bacen), 'bacen');
  assert.equal(getExamFamilyTag(bacen), 'BACEN');
  assert.equal(getExamFamily(ebserh), 'ebserh');
  assert.equal(getExamFamilyTag(ebserh), 'EBSERH');

  // Shared CF/88 Art. 37 matches all 3
  const art37 = INITIAL_VADE_MECUM.find((a) => a.id === 'vm-cf-37-caput')!;
  assert.equal(vadeMecumMatchesExam(art37, prf), true);
  assert.equal(vadeMecumMatchesExam(art37, bacen), true);
  assert.equal(vadeMecumMatchesExam(art37, ebserh), true);

  // No foreign flashcards/summaries/traps/mocks/discursives leak
  assert.ok(INITIAL_FLASHCARDS.filter((c) => flashcardMatchesExam(c, prf)).every((c) => !c.id.startsWith('fc-bcb') && !c.id.startsWith('fc-ebs')));
  assert.ok(INITIAL_FLASHCARDS.filter((c) => flashcardMatchesExam(c, ebserh)).every((c) => !c.id.startsWith('fc-prf') && !c.id.startsWith('fc-bcb')));
  assert.ok(INITIAL_MICRO_SUMMARIES.filter((s) => summaryMatchesExam(s, bacen)).every((s) => !s.id.startsWith('sum-prf') && !s.id.startsWith('sum-ebs')));
  assert.ok(TRAP_CHALLENGES.filter((t) => trapMatchesExam(t, prf)).every((t) => t.id.startsWith('trap-prf')));
  assert.ok(MOCK_FULL_EXAMS.filter((m) => mockExamMatchesExam(m, ebserh)).every((m) => m.id === 'sim-ebserh-adm-fgv'));
  assert.ok(MOCK_DISCURSIVE_PROMPTS.filter((p) => discursiveMatchesExam(p, prf)).every((p) => p.id.includes('prf')));
});

test('notificationCatalog schedules TAF strictly for PRF and disables everything when off', () => {
  const prf = INITIAL_EXAMS.find((e) => e.id === 'exam-prf-2027')!;
  const bacen = INITIAL_EXAMS.find((e) => e.id === 'exam-bacen-auditor-p1-2027')!;
  const ebserh = INITIAL_EXAMS.find((e) => e.id === 'exam-ebserh-adm-2027')!;
  const now = new Date('2026-12-31T12:00:00Z');

  assert.equal(
    buildNotificationPlan({
      prefs: { ...DEFAULT_NOTIFICATION_PREFS, enabled: false },
      activeExam: prf,
      dueFlashcardsCount: 5,
      pendingMistakesCount: 2,
      streakDays: 3,
      studiedToday: true,
      now,
    }).length,
    0
  );

  const prfPlan = buildNotificationPlan({
    prefs: { ...DEFAULT_NOTIFICATION_PREFS, enabled: true },
    studentName: 'Byron',
    activeExam: prf,
    dueFlashcardsCount: 5,
    pendingMistakesCount: 2,
    streakDays: 3,
    studiedToday: true,
    now,
  });
  const bacenPlan = buildNotificationPlan({
    prefs: { ...DEFAULT_NOTIFICATION_PREFS, enabled: true },
    activeExam: bacen,
    dueFlashcardsCount: 0,
    pendingMistakesCount: 0,
    streakDays: 1,
    studiedToday: false,
    now,
  });
  const ebserhPlan = buildNotificationPlan({
    prefs: { ...DEFAULT_NOTIFICATION_PREFS, enabled: true },
    activeExam: ebserh,
    dueFlashcardsCount: 0,
    pendingMistakesCount: 0,
    streakDays: 1,
    studiedToday: false,
    now,
  });

  assert.ok(prfPlan.some((n) => n.id.includes('taf')));
  assert.ok(!bacenPlan.some((n) => n.id.includes('taf')));
  assert.ok(!ebserhPlan.some((n) => n.id.includes('taf')));
  assert.ok(bacenPlan.some((n) => n.id.startsWith('countdown-')));
});

test('ebserhData ships 3 editais, 15 valid FGV 5-opt questions, and complete study content', () => {
  assert.equal(EBSERH_2027_EXAMS.length, 3);
  assert.equal(EBSERH_2027_QUESTIONS.length, 15);
  for (const q of EBSERH_2027_QUESTIONS) {
    assert.equal(q.banca, 'FGV');
    assert.equal(q.options.length, 5);
    assert.equal(q.options.filter((o) => o.isCorrect).length, 1);
  }
  assert.ok(EBSERH_FLASHCARDS.length >= 8);
  assert.ok(EBSERH_SUMMARIES.length >= 4);
  assert.ok(EBSERH_VADE_MECUM.length >= 4);
  assert.ok(EBSERH_TRAP_CHALLENGES.length >= 2);
  assert.ok(EBSERH_DISCURSIVE_PROMPTS.length >= 1);
});

test('EAS Update configuration is consistent across app.json, eas.json, and package.json', () => {
  const rootDir = resolve(process.cwd());
  const appJson = JSON.parse(readFileSync(resolve(rootDir, 'app.json'), 'utf8'));
  const easJson = JSON.parse(readFileSync(resolve(rootDir, 'eas.json'), 'utf8'));
  const pkgJson = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf8'));

  const projectId = appJson.expo?.extra?.eas?.projectId;
  assert.ok(typeof projectId === 'string' && projectId.length > 0);
  assert.deepEqual(appJson.expo?.runtimeVersion, { policy: 'appVersion' });
  assert.equal(appJson.expo?.updates?.url, `https://u.expo.dev/${projectId}`);
  assert.equal(easJson.build?.development?.channel, 'development');
  assert.equal(easJson.build?.preview?.channel, 'preview');
  assert.equal(easJson.build?.production?.channel, 'production');
  assert.ok(pkgJson.dependencies?.['expo-updates']);
});

