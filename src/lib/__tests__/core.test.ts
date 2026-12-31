import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateNextReview,
  getDueCards,
  mapSimpleRatingToQuality,
} from '../sm2.ts';
import { generateDynamicSchedule } from '../studyCycle.ts';
import {
  BANCAS_LIST,
  PAIN_POINT_OPTIONS,
  POPULAR_TARGETS,
  getPainPointMeta,
  matchPopularTarget,
  sanitizeWarName,
} from '../onboardingCatalog.ts';
import { computeTopicStatus } from '../topicMastery.ts';
import {
  SWIPE_THRESHOLD,
  computeSwipeProgress,
  resolveSwipeRating,
} from '../flashcardGestures.ts';
import type { ExamNotice, Flashcard } from '../types.ts';

test('SM-2 resets repetitions and interval on failed recall (quality < 3)', () => {
  const card: Flashcard = {
    id: 'fc-test-1',
    subjectName: 'Direito Administrativo',
    topicName: 'Atos',
    front: 'Pergunta',
    back: 'Resposta',
    nextReviewDate: '2026-11-24',
    intervalDays: 12,
    repetitions: 3,
    easeFactor: 2.5,
  };

  const now = new Date('2026-11-24T12:00:00Z');
  const next = calculateNextReview(card, mapSimpleRatingToQuality('again'), now);

  assert.equal(next.repetitions, 0);
  assert.equal(next.intervalDays, 1);
  assert.equal(next.nextReviewDate, '2026-11-25');
});

test('SM-2 progresses intervals 1 -> 6 -> round(interval * EF) and enforces 1.3 floor', () => {
  const now = new Date('2026-11-24T12:00:00Z');
  const base: Flashcard = {
    id: 'fc-test-2',
    subjectName: 'Tributário',
    topicName: 'CTN',
    front: 'Pergunta',
    back: 'Resposta',
    nextReviewDate: '2026-11-24',
    intervalDays: 1,
    repetitions: 0,
    easeFactor: 2.5,
  };

  const step1 = calculateNextReview(base, 4, now);
  assert.equal(step1.repetitions, 1);
  assert.equal(step1.intervalDays, 1);

  const step2 = calculateNextReview(step1, 4, now);
  assert.equal(step2.repetitions, 2);
  assert.equal(step2.intervalDays, 6);

  const step3 = calculateNextReview(step2, 5, now);
  assert.equal(step3.repetitions, 3);
  assert.ok(step3.intervalDays > 6);

  const lowEFCard: Flashcard = { ...base, easeFactor: 1.3 };
  const hardFail = calculateNextReview(lowEFCard, 0, now);
  assert.ok(hardFail.easeFactor >= 1.3);
});

test('getDueCards filters cards due today or earlier', () => {
  const now = new Date('2026-11-24T12:00:00Z');
  const cards: Flashcard[] = [
    {
      id: 'due-1',
      subjectName: 'A',
      topicName: 'B',
      front: 'F',
      back: 'B',
      nextReviewDate: '2026-11-24',
      intervalDays: 1,
      repetitions: 0,
      easeFactor: 2.5,
    },
    {
      id: 'future-1',
      subjectName: 'A',
      topicName: 'B',
      front: 'F',
      back: 'B',
      nextReviewDate: '2026-11-30',
      intervalDays: 6,
      repetitions: 2,
      easeFactor: 2.5,
    },
  ];

  const due = getDueCards(cards, now);
  assert.equal(due.length, 1);
  assert.equal(due[0].id, 'due-1');
});

test('generateDynamicSchedule covers all 7 days, supports multi-subject focus and cycle methods', () => {
  const exam: ExamNotice = {
    id: 'ex-1',
    title: 'SEFAZ-SP',
    institution: 'SEFAZ',
    banca: 'FGV',
    role: 'Auditor',
    salary: 'R$ 30.000',
    vacancies: 100,
    examDate: '2026-12-20',
    daysRemaining: 26,
    uploadedAt: '2026-11-01',
    subjects: [
      {
        id: 's1',
        name: 'Direito Tributário',
        weight: 3,
        relevancePercentage: 60,
        totalTopics: 1,
        topics: [{ id: 't1', name: 'CTN', frequencyInBanca: 'Alta', status: 'Instável' }],
      },
      {
        id: 's2',
        name: 'Direito Administrativo',
        weight: 1,
        relevancePercentage: 40,
        totalTopics: 1,
        topics: [{ id: 't2', name: 'Atos', frequencyInBanca: 'Alta', status: 'Ponto Cego' }],
      },
    ],
  };

  const schedule = generateDynamicSchedule(
    exam,
    4,
    ['Direito Administrativo'],
    'ciclo_meirelles',
  );
  assert.equal(schedule.length, 7);
  assert.equal(schedule[0].blocks[0].subjectName, 'Direito Administrativo');
  assert.ok(schedule[0].blocks[0].topicName.includes('[Blindagem]'));

  const sprint = generateDynamicSchedule(
    exam,
    4,
    ['Direito Tributário', 'Direito Administrativo'],
    'sprint_reta_final',
  );
  assert.equal(sprint.length, 7);
  assert.ok(sprint.every((d) => d.blocks.length >= 2));
});

