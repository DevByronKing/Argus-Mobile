import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Check,
  Crown,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { ArgusLogo } from '@/components/ArgusLogo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import {
  getQuotaExhaustedReason,
  type FreeQuotaFeature,
} from '@/lib/freeQuota';
import { getPainPointMeta } from '@/lib/onboardingCatalog';
import type { SubscriptionPlan } from '@/lib/types';
import { checkoutApi } from '@/services/api';
import { haptics } from '@/services/haptics';
import { iapService, isNativeIapAvailable } from '@/services/iap';
import { useAuthStore } from '@/store/useAuthStore';
import { ARGUS_BRAND } from '@/theme/brand';
import { fonts, fontSize, radius, useAppTheme } from '@/theme/tokens';

const PLANS: {
  id: SubscriptionPlan;
  name: string;
  price: string;
  priceNote: string;
  badge: string;
  recommended?: boolean;
  tone: 'amber' | 'blue' | 'brand' | 'green';
  features: string[];
}[] = [
  {
    id: 'lancamento',
    name: 'Passe Até a Prova',
    price: 'R$ 97',
    priceNote: 'pagamento único • Pix sem recorrência',
    badge: 'RECOMENDADO • LOTE 1',
    recommended: true,
    tone: 'amber',
    features: [
      'Acesso completo para o seu concurso alvo sem mensalidade',
      'Diagnóstico Cognitivo IA + Simulador ilimitado',
      'Memorização SM-2 e Caderno de Erros offline',
    ],
  },
  {
    id: 'pro',
    name: 'Concurseiro PRO',
    price: 'R$ 49/mês',
    priceNote: 'no plano anual • ou R$ 99/mês avulso',
    badge: 'COPILOTO COGNITIVO',
    tone: 'blue',
    features: [
      '2.600+ questões comentadas nas 8 bancas + até 4 editais',
      '100 requisições IA/dia + 3 correções discursivas/mês',
    ],
  },
  {
    id: 'elite',
    name: 'Carreiras Elite',
    price: 'R$ 89/mês',
    priceNote: 'no plano anual • ou R$ 189/mês avulso',
    badge: 'VIP ELITE',
    tone: 'brand',
    features: [
      'Editais ilimitados e Tutor IA sem limites',
      '20 correções discursivas/mês com banca examinadora IA + Áudio Neural',
    ],
  },
  {
    id: 'black',
    name: 'Black Vitalício',
    price: 'R$ 1.497',
    priceNote: '12x de R$ 124,75 sem juros ou Pix • vitalício até a posse',
    badge: 'ATÉ A POSSE',
    tone: 'green',
    features: [
      'Tudo liberado até a sua nomeação no Diário Oficial',
      'Redações ilimitadas + Prova Oral IA + Suporte VIP',
    ],
  },
];

const FACTUAL_PROOF_METRICS = [
  { value: '2.600+', label: 'Questões • 8 bancas' },
  { value: '80/20', label: 'Edital focado' },
  { value: 'SM-2', label: 'Revisão científica' },
] as const;

