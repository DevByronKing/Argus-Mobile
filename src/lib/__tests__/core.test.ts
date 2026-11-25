import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateNextReview,
  getDueCards,
  mapSimpleRatingToQuality,
} from '../sm2.ts';
import { generateDynamicSchedule } from '../studyCycle.ts';
import { matchPopularTarget, sanitizeWarName } from '../onboardingCatalog.ts';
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

test('generateDynamicSchedule prioritizes weak subject and creates 3 days', () => {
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

  const schedule = generateDynamicSchedule(exam, 4, 'Direito Administrativo');
  assert.equal(schedule.length, 3);
  assert.equal(schedule[0].blocks[0].subjectName, 'Direito Administrativo');
  assert.ok(schedule[0].blocks[0].topicName.includes('[Blindagem]'));
});

test('onboarding helpers sanitize warName and match popular targets', () => {
  assert.equal(sanitizeWarName(' <Gavião   Real>'), 'Gavião Real');
  const target = matchPopularTarget('Quero passar na Receita Federal Auditor');
  assert.ok(target !== null);
  assert.equal(target?.banca, 'FGV');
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
