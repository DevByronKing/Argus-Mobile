import type { Flashcard } from './types';

export type SM2Quality = 0 | 1 | 2 | 3 | 4 | 5;
export type SimpleRating = 'again' | 'hard' | 'good' | 'easy';

/**
 * Formata uma data para YYYY-MM-DD no fuso local/UTC seguro.
 */
export function toDateOnlyString(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Soma dias a uma data sem mutar o objeto original.
 */
export function addDaysToDate(baseDate: Date, days: number): Date {
  const next = new Date(baseDate.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

/**
 * Converte avaliação simplificada da UI (Errei/Difícil/Bom/Fácil) para escala SM-2 (0..5).
 */
export function mapSimpleRatingToQuality(rating: SimpleRating): SM2Quality {
  switch (rating) {
    case 'again':
      return 1;
    case 'hard':
      return 3;
    case 'good':
      return 4;
    case 'easy':
      return 5;
  }
}

/**
 * Algoritmo SuperMemo SM-2 puro para repetição espaçada.
 * - `quality < 3` (erro): reinicia `repetitions = 0` e agenda para 1 dia.
 * - `quality >= 3` (acerto): progride 1 -> 6 -> round(intervalDays * easeFactor).
 * - `easeFactor` nunca cai abaixo de 1.3.
 */
export function calculateNextReview(
  card: Flashcard,
  quality: SM2Quality,
  now: Date = new Date()
): Flashcard {
  const currentEF = Number.isFinite(card.easeFactor) ? card.easeFactor : 2.5;
  const currentInterval = Number.isFinite(card.intervalDays) ? card.intervalDays : 1;
  const currentReps = Number.isFinite(card.repetitions) ? card.repetitions : 0;

  const updatedEF = Math.max(
    1.3,
    Number(
      (
        currentEF +
        (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
      ).toFixed(2)
    )
  );

  if (quality < 3) {
    return {
      ...card,
      repetitions: 0,
      intervalDays: 1,
      easeFactor: updatedEF,
      nextReviewDate: toDateOnlyString(addDaysToDate(now, 1)),
    };
  }

  let nextInterval: number;
  if (currentReps === 0) {
    nextInterval = 1;
  } else if (currentReps === 1) {
    nextInterval = 6;
  } else {
    nextInterval = Math.max(1, Math.round(currentInterval * currentEF));
  }

  return {
    ...card,
    repetitions: currentReps + 1,
    intervalDays: nextInterval,
    easeFactor: updatedEF,
    nextReviewDate: toDateOnlyString(addDaysToDate(now, nextInterval)),
  };
}

/**
 * Retorna true se o flashcard vence hoje ou já está atrasado.
 */
export function isCardDue(card: Flashcard, now: Date = new Date()): boolean {
  const todayStr = toDateOnlyString(now);
  if (!card.nextReviewDate) return true;
  return card.nextReviewDate.slice(0, 10) <= todayStr;
}

/**
 * Filtra os flashcards pendentes de revisão para o dia atual.
 */
export function getDueCards(
  cards: Flashcard[],
  now: Date = new Date()
): Flashcard[] {
  return cards.filter((card) => isCardDue(card, now));
}