export default function UpgradeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ source?: string; feature?: string }>();
  const { colors } = useAppTheme();

  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isRefreshingSession = useAuthStore((s) => s.isRefreshingSession);
  const refreshSession = useAuthStore((s) => s.refreshSession);
  const hasActivePlan = useAuthStore((s) => s.hasActivePlan);
  const subscriptionTier = useAuthStore((s) => s.subscriptionTier);
  const profile = useAuthStore((s) => s.studentProfile);

  const [purchasingPlan, setPurchasingPlan] =
    useState<SubscriptionPlan | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [billingNotice, setBillingNotice] = useState<string | null>(null);

  const isFromOnboarding = params.source === 'onboarding';
  const quotaFeature: FreeQuotaFeature | null =
    params.source === 'quota' &&
    (params.feature === 'questions' ||
      params.feature === 'copilot' ||
      params.feature === 'diagnosis')
      ? params.feature
      : null;

  const nativeIapReady = isNativeIapAvailable();
  const targetBanca = profile.targetBanca || 'FGV';
  const targetExam = profile.targetExamTitle || 'seu concurso alvo';
  const dailyHours = profile.dailyHoursGoal || 4;

  const painMeta = useMemo(
    () => getPainPointMeta(profile.mainPainPoint),
    [profile.mainPainPoint]
  );

  const handleSelectPlan = async (planId: SubscriptionPlan) => {
    if (purchasingPlan || restoring) return;
    haptics.tapMedium();
    setBillingNotice(null);
    setPurchasingPlan(planId);

    try {
      const iapRes = await iapService.purchasePlan(planId, user?.id);
      if (iapRes.ok) {
        setBillingNotice(iapRes.message);
        await refreshSession();
        haptics.notifySuccess();
        return;
      }

      if (iapRes.cancelled) {
        return;
      }

      if (iapRes.fallbackToWeb) {
        const url = checkoutApi.getExternalCheckoutUrl(planId, {
          email: user?.email || profile.email,
          name: user?.name || profile.name,
          targetExam: profile.targetExamTitle,
        });
        await WebBrowser.openBrowserAsync(url);
        return;
      }

      setBillingNotice(iapRes.message);
    } finally {
      setPurchasingPlan(null);
    }
  };

  const handleRestoreOrSync = async () => {
    if (restoring || isRefreshingSession) return;
    haptics.tapLight();
    setRestoring(true);
    setBillingNotice(null);
    try {
      const res = await iapService.restorePurchases(user?.id);
      await refreshSession();
      setBillingNotice(res.message);
      if (res.ok) haptics.notifySuccess();
    } finally {
      setRestoring(false);
    }
  };

  const handleContinueLimited = () => {
    haptics.tapLight();
    router.replace('/(tabs)');
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        {isFromOnboarding ? (
          <View style={styles.onboardingTopBar}>
            <ArgusLogo size={32} variant="horizontal" />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Continuar em degustação gratuita"
              hitSlop={10}
              onPress={handleContinueLimited}
              style={[
                styles.closePill,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderStrong,
                },
              ]}
            >
              <Text style={[styles.closeText, { color: colors.textMuted }]}>
                Agora não
              </Text>
              <X size={14} color={colors.textMuted} />
            </Pressable>
          </View>
        ) : (
          <ScreenHeader
            title="Planos & Preços"
            subtitle={
              nativeIapReady
                ? 'Assinatura nativa App Store / Google Play'
                : 'Checkout oficial seguro Argus'
            }
            showBack
          />
        )}

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {quotaFeature ? (
            <Card active style={styles.infoCard}>
              <Badge label="DEGUSTAÇÃO CONCLUÍDA" tone="amber" hasDot />
              <Text style={[styles.infoSub, { color: colors.textPrimary }]}>
                {getQuotaExhaustedReason(quotaFeature)}
              </Text>
            </Card>
          ) : null}

          {/* HERO PERSONALIZADO PELA DOR DECLARADA NO ONBOARDING */}
          <View style={styles.obsidianHero}>
            <View style={styles.heroTopRow}>
              <Badge
                label={`PLANO CALIBRADO • ${targetBanca}`}
                tone="onDark"
                hasDot
              />
              {hasActivePlan ? (
                <Badge
                  label={`${subscriptionTier.toUpperCase()} ATIVO`}
                  tone="green"
                  hasDot
                />
              ) : null}
            </View>

            <Text style={styles.heroTitle}>
              {painMeta.paywallHeadline(targetBanca)}
            </Text>
            <Text style={styles.heroSub}>
              {painMeta.paywallSub(targetExam, dailyHours)}
            </Text>

            <View style={styles.antidotePill}>
              <Sparkles size={14} color={ARGUS_BRAND.colors.cyan} />
              <Text style={styles.antidotePillText}>
                Antídoto ativo: {painMeta.antidoteLabel}
              </Text>
            </View>

            {/* PROVA FACTUAL DO ECOSSISTEMA (HONESTA E VERIFICÁVEL) */}
            <View style={styles.proofGrid}>
              {FACTUAL_PROOF_METRICS.map((metric) => (
                <View key={metric.value} style={styles.proofCell}>
                  <Text style={styles.proofValue}>{metric.value}</Text>
                  <Text style={styles.proofLabel}>{metric.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* TRANSPARÊNCIA + RESTAURAR COMPRAS (EXIGÊNCIA APPLE/GOOGLE) */}
          <Card active style={styles.infoCard}>
            <View style={styles.rowGap}>
              <ShieldCheck size={19} color={colors.accentGreen} />
              <Text style={[styles.infoTitle, { color: colors.textPrimary }]}>
                {hasActivePlan
                  ? `Plano atual: ${subscriptionTier.toUpperCase()}`
                  : nativeIapReady
                    ? 'Compra protegida pela App Store / Google Play'
                    : 'Pix único sem assinatura surpresa no cartão'}
              </Text>
            </View>
            <Text style={[styles.infoSub, { color: colors.textSecondary }]}>
              {billingNotice ||
                (hasActivePlan
                  ? 'Seu plano já está sincronizado com esta conta Argus.'
                  : 'Já assinou ou comprou no portal? Toque abaixo para restaurar suas compras e validar seu plano.')}
            </Text>
            <Button
              title={
                nativeIapReady
                  ? 'Restaurar Compras / Validar Plano'
                  : 'Já paguei • Validar Plano Agora'
              }
              variant="secondary"
              compact
              loading={restoring || isRefreshingSession}
              onPress={handleRestoreOrSync}
              icon={<RefreshCw size={15} color={colors.textPrimary} />}
            />
          </Card>

          {/* CARTÕES DE PLANOS */}
          {PLANS.map((plan) => (
            <Card
              key={plan.id}
              elevated
              active={Boolean(plan.recommended)}
              style={styles.planCard}
            >
              <View style={styles.planHead}>
                <View style={styles.rowGap}>
                  <Crown
                    size={18}
                    color={
                      plan.recommended
                        ? colors.accentAmber
                        : colors.accentPrimary
                    }
                  />
                  <Text
                    style={[styles.planName, { color: colors.textPrimary }]}
                  >
                    {plan.name}
                  </Text>
                </View>
                <Badge
                  label={plan.badge}
                  tone={plan.tone}
                  hasDot={plan.recommended}
                />
              </View>

              <View style={styles.priceRow}>
                <Text style={[styles.planPrice, { color: colors.accentGreen }]}>
                  {plan.price}
                </Text>
                <Text style={[styles.priceNote, { color: colors.textMuted }]}>
                  {plan.priceNote}
                </Text>
              </View>

              <View style={styles.featList}>
                {plan.features.map((f) => (
                  <View key={f} style={styles.featRow}>
                    <Check size={14} color={colors.accentGreen} />
                    <Text
                      style={[styles.featText, { color: colors.textSecondary }]}
                    >
                      {f}
                    </Text>
                  </View>
                ))}
              </View>

              <Button
                title={`Desbloquear ${plan.name}`}
                variant={plan.recommended ? 'primary' : 'secondary'}
                loading={purchasingPlan === plan.id}
                disabled={Boolean(purchasingPlan && purchasingPlan !== plan.id)}
                onPress={() => handleSelectPlan(plan.id)}
                icon={
                  <ExternalLink
                    size={16}
                    color={plan.recommended ? '#FFFFFF' : colors.textPrimary}
                  />
                }
              />
            </Card>
          ))}

          {/* DEGUSTAÇÃO GRATUITA SEM CARTÃO + CONTA OPCIONAL */}
          {isFromOnboarding ? (
            <View style={styles.skipSection}>
              <Button
                title="Continuar em degustação gratuita (acesso limitado)"
                variant="ghost"
                onPress={handleContinueLimited}
              />
              {!isAuthenticated ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    haptics.tapLight();
                    router.push('/(auth)/login');
                  }}
                  style={styles.saveAccountRow}
                >
                  <UserCheck size={14} color={colors.accentPrimary} />
                  <Text
                    style={[
                      styles.saveAccountText,
                      { color: colors.accentPrimary },
                    ]}
                  >
                    Entrar ou criar conta para salvar meu progresso
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  onboardingTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
  },
  closePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  closeText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    fontWeight: '600',
  },
  scroll: { padding: 16, gap: 14, paddingBottom: 40 },
  obsidianHero: {
    backgroundColor: ARGUS_BRAND.colors.obsidian,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
    padding: 18,
    gap: 11,
    shadowColor: '#000000',
    shadowOpacity: 0.32,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 7,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  heroTitle: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    lineHeight: 27,
  },
  heroSub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: '#CBD5E1',
    lineHeight: 20,
  },
  antidotePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.md,
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.30)',
  },
  antidotePillText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: '#E0F2FE',
  },
  proofGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  proofCell: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 2,
  },
  proofValue: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
    color: ARGUS_BRAND.colors.cyan,
  },
  proofLabel: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: '#94A3B8',
    textAlign: 'center',
  },
  infoCard: { gap: 10 },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoTitle: {
    flex: 1,
    fontFamily: fonts.extrabold,
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  infoSub: {
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  planCard: { gap: 10 },
  planHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  planName: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 8,
  },
  planPrice: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xxl,
    fontWeight: '800',
  },
  priceNote: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xs,
  },
  featList: { gap: 6 },
  featRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  featText: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    lineHeight: 19,
  },
  skipSection: {
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  saveAccountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  saveAccountText: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
});
