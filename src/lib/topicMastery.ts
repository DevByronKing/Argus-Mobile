import type { ExamNotice, ExamTopic } from './types';

export interface TopicMasteryRecord {
  attempts: number;
  correct: number;
  recentResults: boolean[];
  lastAnsweredAt: string;
}

export function normalizeMasteryKey(subjectName: string, topicName: string): string {
  const clean = (s: string) =>
    (s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  return `${clean(subjectName)}::${clean(topicName)}`;
}

/**
 * Algoritmo determinístico de domínio de tópico do Edital (Argus Mastery Engine):
 * - 0 questões respondidas: 'Não Estudado'
 * - Precisão < 55% ou sequência negativa recente: 'Ponto Cego'
 * - >= 3 questões e Precisão >= 80%: 'Dominado'
 * - Demais casos em evolução: 'Instável'
 */
export function computeTopicStatus(record?: TopicMasteryRecord): {
  status: ExamTopic['status'];
  accuracyRate: number;
  reason: string;
} {
  if (!record || record.attempts <= 0) {
    return {
      status: 'Não Estudado',
      accuracyRate: 0,
      reason: 'Nenhuma questão respondida ainda neste tópico.',
    };
  }

  const accuracyRate = Math.round((record.correct / record.attempts) * 100);
  const recent = record.recentResults.slice(-2);
  const recentDoubleMiss =
    recent.length === 2 && recent[0] === false && recent[1] === false;

  if (accuracyRate < 55 || (recentDoubleMiss && accuracyRate < 65)) {
    return {
      status: 'Ponto Cego',
      accuracyRate,
      reason: `Aproveitamento de ${accuracyRate}% (${record.correct}/${record.attempts}). Requer revisão e blindagem prioritária.`,
    };
  }

  if (record.attempts >= 3 && accuracyRate >= 80) {
    return {
      status: 'Dominado',
      accuracyRate,
      reason: `Consolidado com ${accuracyRate}% de precisão em ${record.attempts} questões resolvidas.`,
    };
  }

  return {
    status: 'Instável',
    accuracyRate,
    reason:
      record.attempts < 3
        ? `Base parcial (${record.correct}/${record.attempts} • ${accuracyRate}%). Resolva pelo menos 3 questões com 80%+ para consolidar.`
        : `Aproveitamento intermediário (${accuracyRate}%). Pratique mais questões até atingir 80%+.`,
  };
}

function tokenizeKeywords(text: string): string[] {
  const stopWords = new Set([
    'direito',
    'geral',
    'nocoes',
    'teoria',
    'aplicada',
    'estatuto',
    'codigo',
    'nova',
    'lei',
    'para',
    'sobre',
    'dos',
    'das',
    'com',
  ]);
  return (text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w));
}

/**
 * Localiza tópicos do Edital ativo compatíveis com a disciplina/assunto de uma questão resolvida.
 */
export function findMatchingTopicIds(
  exam: ExamNotice,
  subjectName: string,
  topicName: string
): Array<{ subjectId: string; topicId: string }> {
  const qSubWords = tokenizeKeywords(subjectName);
  const qTopWords = tokenizeKeywords(topicName);
  const matches: Array<{ subjectId: string; topicId: string }> = [];

  for (const subject of exam.subjects || []) {
    const subWords = tokenizeKeywords(subject.name);
    const subjectOverlap =
      qSubWords.length === 0 ||
      qSubWords.some((w) => subWords.some((sw) => sw.includes(w) || w.includes(sw)));

    if (!subjectOverlap) continue;

    for (const topic of subject.topics || []) {
      const topWords = tokenizeKeywords(topic.name);
      const topicOverlap = qTopWords.some((w) =>
        topWords.some((tw) => tw.includes(w) || w.includes(tw))
      );
      if (topicOverlap) {
        matches.push({ subjectId: subject.id, topicId: topic.id });
      }
    }

    // Se nenhuma submatéria exata casou pelo nome do tópico, vincula ao primeiro tópico da disciplina correspondente
    if (
      !matches.some((m) => m.subjectId === subject.id) &&
      subject.topics &&
      subject.topics.length > 0
    ) {
      matches.push({
        subjectId: subject.id,
        topicId: subject.topics[0].id,
      });
    }
  }

  return matches;
}
