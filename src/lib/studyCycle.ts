import type {
  DailyScheduleItem,
  ExamNotice,
  ExamSubject,
  StudyCycleMethod,
} from './types';

export interface StudyCycleOption {
  id: StudyCycleMethod;
  label: string;
  description: string;
}

export const STUDY_CYCLE_METHODS: StudyCycleOption[] = [
  {
    id: 'ciclo_meirelles',
    label: 'Ciclo Meirelles',
    description:
      'Rotação proporcional ao peso de cada matéria no edital, com reforço nas disciplinas de blindagem.',
  },
  {
    id: 'pareto_80_20',
    label: 'Pareto 80/20',
    description:
      'Concentra o tempo nos tópicos de maior peso e incidência da banca para maximizar acertos rápidos.',
  },
  {
    id: 'blocos_fixos',
    label: 'Blocos Fixos',
    description:
      'Grade previsível de segunda a domingo com cargas equilibradas por dia.',
  },
  {
    id: 'sprint_reta_final',
    label: 'Reta Final',
    description:
      'Blocos curtos e intensos priorizando Pontos Cegos, Lei Seca e resolução massiva de questões.',
  },
];

function formatShortPtDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const months = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
  ];
  const day = String(date.getDate()).padStart(2, '0');
  return `${day} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function getWeekdayLabel(offsetDays: number): string {
  const names = [
    'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
    'Quinta-feira', 'Sexta-feira', 'Sábado',
  ];
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const dayName = names[d.getDay()];
  if (offsetDays === 0) return `Hoje (${dayName})`;
  if (offsetDays === 1) return `Amanhã (${dayName})`;
  return dayName;
}

function subjectMatchesWeakList(
  subjectName: string,
  weakList: string[]
): boolean {
  if (weakList.length === 0) return false;
  const norm = subjectName.toLowerCase();
  return weakList.some((w) => {
    const clean = w.trim().toLowerCase();
    return clean.length >= 3 && (norm.includes(clean) || clean.includes(norm));
  });
}

/**
 * Gerador dinâmico de cronograma semanal completo (7 dias) adaptado ao Edital ativo,
 * horas líquidas, múltiplas matérias de blindagem e metodologia escolhida pelo estudante.
 */
export function generateDynamicSchedule(
  exam: ExamNotice,
  dailyHours: number = 4,
  focusSubjectsOrWeak?: string | string[],
  method: StudyCycleMethod = 'ciclo_meirelles'
): DailyScheduleItem[] {
  const weakList = Array.isArray(focusSubjectsOrWeak)
    ? focusSubjectsOrWeak.filter(Boolean)
    : focusSubjectsOrWeak
      ? [focusSubjectsOrWeak]
      : [];

  const subjects: ExamSubject[] =
    exam?.subjects && exam.subjects.length > 0
      ? exam.subjects
      : [
          {
            id: 'sub-def-1',
            name: 'Conhecimentos Específicos',
            weight: 3,
            relevancePercentage: 50,
            totalTopics: 2,
            topics: [
              {
                id: 't-1',
                name: 'Tópicos Críticos do Edital',
                frequencyInBanca: 'Alta',
                status: 'Não Estudado',
              },
            ],
          },
          {
            id: 'sub-def-2',
            name: 'Língua Portuguesa',
            weight: 2,
            relevancePercentage: 30,
            totalTopics: 2,
            topics: [
              {
                id: 't-2',
                name: 'Interpretação e Gramática',
                frequencyInBanca: 'Alta',
                status: 'Não Estudado',
              },
            ],
          },
        ];

  const sortedSubjects = [...subjects].sort((a, b) => {
    const isAWeak = subjectMatchesWeakList(a.name, weakList);
    const isBWeak = subjectMatchesWeakList(b.name, weakList);

    if (method === 'pareto_80_20') {
      if (b.relevancePercentage !== a.relevancePercentage) {
        return b.relevancePercentage - a.relevancePercentage;
      }
      if (b.weight !== a.weight) return b.weight - a.weight;
      return (isBWeak ? 1 : 0) - (isAWeak ? 1 : 0);
    }

    if (method === 'blocos_fixos') {
      return a.name.localeCompare(b.name);
    }

    // ciclo_meirelles e sprint_reta_final priorizam matérias de blindagem e maior peso
    if (isAWeak && !isBWeak) return -1;
    if (!isAWeak && isBWeak) return 1;
    return b.weight - a.weight;
  });

  const totalMinutesPerDay = Math.max(60, Math.round(dailyHours * 60));
  const poolSize =
    method === 'pareto_80_20'
      ? Math.max(2, Math.min(sortedSubjects.length, 3))
      : sortedSubjects.length;
  const activePool = sortedSubjects.slice(0, poolSize);

  const blocksTargetCount =
    method === 'sprint_reta_final'
      ? Math.min(4, Math.max(2, activePool.length))
      : dailyHours >= 4 && activePool.length > 2
        ? 3
        : Math.min(2, activePool.length);

  return [0, 1, 2, 3, 4, 5, 6].map((dayIndex) => {
    const dayId = `day-${dayIndex + 1}`;

    // Domingo (offset ou dia 6 do ciclo) em Reta Final inclui simulado/revisão ativa
    const daySubjects: ExamSubject[] = [];
    for (let slot = 0; slot < blocksTargetCount; slot += 1) {
      const idx =
        method === 'blocos_fixos'
          ? (dayIndex + slot) % activePool.length
          : (dayIndex * 2 + slot) % activePool.length;
      const cand = activePool[idx];
      if (cand && !daySubjects.some((s) => s.id === cand.id)) {
        daySubjects.push(cand);
      }
    }

    const minutesPerBlock = Math.round(
      totalMinutesPerDay / Math.max(1, daySubjects.length)
    );

    const blocks = daySubjects.map((sub, sIdx) => {
      const candidateTopics =
        method === 'sprint_reta_final' && sub.topics?.length
          ? [
              ...sub.topics.filter(
                (t) => t.status === 'Ponto Cego' || t.status === 'Instável'
              ),
              ...sub.topics,
            ]
          : sub.topics || [];

      const topTopic =
        candidateTopics.length > 0
          ? candidateTopics[(dayIndex + sIdx) % candidateTopics.length]
          : null;

      const topicName = topTopic
        ? topTopic.name
        : 'Tópicos Fundamentais da Disciplina';
      const isWeak = subjectMatchesWeakList(sub.name, weakList);

      const questionsMultiplier = method === 'sprint_reta_final' ? 16 : 12;
      const questionsTarget = Math.max(
        10,
        Math.round((minutesPerBlock / 60) * questionsMultiplier)
      );

      let methodDescription = `Resolução Ativa de Questões ${exam.banca || 'Banca'}`;
      if (method === 'pareto_80_20') {
        methodDescription = `Pareto 80/20 (${sub.relevancePercentage}% do edital) • Banca ${exam.banca || 'Alvo'}`;
      } else if (method === 'blocos_fixos') {
        methodDescription = `Bloco Fixo Semanal • Teoria + Caderno de Questões`;
      } else if (method === 'sprint_reta_final') {
        methodDescription = `Sprint Reta Final • Bateria Cronometrada + Lei Seca`;
      } else if (isWeak) {
        methodDescription = `Ciclo Meirelles Peso ${sub.weight} + Blindagem Prioritária`;
      }

      return {
        id: `b-${dayId}-${sIdx + 1}`,
        subjectId: sub.id,
        subjectName: sub.name,
        topicName: isWeak ? `🛡️ [Blindagem] ${topicName}` : topicName,
        durationMinutes: minutesPerBlock,
        method: methodDescription,
        status: 'pendente' as const,
        questionsTarget,
        completedQuestions: 0,
      };
    });

    return {
      id: dayId,
      dayOfWeek: getWeekdayLabel(dayIndex),
      dateStr: formatShortPtDate(dayIndex),
      blocks,
    };
  });
}
