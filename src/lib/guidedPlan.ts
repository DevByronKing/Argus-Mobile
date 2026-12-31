import { computeTopicStatus, normalizeMasteryKey, type TopicMasteryRecord } from './topicMastery.ts';
import type { ExamNotice } from './types';

export type GuidedPhaseId = 'base' | 'aprofundamento' | 'revisao' | 'reta_final';

export interface GuidedWeeklyTargets {
  studyHours: number;
  questions: number;
  flashcards: number;
  discursives: number;
  mockExams: number;
  tafSessions: number;
}

export interface GuidedPhase {
  id: GuidedPhaseId;
  title: string;
  subtitle: string;
  startWeek: number;
  endWeek: number;
  durationWeeks: number;
  sharePct: number;
  status: 'concluida' | 'ativa' | 'proxima';
  focusAreas: string[];
  weeklyTargets: GuidedWeeklyTargets;
  keyDeliverables: string[];
}

export interface GuidedWeeklyMilestone {
  id: string;
  phaseId: GuidedPhaseId;
  title: string;
  detail: string;
  route?: string;
}

export interface GuidedPreparationPlan {
  examId: string;
  examTitle: string;
  banca: string;
  examDate: string;
  noticeStatusBadge: string;
  isProjected: boolean;
  totalDaysRemaining: number;
  totalWeeksRemaining: number;
  currentWeek: number;
  activePhaseId: GuidedPhaseId;
  modeLabel: string;
  phases: GuidedPhase[];
  topPrioritySubjects: {
    name: string;
    weight: number;
    relevancePercentage: number;
    masteryPct: number;
  }[];
  milestones: GuidedWeeklyMilestone[];
  minimumCutoffRules: string[];
}

function getMinimumCutoffRules(exam: ExamNotice): string[] {
  const id = exam.id.toLowerCase();
  if (id.includes('prf')) {
    return [
      'Prova Objetiva: 120 itens Certo/Errado (1 errada anula 1 certa).',
      'Mínimos obrigatórios (Base Edital 2021): Bloco I ≥ 15 pts • Bloco II (CTB) ≥ 10 pts • Bloco III ≥ 10 pts.',
      'Nota mínima global: ≥ 50,00 pontos líquidos no conjunto dos 3 blocos.',
      'Discursiva: até 30 linhas (20 pts) • TAF: mín. 2,00 em cada um dos 5 testes e média ≥ 3,00.',
    ];
  }
  if (id.includes('bacen-auditor')) {
    return [
      'Prova Objetiva (FGV • 11/04/2027, 8h–13h): 90 questões (30 Gerais + 60 Específicas).',
      'Mínimos eliminatórios na Objetiva: ≥ 15/30 em Gerais e ≥ 30/60 em Específicas.',
      'Discursiva (16h–20h): 2 questões (até 30 linhas, 20 pts cada = 40 pts) — exige ≥ 10 pts EM CADA questão (item 11.9).',
      'Títulos até 10 pts (Acadêmico até 5 + Experiência até 5 = Nota Final máx. 140 pts) + Sindicância + PROCAP (92h / 12 dias).',
    ];
  }
  if (id.includes('bacen-tecnico')) {
    return [
      'Prova Objetiva (FGV • 11/04/2027): 80 questões valendo 90 pontos totais.',
      'Módulo I (Gerais • peso 1,0 • 30 pts): acertar no mínimo 15 de 30 questões.',
      'Módulo II (Específicas • peso 1,2 • 60 pts): acertar no mínimo 25 de 50 questões.',
      'Prova Discursiva: 1 Redação dissertativo-argumentativa (20 a 30 linhas • até 60 pontos).',
    ];
  }
  if (id.includes('bacen-procurador')) {
    return [
      'Certame separado autorizado (Portaria MGI nº 5.508/2026) — 20 vagas • Banca Cebraspe/AGU.',
      'Edital ainda não publicado: trilha estruturada nas matérias tradicionais da Procuradoria do BCB.',
      'Foco em Direito do Sistema Financeiro, Administrativo, Constitucional, Processual Civil e Penal Econômico.',
    ];
  }
  if (id.includes('ebserh')) {
    return [
      'Prova Objetiva (FGV • Base Nacional 02/03/04): 60 questões de múltipla escolha (5 alternativas).',
      'Módulo Básico (30q): Língua Portuguesa (10) • Legislação EBSERH (5) • Políticas Públicas/SUS (15).',
      'Módulo Específico (30q): Área Administrativa (Adm. Pública/Dir. Adm. 10 + Espec. 20) • Assistencial/Médica (Espec. 30).',
      'Regime CLT (empresa pública vinculada ao MEC) + Avaliação de Títulos e Experiência.',
    ];
  }
  return [
    'Priorize os tópicos de maior peso (80/20) e acompanhe seu domínio no Edital Verticalizado.',
    'Combine questões comentadas, revisão SM-2 e simulados cronometrados toda semana.',
  ];
}

