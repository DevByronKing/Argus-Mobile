/**
 * ============================================================================
 * COTA DE DEGUSTAÇÃO GRATUITA (SEM CARTÃO) — ARGUS MOBILE
 * ============================================================================
 * Permite ao concurseiro validar o valor real do Argus (questões, Diagnóstico IA
 * e Tutor IA) sem pedir cartão de crédito, reexibindo a paywall automaticamente
 * ao atingir o limite da degustação.
 */

export type FreeQuotaFeature = 'questions' | 'copilot' | 'diagnosis';

export interface FreeQuotaUsage {
  questions: number;
  copilot: number;
  diagnosis: number;
}

export const FREE_QUOTA_LIMITS: Readonly<FreeQuotaUsage> = {
  questions: 10,
  copilot: 3,
  diagnosis: 2,
};

export const INITIAL_FREE_QUOTA_USAGE: FreeQuotaUsage = {
  questions: 0,
  copilot: 0,
  diagnosis: 0,
};

export function getRemainingFreeQuota(
  usage: Partial<FreeQuotaUsage> | undefined,
  feature: FreeQuotaFeature,
  hasActivePlan: boolean
): number {
  if (hasActivePlan) return Number.POSITIVE_INFINITY;
  const used = Math.max(0, usage?.[feature] ?? 0);
  return Math.max(0, FREE_QUOTA_LIMITS[feature] - used);
}

export function isFreeQuotaExhausted(
  usage: Partial<FreeQuotaUsage> | undefined,
  feature: FreeQuotaFeature,
  hasActivePlan: boolean
): boolean {
  if (hasActivePlan) return false;
  return getRemainingFreeQuota(usage, feature, hasActivePlan) <= 0;
}

export function getQuotaExhaustedReason(feature: FreeQuotaFeature): string {
  switch (feature) {
    case 'questions':
      return `Você concluiu suas ${FREE_QUOTA_LIMITS.questions} questões gratuitas de degustação. Desbloqueie o Simulador ilimitado para continuar treinando.`;
    case 'copilot':
      return `Você usou suas ${FREE_QUOTA_LIMITS.copilot} consultas gratuitas ao Tutor IA. Ative um plano para tirar dúvidas ilimitadas 24h.`;
    case 'diagnosis':
      return `Você utilizou seus ${FREE_QUOTA_LIMITS.diagnosis} Diagnósticos Jurídicos IA gratuitos. Desbloqueie o acesso completo para blindar cada erro.`;
  }
}
