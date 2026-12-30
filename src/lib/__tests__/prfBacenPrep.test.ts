import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PRF_BACEN_2027_EXAMS,
  PRF_BACEN_TRAP_CHALLENGES,
  PRF_BACEN_VADE_MECUM,
} from '../data/prfBacenEditais.ts';
import {
  PRF_BACEN_DISCURSIVE_PROMPTS,
  PRF_BACEN_FLASHCARDS,
  PRF_BACEN_SUMMARIES,
} from '../data/prfBacenStudyContent.ts';
import { CONCURSOS_RADAR_DATA } from '../data/concursos.ts';
import { calculateGuidedPlan } from '../guidedPlan.ts';
import { POPULAR_TARGETS } from '../onboardingCatalog.ts';
import {
  BACEN_POST_EXAM_STAGES,
  PRF_POST_EXAM_STAGES,
  evaluatePrfTaf,
} from '../prfTaf.ts';
import {
  BACEN_2027_FGV_QUESTIONS,
  BACEN_PROCURADOR_2027_QUESTIONS,
  PRF_2027_QUESTIONS,
} from '../questions/prfBacenQuestions.ts';

test('PRF 2027 and BACEN 2027 editais cover all cargos with exact official point distributions', () => {
  assert.equal(PRF_BACEN_2027_EXAMS.length, 7);

  const prf = PRF_BACEN_2027_EXAMS.find((e) => e.id === 'exam-prf-2027');
  assert.ok(prf);
  assert.equal(prf.banca, 'Cebraspe');
  assert.equal(prf.status, 'previsto');
  assert.equal(prf.subjects.length, 14);

  for (const id of [
    'exam-bacen-auditor-p1-2027',
    'exam-bacen-auditor-p2-2027',
    'exam-bacen-auditor-p3-2027',
    'exam-bacen-auditor-p4-2027',
  ]) {
    const ex = PRF_BACEN_2027_EXAMS.find((e) => e.id === id);
    assert.ok(ex, `Missing ${id}`);
    assert.equal(ex.banca, 'FGV');
    assert.equal(ex.status, 'publicado');
    assert.equal(ex.examDate, '2027-04-11');
    const sum = ex.subjects.reduce((acc, s) => acc + s.weight, 0);
    assert.equal(sum, 90, `${id} expected weight sum 90, got ${sum}`);
  }

  const tec = PRF_BACEN_2027_EXAMS.find((e) => e.id === 'exam-bacen-tecnico-2027');
  assert.ok(tec);
  assert.equal(tec.banca, 'FGV');
  assert.equal(tec.subjects.length, 10);
  const tecSum = Number(tec.subjects.reduce((acc, s) => acc + s.weight, 0).toFixed(1));
  assert.equal(tecSum, 90);

  const proc = PRF_BACEN_2027_EXAMS.find((e) => e.id === 'exam-bacen-procurador-2027');
  assert.ok(proc);
  assert.equal(proc.banca, 'Cebraspe');
  assert.equal(proc.status, 'confirmado');

  assert.ok(PRF_BACEN_VADE_MECUM.length >= 8);
  assert.ok(PRF_BACEN_TRAP_CHALLENGES.length >= 3);
});

test('Radar and onboarding catalog expose PRF 2027 and all 6 BACEN 2027 cargos', () => {
  for (const id of [
    'prf-policial-2027',
    'bacen-auditor-2027',
    'bacen-tecnico-2027',
    'bacen-procurador-2027',
  ]) {
    assert.ok(
      CONCURSOS_RADAR_DATA.some((r) => r.id === id),
      `Missing radar item ${id}`
    );
  }
  const bacenTargets = POPULAR_TARGETS.filter((t) =>
    (t.matchedExamId || '').startsWith('exam-bacen-')
  );
  assert.equal(bacenTargets.length, 6);
  assert.ok(POPULAR_TARGETS.some((t) => t.matchedExamId === 'exam-prf-2027'));
});

test('calculateGuidedPlan produces 4 phases summing to totalWeeksRemaining for PRF and BACEN', () => {
  const fixedNow = new Date('2026-12-30T12:00:00Z');
  const prf = PRF_BACEN_2027_EXAMS.find((e) => e.id === 'exam-prf-2027')!;
  const bcb = PRF_BACEN_2027_EXAMS.find((e) => e.id === 'exam-bacen-auditor-p1-2027')!;

  const prfPlan = calculateGuidedPlan(prf, 4, {}, fixedNow);
  assert.equal(prfPlan.phases.length, 4);
  assert.equal(
    prfPlan.phases.reduce((a, p) => a + p.durationWeeks, 0),
    prfPlan.totalWeeksRemaining
  );
  assert.ok(prfPlan.phases[0].weeklyTargets.tafSessions > 0);
  assert.equal(prfPlan.isProjected, true);

  const bcbPlan = calculateGuidedPlan(bcb, 4, {}, fixedNow);
  assert.equal(bcbPlan.phases.length, 4);
  assert.equal(
    bcbPlan.phases.reduce((a, p) => a + p.durationWeeks, 0),
    bcbPlan.totalWeeksRemaining
  );
  assert.equal(bcbPlan.phases[0].weeklyTargets.tafSessions, 0);
  assert.equal(bcbPlan.isProjected, false);
  assert.ok(bcbPlan.modeLabel.includes('Sprint'));
});