function getNoticeMeta(exam: ExamNotice): { badge: string; isProjected: boolean } {
  const id = exam.id.toLowerCase();
  if (id.includes('bacen-auditor') || id.includes('bacen-tecnico')) {
    return { badge: 'EDITAL OFICIAL FGV • 11/04/2027', isProjected: false };
  }
  if (id.includes('bacen-procurador')) {
    return { badge: 'AUTORIZADO • AGU/CEBRASPE (PROJETADO)', isProjected: true };
  }
  if (id.includes('ebserh')) {
    return { badge: 'EBSERH • FGV • REDE HU (PROJETADO)', isProjected: true };
  }
  if (id.includes('prf')) {
    return { badge: 'EDITAL PROJETADO • BASE PRF 2021', isProjected: true };
  }
  if (exam.status === 'publicado') {
    return { badge: 'EDITAL PUBLICADO', isProjected: false };
  }
  return { badge: 'PLANO ESTRATÉGICO', isProjected: true };
}

function allocatePhaseWeeks(totalWeeks: number): [number, number, number, number] {
  const safeTotal = Math.max(4, Math.round(totalWeeks));
  const shares = [0.35, 0.30, 0.20, 0.15];
  const raw = shares.map((s) => Math.max(1, Math.floor(safeTotal * s)));
  let sum = raw.reduce((a, b) => a + b, 0);

  // Ajusta sobra/falta preservando >= 1 semana por fase e soma exata === safeTotal
  let idx = 0;
  while (sum < safeTotal) {
    raw[idx % 4] += 1;
    sum += 1;
    idx += 1;
  }
  idx = 0;
  while (sum > safeTotal) {
    const pos = idx % 4;
    if (raw[pos] > 1) {
      raw[pos] -= 1;
      sum -= 1;
    }
    idx += 1;
  }
  return [raw[0], raw[1], raw[2], raw[3]];
}

function computeSubjectMastery(
  subject: ExamNotice['subjects'][number],
  topicStats: Record<string, TopicMasteryRecord>
): number {
  if (!subject.topics.length) return 0;
  let total = 0;
  let count = 0;
  for (const t of subject.topics) {
    const key = normalizeMasteryKey(subject.name, t.name);
    const rec = topicStats[key];
    if (rec && rec.attempts > 0) {
      total += computeTopicStatus(rec).accuracyRate;
      count += 1;
    }
  }
  if (count === 0) return 0;
  return Math.round(total / count);
}

/**
 * Calcula um Plano Guiado por Fases (Base -> Aprofundamento -> Revisão -> Reta Final)
 * calibrado para o edital ativo, horas diárias e data da prova.
 */
