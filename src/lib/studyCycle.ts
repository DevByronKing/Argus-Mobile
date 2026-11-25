import type { DailyScheduleItem, ExamNotice } from './types';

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

/**
 * Gerador dinâmico de cronograma por Ciclo Meirelles baseado nas disciplinas e pesos do edital.
 */
export function generateDynamicSchedule(
  exam: ExamNotice,
  dailyHours: number = 4,
  weakSubject?: string
): DailyScheduleItem[] {
  const subjects =
    exam?.subjects && exam.subjects.length > 0
      ? exam.subjects
      : [
          {
            id: 'sub-def-1',
            name: 'Conhecimentos Específicos',
            weight: 3,
            relevancePercentage: 50,
            totalTopics: 3,
            topics: [
              {
                id: 't-1',
                name: 'Tópicos Críticos do Edital',
                frequencyInBanca: 'Alta' as const,
                accuracyRate: 60,
                status: 'Ponto Cego' as const,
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
                frequencyInBanca: 'Alta' as const,
                accuracyRate: 70,
                status: 'Instável' as const,
              },
            ],
          },
        ];

  const sortedSubjects = [...subjects].sort((a, b) => {
    const isAWeak =
      Boolean(weakSubject) &&
      a.name.toLowerCase().includes((weakSubject || '').toLowerCase());
    const isBWeak =
      Boolean(weakSubject) &&
      b.name.toLowerCase().includes((weakSubject || '').toLowerCase());
    if (isAWeak && !isBWeak) return -1;
    if (!isAWeak && isBWeak) return 1;
    return b.weight - a.weight;
  });

  const totalMinutesPerDay = Math.max(60, Math.round(dailyHours * 60));

  return [0, 1, 2].map((dayIndex) => {
    const dayId = `day-${dayIndex + 1}`;
    const daySubjects = [
      sortedSubjects[(dayIndex * 2) % sortedSubjects.length],
      sortedSubjects[(dayIndex * 2 + 1) % sortedSubjects.length],
    ].filter(Boolean);

    if (sortedSubjects.length > 2 && dailyHours >= 4) {
      const third = sortedSubjects[(dayIndex * 2 + 2) % sortedSubjects.length];
      if (third && !daySubjects.some((s) => s.id === third.id)) {
        daySubjects.push(third);
      }
    }

    // Deduplicate when exam has only 1 subject
    const uniqueDaySubjects = daySubjects.filter(
      (sub, idx, arr) => arr.findIndex((s) => s.id === sub.id) === idx
    );

    const minutesPerBlock = Math.round(
      totalMinutesPerDay / Math.max(1, uniqueDaySubjects.length)
    );

    const blocks = uniqueDaySubjects.map((sub, sIdx) => {
      const topTopic =
        sub.topics && sub.topics.length > 0
          ? sub.topics[dayIndex % sub.topics.length]
          : null;
      const topicName = topTopic
        ? topTopic.name
        : 'Tópicos Fundamentais da Disciplina';
      const isWeak =
        Boolean(weakSubject) &&
        sub.name.toLowerCase().includes((weakSubject || '').toLowerCase());

      const questionsTarget = Math.max(10, Math.round((minutesPerBlock / 60) * 12));

      return {
        id: `b-${dayId}-${sIdx + 1}`,
        subjectId: sub.id,
        subjectName: sub.name,
        topicName: isWeak ? `🛡️ [Blindagem] ${topicName}` : topicName,
        durationMinutes: minutesPerBlock,
        method: isWeak
          ? `Ciclo Ponderado Peso ${sub.weight} + Blindagem Cognitiva`
          : `Resolução Ativa de Questões ${exam.banca || 'Banca'}`,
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
