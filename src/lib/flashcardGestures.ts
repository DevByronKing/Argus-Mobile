export const SWIPE_THRESHOLD = 95;

export type SwipeRating = 'again' | 'good';

/**
 * Resolve avaliação por swipe apenas quando o verso do cartão está visível.
 * - Arrastar para esquerda (`dx <= -threshold`) -> `'again'` (Errei)
 * - Arrastar para direita (`dx >= threshold`) -> `'good'` (Acertei)
 */
export function resolveSwipeRating(
  dx: number,
  isFlipped: boolean,
  threshold: number = SWIPE_THRESHOLD
): SwipeRating | null {
  if (!isFlipped || !Number.isFinite(dx) || threshold <= 0) {
    return null;
  }
  if (dx <= -threshold) return 'again';
  if (dx >= threshold) return 'good';
  return null;
}

/**
 * Normaliza o deslocamento horizontal para um intervalo [-1, 1] usado nos selos visuais.
 */
export function computeSwipeProgress(
  dx: number,
  threshold: number = SWIPE_THRESHOLD
): number {
  if (!Number.isFinite(dx) || threshold <= 0) return 0;
  return Math.max(-1, Math.min(1, dx / threshold));
}