export function calculateGuidedPlan(
  exam: ExamNotice,
  dailyHours: number = 4,
  topicStats: Record<string, TopicMasteryRecord> = {},
  today: Date = new Date()
): GuidedPreparationPlan {
  const safeHours = Math.max(1, Math.min(12, Number(dailyHours) || 4));
  const weeklyHours = Math.round(safeHours * 7);
  const examMs = new Date(`${exam.examDate}T12:00:00Z`).getTime();
  const rawDays = Number.isFinite(examMs)
    ? Math.ceil((examMs - today.getTime()) / 86_400_000)
    : exam.daysRemaining || 120;
  const totalDaysRemaining = Math.max(28, rawDays);
  const totalWeeksRemaining = Math.max(4, Math.ceil(totalDaysRemaining / 7));

  const isPrf = exam.id.toLowerCase().includes('prf');
  const isSprint = totalWeeksRemaining <= 16;
  const modeLabel = isSprint
    ? `Sprint Pós-Edital (${totalWeeksRemaining} semanas)`
    : `Ciclo Completo (${totalWeeksRemaining} semanas)`;

  const [wBase, wAprof, wRev, wReta] = allocatePhaseWeeks(totalWeeksRemaining);
  const topPrioritySubjects = [...exam.subjects]
    .sort((a, b) => (b.relevancePercentage || b.weight) - (a.relevancePercentage || a.weight))
    .slice(0, 6)
    .map((s) => ({
      name: s.name,
      weight: s.weight,
      relevancePercentage: s.relevancePercentage,
      masteryPct: computeSubjectMastery(s, topicStats),
    }));

  const coreNames = topPrioritySubjects.slice(0, 3).map((s) => s.name);
  const secondaryNames = topPrioritySubjects.slice(3, 6).map((s) => s.name);
  const baseQuestionsPerWeek = Math.round(safeHours * 22);

  const phases: GuidedPhase[] = [
    {
      id: 'base',
      title: 'Fase 1 • Base Tática',
      subtitle: 'Construir alicerce nos tópicos de maior peso (80/20)',
      startWeek: 1,
      endWeek: wBase,
      durationWeeks: wBase,
      sharePct: 35,
      status: 'ativa',
      focusAreas: coreNames.length > 0 ? coreNames : ['Matérias principais do edital'],
      weeklyTargets: {
        studyHours: weeklyHours,
        questions: Math.round(baseQuestionsPerWeek * 0.85),
        flashcards: Math.round(safeHours * 15),
        discursives: isSprint ? 1 : 0,
        mockExams: 0,
        tafSessions: isPrf ? 4 : 0,
      },
      keyDeliverables: [
        `Zerar os resumos 80/20 de ${coreNames[0] || 'matérias prioritárias'}`,
        'Criar deck inicial SM-2 com erros conceituais e artigos quentes',
        isPrf
          ? 'Diagnosticar índices atuais no Simulador de TAF (5 testes oficiais)'
          : 'Dominar os mínimos eliminatórios de Conhecimentos Gerais',
      ],
    },
    {
      id: 'aprofundamento',
      title: 'Fase 2 • Aprofundamento & Banca',
      subtitle: `Neutralizar armadilhas típicas da ${exam.banca}`,
      startWeek: wBase + 1,
      endWeek: wBase + wAprof,
      durationWeeks: wAprof,
      sharePct: 30,
      status: 'proxima',
      focusAreas: [...coreNames.slice(0, 2), ...secondaryNames.slice(0, 2)],
      weeklyTargets: {
        studyHours: weeklyHours,
        questions: Math.round(baseQuestionsPerWeek * 1.15),
        flashcards: Math.round(safeHours * 20),
        discursives: 1,
        mockExams: 1,
        tafSessions: isPrf ? 4 : 0,
      },
      keyDeliverables: [
        'Fechar leitura comentada da legislação-chave no Vade Mecum',
        `Fazer 1 simulado ${exam.banca} cronometrado por semana`,
        'Enviar 1 discursiva/redação semanal para correção IA',
      ],
    },
    {
      id: 'revisao',
      title: 'Fase 3 • Revisão Dirigida & Erros',
      subtitle: 'Eliminar Pontos Cegos e estabilizar acima da nota de corte',
      startWeek: wBase + wAprof + 1,
      endWeek: wBase + wAprof + wRev,
      durationWeeks: wRev,
      sharePct: 20,
      status: 'proxima',
      focusAreas: ['Caderno de Erros (Modo Revanche)', 'Pontos Cegos do Edital', 'Lei Seca'],
      weeklyTargets: {
        studyHours: weeklyHours,
        questions: Math.round(baseQuestionsPerWeek * 1.3),
        flashcards: Math.round(safeHours * 25),
        discursives: 1,
        mockExams: 1,
        tafSessions: isPrf ? 4 : 0,
      },
      keyDeliverables: [
        'Refazer 100% dos erros pendentes no Modo Revanche',
        'Atingir ≥ 75% de precisão líquida nos simulados do edital',
        isPrf
          ? 'Alcançar média ≥ 3,50 nos treinos do TAF (margem de segurança)'
          : 'Revisar modelos de discursiva com foco em critérios de nota máxima',
      ],
    },
    {
      id: 'reta_final',
      title: 'Fase 4 • Reta Final & Prova',
      subtitle: 'Velocidade, memória de curto prazo e estratégia de prova',
      startWeek: wBase + wAprof + wRev + 1,
      endWeek: totalWeeksRemaining,
      durationWeeks: wReta,
      sharePct: 15,
      status: 'proxima',
      focusAreas: ['Flashcards vencidos', 'Caça-Pegadinha', 'Simulado completo'],
      weeklyTargets: {
        studyHours: Math.max(14, Math.round(weeklyHours * 0.85)),
        questions: Math.round(baseQuestionsPerWeek * 1.0),
        flashcards: Math.round(safeHours * 30),
        discursives: 1,
        mockExams: 2,
        tafSessions: isPrf ? 2 : 0,
      },
      keyDeliverables: [
        'Consolidar estratégia de chutes/em branco conforme regra da banca',
        'Revisão expressa dos mnemônicos e artigos de alta incidência',
        'Descanso adequado nas 24h anteriores à prova objetiva',
      ],
    },
  ];

  const prefix = exam.id;
  const milestones: GuidedWeeklyMilestone[] = [
    {
      id: `${prefix}-m1`,
      phaseId: 'base',
      title: `Dominar o núcleo 80/20 de ${coreNames[0] || 'Disciplina Principal'}`,
      detail: 'Ler os resumos diretos ao ponto e resolver uma bateria inicial no Simulador.',
      route: '/summaries',
    },
    {
      id: `${prefix}-m2`,
      phaseId: 'base',
      title: 'Configurar revisão diária SM-2',
      detail: 'Revisar os flashcards do edital até zerar a fila do dia.',
      route: '/flashcards',
    },
    {
      id: `${prefix}-m3`,
      phaseId: 'base',
      title: isPrf
        ? 'Fazer linha de base do TAF PRF (5 testes)'
        : 'Mapear leis-chave no Vade Mecum do edital',
      detail: isPrf
        ? 'Registrar repetições e tempos atuais no Simulador de TAF para priorizar o ponto fraco.'
        : 'Estudar artigos quentes (LC 179/21, Lei 13.506/17, Lei 4.595/64 / CF/88).',
      route: isPrf ? '/exam-stages' : '/(tabs)/study',
    },
    {
      id: `${prefix}-m4`,
      phaseId: 'aprofundamento',
      title: `Completar 1º simulado ${exam.banca} com tempo cronometrado`,
      detail: 'Avaliar gestão de tempo e nota líquida por matéria.',
      route: '/mock-exam',
    },
    {
      id: `${prefix}-m5`,
      phaseId: 'aprofundamento',
      title: 'Enviar 1ª discursiva para correção com IA',
      detail: 'Treinar estrutura em 20–30 linhas e cobrir todos os tópicos obrigatórios.',
      route: '/discursive',
    },
    {
      id: `${prefix}-m6`,
      phaseId: 'aprofundamento',
      title: `Estudar ${coreNames[1] || '2ª matéria prioritária'} com foco em pegadinhas`,
      detail: 'Revisar o raio-X psicométrico dos distratores da banca.',
      route: '/psychometrics',
    },
    {
      id: `${prefix}-m7`,
      phaseId: 'revisao',
      title: 'Zerar o Caderno de Erros no Modo Revanche',
      detail: 'Transformar cada erro recorrente em cartão SM-2.',
      route: '/mistakes',
    },
    {
      id: `${prefix}-m8`,
      phaseId: 'revisao',
      title: 'Ultrapassar a nota de corte em 2 simulados seguidos',
      detail: 'Validar consistência acima dos mínimos eliminatórios de cada módulo.',
      route: '/analytics',
    },
    {
      id: `${prefix}-m9`,
      phaseId: 'reta_final',
      title: 'Conferir checklist das etapas pós-prova',
      detail: isPrf
        ? 'Atestado médico (15 dias), TAF, psicotécnico, saúde/toxicológico e FIP.'
        : 'Cronograma oficial, documentos de posse, títulos e lotação.',
      route: '/exam-stages',
    },
  ];

  const meta = getNoticeMeta(exam);
  return {
    examId: exam.id,
    examTitle: exam.title,
    banca: exam.banca,
    examDate: exam.examDate,
    noticeStatusBadge: meta.badge,
    isProjected: meta.isProjected,
    totalDaysRemaining,
    totalWeeksRemaining,
    currentWeek: 1,
    activePhaseId: 'base',
    modeLabel,
    phases,
    topPrioritySubjects,
    milestones,
    minimumCutoffRules: getMinimumCutoffRules(exam),
  };
}
