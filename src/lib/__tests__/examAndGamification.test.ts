import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateExamScore,
  estimateSimulatedRank,
} from '../examScoring.ts';
import {
  calculateLevelProgress,
  evaluateAchievements,
} from '../data/achievements.ts';
import {
  BANCA_PSYCHOMETRIC_PROFILES,
  PSYCHOMETRIC_DISTRACTORS,
} from '../data/psychometrics.ts';
import { INITIAL_MICRO_SUMMARIES } from '../data/summaries.ts';
import type { ExamNotice, UserMetrics } from '../types.ts';

test('calculateExamScore applies Cebraspe 1-wrong-cancels-1-right and blank = 0 penalty', () => {
  const result = calculateExamScore({
    totalQuestions: 10,
    scoringRule: 'cebraspe_uma_anula_uma',
    cutoffScore: 60,
    answers: [
      { questionId: '1', subjectName: 'Penal', selectedOption: 'CERTO', officialAnswer: 'CERTO' },
      { questionId: '2', subjectName: 'Penal', selectedOption: 'C', officialAnswer: 'CERTO' },
      { questionId: '3', subjectName: 'Penal', selectedOption: 'ERRADO', officialAnswer: 'ERRADO' },
      { questionId: '4', subjectName: 'Penal', selectedOption: 'E', officialAnswer: 'ERRADO' },
      { questionId: '5', subjectName: 'Adm', selectedOption: 'CERTO', officialAnswer: 'CERTO' },
      { questionId: '6', subjectName: 'Adm', selectedOption: 'CERTO', officialAnswer: 'CERTO' },
      { questionId: '7', subjectName: 'Adm', selectedOption: 'CERTO', officialAnswer: 'CERTO' },
      // 2 erros que anulam 2 acertos:
      { questionId: '8', subjectName: 'Adm', selectedOption: 'CERTO', officialAnswer: 'ERRADO' },
      { questionId: '9', subjectName: 'Adm', selectedOption: 'ERRADO', officialAnswer: 'CERTO' },
      // 1 deixada em branco (zero bônus e zero penalidade):
      { questionId: '10', subjectName: 'Adm', selectedOption: null, officialAnswer: 'CERTO' },
    ],
  });

  assert.equal(result.correctCount, 7);
  assert.equal(result.wrongCount, 2);
  assert.equal(result.blankCount, 1);
  assert.equal(result.grossScore, 7);
  assert.equal(result.penaltyDeductions, 2);
  assert.equal(result.netScore, 5);
  assert.equal(result.percentage, 50);
  assert.equal(result.isAboveCutoff, false);
});

test('calculateExamScore floors Cebraspe net score at zero and awards annulled items', () => {
  const result = calculateExamScore({
    totalQuestions: 4,
    scoringRule: 'cebraspe_uma_anula_uma',
    cutoffScore: 25,
    answers: [
      { questionId: '1', subjectName: 'Const', selectedOption: 'CERTO', officialAnswer: 'ERRADO' },
      { questionId: '2', subjectName: 'Const', selectedOption: 'CERTO', officialAnswer: 'ERRADO' },
      { questionId: '3', subjectName: 'Const', selectedOption: 'CERTO', officialAnswer: 'ERRADO' },
      { questionId: '4', subjectName: 'Const', selectedOption: null, officialAnswer: 'ANULADA', isAnnulled: true },
    ],
  });

  assert.equal(result.annulledCount, 1);
  assert.equal(result.correctCount, 1);
  assert.equal(result.wrongCount, 3);
  assert.equal(result.netScore, 0);
});