test('PRF 2027 and BACEN 2027 question banks have exact format and single correct option', () => {
  assert.equal(PRF_2027_QUESTIONS.length, 22);
  for (const q of PRF_2027_QUESTIONS) {
    assert.equal(q.banca, 'Cebraspe');
    assert.equal(q.format, 'certo_errado');
    assert.equal(q.options.length, 2);
    assert.equal(q.options.filter((o) => o.isCorrect).length, 1);
    assert.equal(q.isOfficialAudited, false);
  }

  assert.equal(BACEN_2027_FGV_QUESTIONS.length, 35);
  for (const q of BACEN_2027_FGV_QUESTIONS) {
    assert.equal(q.banca, 'FGV');
    assert.equal(q.format, 'multipla_escolha');
    assert.equal(q.options.length, 5);
    assert.equal(q.options.filter((o) => o.isCorrect).length, 1);
    assert.equal(q.isOfficialAudited, false);
  }

  assert.equal(BACEN_PROCURADOR_2027_QUESTIONS.length, 5);
  for (const q of BACEN_PROCURADOR_2027_QUESTIONS) {
    assert.equal(q.banca, 'Cebraspe');
    assert.equal(q.format, 'certo_errado');
    assert.equal(q.options.filter((o) => o.isCorrect).length, 1);
  }
});

test('PRF/BACEN flashcards, summaries, and discursive prompts cover all cargos', () => {
  assert.equal(PRF_BACEN_FLASHCARDS.length, 24);
  assert.equal(PRF_BACEN_SUMMARIES.length, 12);
  assert.equal(PRF_BACEN_DISCURSIVE_PROMPTS.length, 7);
});

test('evaluatePrfTaf enforces exact Annex III PRF 2021 rules for male and female', () => {
  // Reprovado por 1 teste abaixo do mínimo (mesmo com média >= 3)
  const failSingle = evaluatePrfTaf({
    sex: 'M',
    barraFixa: 2, // 0 pt
    shuttleRunSeconds: 10.5, // 5 pt
    impulsaoHorizontalMeters: 2.35, // 5 pt
    abdominalReps: 60, // 5 pt
    corrida12MinMeters: 3000, // 5 pt
  });
  assert.equal(failSingle.allMinimumsMet, false);
  assert.equal(failSingle.approved, false);
  assert.equal(failSingle.averageScore, 4.0);

  // Reprovado por média < 3.00 mesmo batendo todos os mínimos individuais (2.0 em cada)
  const failAvg = evaluatePrfTaf({
    sex: 'M',
    barraFixa: 3, // 2 pt
    shuttleRunSeconds: 13.8, // 2 pt
    impulsaoHorizontalMeters: 2.02, // 2 pt
    abdominalReps: 35, // 2 pt
    corrida12MinMeters: 2350, // 2 pt
  });
  assert.equal(failAvg.allMinimumsMet, true);
  assert.equal(failAvg.averageMet, false);
  assert.equal(failAvg.approved, false);
  assert.equal(failAvg.averageScore, 2.0);

  // Aprovado masculino exato (média 3.0)
  const passM = evaluatePrfTaf({
    sex: 'M',
    barraFixa: 5, // 3 pt
    shuttleRunSeconds: 12.6, // 3 pt
    impulsaoHorizontalMeters: 2.12, // 3 pt
    abdominalReps: 44, // 3 pt
    corrida12MinMeters: 2550, // 3 pt
  });
  assert.equal(passM.approved, true);
  assert.equal(passM.averageScore, 3.0);

  // Nota máxima feminina (5.0 em todos)
  const maxF = evaluatePrfTaf({
    sex: 'F',
    barraFixa: 30, // 5 pt
    shuttleRunSeconds: 12.5, // 5 pt
    impulsaoHorizontalMeters: 1.95, // 5 pt
    abdominalReps: 48, // 5 pt
    corrida12MinMeters: 2650, // 5 pt
  });
  assert.equal(maxF.approved, true);
  assert.equal(maxF.averageScore, 5.0);

  assert.ok(PRF_POST_EXAM_STAGES.length >= 6);
  assert.ok(BACEN_POST_EXAM_STAGES.length >= 5);
});
