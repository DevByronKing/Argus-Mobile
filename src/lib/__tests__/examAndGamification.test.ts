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
import {
  MOCK_FULL_EXAMS,
  buildLiveSupabaseExams,
} from '../data/mockExams.ts';
import { generateUuidV4, isValidUuid } from '../uuid.ts';
import type { ExamNotice, Question, UserMetrics } from '../types.ts';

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

test('MOCK_FULL_EXAMS enforces strict per-institution question purity and honest non-official labeling', async () => {
  const { ALL_OFFICIAL_QUESTIONS } = await import('../questions/index.ts');
  assert.ok(ALL_OFFICIAL_QUESTIONS.length >= 330, `Expected >= 330 questions preserved, got ${ALL_OFFICIAL_QUESTIONS.length}`);
  assert.equal(MOCK_FULL_EXAMS.length, 18);

  const checkInst = (id: string, predicate: (instLower: string) => boolean) => {
    const exam = MOCK_FULL_EXAMS.find((e) => e.id === id);
    assert.ok(exam, `Missing exam ${id}`);
    assert.equal(exam.isOfficialPastExam, false);
    assert.ok(!exam.title.toLowerCase().includes('prova oficial'));
    assert.ok(exam.questions.length > 0, `Empty exam ${id}`);
    for (const q of exam.questions) {
      assert.ok(
        predicate(q.institution.trim().toLowerCase()),
        `Contaminated question ${q.id} (institution=${q.institution}) inside ${id}`
      );
    }
  };

  checkInst('sim-pf-cebraspe', (inst) => inst === 'pf' || inst.includes('polícia federal'));
  checkInst('sim-rfb-fgv', (inst) => inst.includes('receita federal'));
  checkInst('sim-oab-fgv', (inst) => inst.includes('oab'));
  checkInst('sim-prf-cebraspe', (inst) => inst === 'prf');
  checkInst('sim-inss-cebraspe', (inst) => inst === 'inss');
  checkInst('sim-tjsp-vunesp', (inst) => inst.includes('tj-sp'));
  checkInst('sim-trt-fcc', (inst) => inst.includes('trt'));
  checkInst('sim-caixa-cesgranrio', (inst) => inst.includes('caixa'));
  checkInst('sim-bb-cesgranrio', (inst) => inst.includes('banco do brasil'));
  checkInst('sim-bacen-auditor-p1-fgv', (inst) => inst === 'bacen auditor' || inst === 'bacen auditor p1');
  checkInst('sim-bacen-auditor-p2-fgv', (inst) => inst === 'bacen auditor' || inst === 'bacen auditor p2');
  checkInst('sim-bacen-auditor-p3-fgv', (inst) => inst === 'bacen auditor' || inst === 'bacen auditor p3');
  checkInst('sim-bacen-auditor-p4-fgv', (inst) => inst === 'bacen auditor' || inst === 'bacen auditor p4');
  checkInst('sim-bacen-tecnico-fgv', (inst) => inst === 'bacen técnico' || inst === 'bacen tecnico');
  checkInst('sim-bacen-procurador-cebraspe', (inst) => inst === 'bacen procurador');
  checkInst('sim-ebserh-adm-fgv', (inst) => inst === 'ebserh' || inst === 'ebserh adm');
  checkInst('sim-ebserh-assist-fgv', (inst) => inst === 'ebserh' || inst === 'ebserh assist');
  checkInst('sim-ebserh-med-fgv', (inst) => inst === 'ebserh' || inst === 'ebserh med');
});

test('buildLiveSupabaseExams groups real Supabase questions by banca and institution', () => {
  const sample: Question[] = [
    {
      id: '2f9f4f39-cca4-426f-b4e0-08d6b18bfe3d',
      subjectId: 'sub-adm',
      subjectName: 'Direito Administrativo',
      topicId: 'top-1',
      topicName: 'Improbidade',
      banca: 'Cebraspe',
      year: 2024,
      institution: 'Polícia Federal',
      statement: 'Enunciado PF',
      options: [
        { id: 'c', text: 'CERTO', isCorrect: true },
        { id: 'e', text: 'ERRADO', isCorrect: false },
      ],
      explanation: 'Exp',
      lawArticles: [],
      cognitiveAnalysis: { commonTrap: '', keyConcept: '', bancaTendency: '' },
    },
    {
      id: '7e53f2f9-a44c-4ab1-9f2b-11a76d2c1b01',
      subjectId: 'sub-eti',
      subjectName: 'Ética',
      topicId: 'top-2',
      topicName: 'Incompatibilidade',
      banca: 'FGV',
      year: 2024,
      institution: 'OAB',
      statement: 'Enunciado OAB',
      options: [
        { id: 'a', text: 'A', isCorrect: true },
        { id: 'b', text: 'B', isCorrect: false },
      ],
      explanation: 'Exp',
      lawArticles: [],
      cognitiveAnalysis: { commonTrap: '', keyConcept: '', bancaTendency: '' },
    },
  ];

  const liveExams = buildLiveSupabaseExams(sample);
  assert.equal(liveExams.length, 2);
  const pf = liveExams.find((e) => e.institution === 'Polícia Federal');
  assert.ok(pf);
  assert.equal(pf.isOfficialPastExam, true);
  assert.equal(pf.scoringRule, 'cebraspe_uma_anula_uma');
  assert.equal(pf.totalQuestions, 1);
});

test('UUID helpers validate RFC 4122 UUIDs and reject local string IDs', () => {
  const generated = generateUuidV4();
  assert.equal(isValidUuid(generated), true);
  assert.equal(isValidUuid('2f9f4f39-cca4-426f-b4e0-08d6b18bfe3d'), true);
  assert.equal(isValidUuid('fc-1'), false);
  assert.equal(isValidUuid('q-pf-7'), false);
});