test('computeTopicStatus assigns mastery status algorithmically from question stats', () => {
  assert.equal(computeTopicStatus(undefined).status, 'Não Estudado');
  assert.equal(
    computeTopicStatus({
      attempts: 4,
      correct: 1,
      recentResults: [true, false, false],
      lastAnsweredAt: '2026-11-27T10:00:00Z',
    }).status,
    'Ponto Cego',
  );
  assert.equal(
    computeTopicStatus({
      attempts: 2,
      correct: 2,
      recentResults: [true, true],
      lastAnsweredAt: '2026-11-27T10:00:00Z',
    }).status,
    'Instável',
  );
  assert.equal(
    computeTopicStatus({
      attempts: 5,
      correct: 4,
      recentResults: [true, true, true],
      lastAnsweredAt: '2026-11-27T10:00:00Z',
    }).status,
    'Dominado',
  );
});

test('POPULAR_TARGETS focuses strictly on PRF, BACEN, and EBSERH (10 cargos)', () => {
  assert.equal(POPULAR_TARGETS.length, 10);
  const prf = POPULAR_TARGETS.filter((t) => t.career === 'policial');
  const bacen = POPULAR_TARGETS.filter((t) => t.career === 'controle');
  const ebserh = POPULAR_TARGETS.filter((t) => t.career === 'saude');
  assert.equal(prf.length, 1);
  assert.equal(bacen.length, 6);
  assert.equal(ebserh.length, 3);
  assert.ok(prf.some((t) => t.matchedExamId === 'exam-prf-2027'));
  assert.ok(bacen.some((t) => t.matchedExamId === 'exam-bacen-auditor-p1-2027'));
  assert.ok(ebserh.some((t) => t.matchedExamId === 'exam-ebserh-adm-2027'));
});

test('onboarding helpers sanitize warName and match popular targets', () => {
  assert.equal(sanitizeWarName(' <Gavião   Real>'), 'Gavião Real');
  const target = matchPopularTarget('Quero passar no BACEN Auditor Supervisão');
  assert.ok(target !== null);
  assert.equal(target?.banca, 'FGV');
  const ebserh = matchPopularTarget('EBSERH Enfermagem Assistencial');
  assert.ok(ebserh !== null);
  assert.equal(ebserh?.matchedExamId, 'exam-ebserh-assist-2027');
});

test('flashcard gesture helpers block unflipped swipes and resolve left/right ratings', () => {
  assert.equal(resolveSwipeRating(-120, false), null);
  assert.equal(resolveSwipeRating(120, false), null);
  assert.equal(resolveSwipeRating(-SWIPE_THRESHOLD, true), 'again');
  assert.equal(resolveSwipeRating(SWIPE_THRESHOLD, true), 'good');
  assert.equal(resolveSwipeRating(30, true), null);
  assert.equal(computeSwipeProgress(200, 100), 1);
  assert.equal(computeSwipeProgress(-200, 100), -1);
});

test('PAIN_POINT_OPTIONS and getPainPointMeta personalize onboarding antidotes and paywall copy', () => {
  assert.equal(PAIN_POINT_OPTIONS.length, 4);
  const meta = getPainPointMeta('pegadinhas');
  assert.equal(meta.id, 'pegadinhas');
  assert.ok(meta.paywallHeadline('FGV').includes('FGV'));
  assert.ok(meta.paywallSub('SEFAZ-SP', 4).includes('4h/dia'));
  assert.equal(getPainPointMeta(undefined).id, 'pegadinhas');
});

test('BANCAS_LIST synchronizes all 8 official Argus Web examination boards', () => {
  assert.equal(BANCAS_LIST.length, 8);
  assert.ok(BANCAS_LIST.includes('IBFC'));
  assert.ok(BANCAS_LIST.includes('Instituto AOCP'));
  assert.ok(BANCAS_LIST.includes('Quadrix'));
});

test('freeQuota enforces tasting limits for free users and unlocks for paid plans', async () => {
  const {
    FREE_QUOTA_LIMITS,
    getRemainingFreeQuota,
    isFreeQuotaExhausted,
    getQuotaExhaustedReason,
  } = await import('../freeQuota.ts');

  assert.equal(
    getRemainingFreeQuota({ questions: 3, copilot: 0, diagnosis: 0 }, 'questions', false),
    FREE_QUOTA_LIMITS.questions - 3,
  );
  assert.equal(
    isFreeQuotaExhausted({ questions: FREE_QUOTA_LIMITS.questions, copilot: 0, diagnosis: 0 }, 'questions', false),
    true,
  );
  assert.equal(
    isFreeQuotaExhausted({ questions: 99, copilot: 99, diagnosis: 99 }, 'copilot', true),
    false,
  );
  assert.ok(getQuotaExhaustedReason('diagnosis').includes(String(FREE_QUOTA_LIMITS.diagnosis)));
});