test('calculateExamScore handles weighted multiple choice and subject minimum cutoffs', () => {
  const result = calculateExamScore({
    totalQuestions: 10,
    scoringRule: 'multipla_escolha_ponderada',
    cutoffScore: 60,
    minimumCutoffPerSubject: { Tributário: 4 },
    answers: [
      { questionId: '1', subjectName: 'Tributário', selectedOption: 'A', officialAnswer: 'A', weight: 2 },
      { questionId: '2', subjectName: 'Tributário', selectedOption: 'C', officialAnswer: 'B', weight: 2 },
      { questionId: '3', subjectName: 'Administrativo', selectedOption: 'D', officialAnswer: 'D', weight: 6 },
    ],
  });

  assert.equal(result.grossScore, 8);
  assert.equal(result.penaltyDeductions, 0);
  assert.equal(result.netScore, 8);
  assert.equal(result.percentage, 80);
  // Mesmo com 80% global, reprovado no mínimo de Tributário (fez 2 de 4 exigidos)
  assert.equal(result.isEliminatedByMinimum, true);
  assert.equal(result.isAboveCutoff, false);
  assert.equal(result.eliminationReasons.length, 1);
});

test('estimateSimulatedRank rewards high scores and stays within candidate bounds', () => {
  const top = estimateSimulatedRank(99, 75, 10000);
  const mid = estimateSimulatedRank(78, 75, 10000);
  const low = estimateSimulatedRank(35, 75, 10000);

  assert.equal(top.simulatedRank, 1);
  assert.ok(mid.simulatedRank < low.simulatedRank);
  assert.ok(low.simulatedRank <= 10000);
});

test('evaluateAchievements and calculateLevelProgress unlock badges from real study metrics', () => {
  const metrics: UserMetrics = {
    totalAnswered: 55,
    totalCorrect: 44,
    globalAccuracy: 80,
    streakDays: 8,
    totalStudyMinutes: 240,
    flashcardsReviewed: 18,
    articlesRead: 12,
    mockExamsCompleted: 2,
    estimatedCutoffScore: 75,
    probabilityOfPassing: 82,
    errorDistribution: {
      pegadinha_banca: 4,
      lacuna_teorica: 3,
      leitura_apressada: 2,
      curva_esquecimento: 2,
    },
    bancaAlignment: [],
  };

  const exam: ExamNotice = {
    id: 'ex-ach',
    title: 'SEFAZ',
    institution: 'SEFAZ',
    banca: 'FGV',
    role: 'Auditor',
    salary: 'R$ 30.000',
    vacancies: 50,
    examDate: '2026-12-20',
    daysRemaining: 25,
    uploadedAt: '2026-11-01',
    subjects: [
      {
        id: 'sub-1',
        name: 'Tributário',
        weight: 3,
        relevancePercentage: 100,
        totalTopics: 3,
        topics: [
          { id: 't1', name: 'A', frequencyInBanca: 'Alta', status: 'Dominado' },
          { id: 't2', name: 'B', frequencyInBanca: 'Alta', status: 'Dominado' },
          { id: 't3', name: 'C', frequencyInBanca: 'Alta', status: 'Dominado' },
        ],
      },
    ],
  };

  const evaluated = evaluateAchievements({
    metrics,
    activeExam: exam,
    mistakes: [],
    discursiveHistory: [],
  });

  const unlockedIds = evaluated.filter((a) => a.unlocked).map((a) => a.id);
  assert.ok(unlockedIds.includes('ach-1'));
  assert.ok(unlockedIds.includes('ach-2'));
  assert.ok(unlockedIds.includes('ach-3'));
  assert.ok(unlockedIds.includes('ach-4'));
  assert.ok(unlockedIds.includes('ach-5'));
  assert.ok(unlockedIds.includes('ach-8'));
  assert.ok(unlockedIds.includes('ach-10'));
  assert.ok(unlockedIds.includes('ach-12'));

  const levelInfo = calculateLevelProgress(evaluated, [], metrics.totalAnswered);
  assert.ok(levelInfo.totalXp > 2500);
  assert.ok(levelInfo.level >= 5);
});

test('psychometrics and smart summaries catalogs are populated and valid', () => {
  assert.equal(PSYCHOMETRIC_DISTRACTORS.length, 8);
  assert.equal(BANCA_PSYCHOMETRIC_PROFILES.length, 4);
  assert.ok(INITIAL_MICRO_SUMMARIES.length >= 6);
  for (const profile of BANCA_PSYCHOMETRIC_PROFILES) {
    const sum = profile.distractorDistribution.reduce((acc, d) => acc + d.percentage, 0);
    assert.equal(sum, 100);
  }
});
