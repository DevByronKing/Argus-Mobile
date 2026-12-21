import type { AuthUser, SubscriptionPlan } from './types.ts';

const PAID_TIERS: readonly SubscriptionPlan[] = [
  'lancamento',
  'pro',
  'elite',
  'black',
];

/**
 * Deriva o plano ativo de forma defensiva a partir da resposta autoritativa do servidor.
 * - Rejeita tiers desconhecidos/forjados (ex.: '__proto__', 'vip_free').
 * - Rejeita assinaturas com status 'cancelled' ou 'inactive' vindas do perfil no banco.
 */
export function derivePlanFromUser(
  user?: AuthUser | null,
  isAdminFlag?: boolean
): {
  tier: SubscriptionPlan;
  status: 'active' | 'inactive' | 'cancelled';
  isPaid: boolean;
} {
  if (isAdminFlag === true || user?.isAdmin === true || user?.role === 'admin') {
    return { tier: 'black', status: 'active', isPaid: true };
  }

  const rawTierStr = String(
    user?.profile?.subscription_tier || user?.plan || 'aspirante'
  )
    .trim()
    .toLowerCase();

  const isPaidTier = (PAID_TIERS as readonly string[]).includes(rawTierStr);
  const safeTier: SubscriptionPlan = isPaidTier
    ? (rawTierStr as SubscriptionPlan)
    : 'aspirante';

  const statusRaw = String(
    user?.profile?.subscription_status || 'inactive'
  )
    .trim()
    .toLowerCase();

  if (isPaidTier && (statusRaw === 'active' || !user?.profile)) {
    return { tier: safeTier, status: 'active', isPaid: true };
  }

  return {
    tier: safeTier,
    status: statusRaw === 'cancelled' ? 'cancelled' : 'inactive',
    isPaid: false,
  };
}

/**
 * Extrai token JWT/sessão rejeitando objetos malformados, tokens vazios ou caracteres de controle.
 */
export function extractSafeAuthToken(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const obj = payload as Record<string, any>;
  const session =
    obj.session && typeof obj.session === 'object' ? obj.session : null;
  const candidate =
    session?.accessToken ?? session?.access_token ?? obj.token ?? null;

  if (typeof candidate !== 'string') return null;
  const trimmed = candidate.trim();
  if (trimmed.length < 8 || /[\r\n\0<>]/.test(trimmed)) return null;
  return trimmed;
}

/**
 * Constrói URL segura para ponte de checkout Mobile -> Web prevenindo injeção de query/protocolo
 * e descartando identidades de modo visitante/demo.
 */
export function buildSafeMobileCheckoutUrl(
  baseUrl: string,
  planId: SubscriptionPlan = 'lancamento',
  opts?: { email?: string; name?: string; targetExam?: string }
): string {
  const safeBase = baseUrl.replace(/\/+$/, '');
  const allowedPlan: SubscriptionPlan = (
    PAID_TIERS as readonly string[]
  ).includes(planId)
    ? planId
    : 'lancamento';

  const query = new URLSearchParams({
    tab: 'checkout',
    plan: allowedPlan,
    source: 'mobile',
  });

  const cleanEmail = (opts?.email || '')
    .replace(/[\r\n\0<>'"]/g, '')
    .trim()
    .slice(0, 120);
  if (
    cleanEmail.includes('@') &&
    !cleanEmail.includes('visitante@') &&
    !cleanEmail.includes('demo')
  ) {
    query.set('email', cleanEmail);
  }

  const cleanName = (opts?.name || '')
    .replace(/[\r\n\0<>]/g, '')
    .trim()
    .slice(0, 80);
  if (cleanName && cleanName !== 'Concurseiro Visitante') {
    query.set('name', cleanName);
  }

  const cleanExam = (opts?.targetExam || '')
    .replace(/[\r\n\0<>]/g, '')
    .trim()
    .slice(0, 100);
  if (cleanExam) {
    query.set('edital', cleanExam);
  }

  return `${safeBase}/?${query.toString()}`;
}
