import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Crown,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react-native';
import { AmbientCanvas } from '@/components/AmbientCanvas';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import type { SubscriptionPlan } from '@/lib/types';
import { checkoutApi } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { fonts, fontSize, useAppTheme } from '@/theme/tokens';

const PLANS: Array<{
  id: SubscriptionPlan;
  name: string;
  price: string;
  badge: string;
  tone: 'amber' | 'blue' | 'brand' | 'green';
  features: string[];
}> = [
  {
    id: 'lancamento',
    name: 'Passe Até a Prova',
    price: 'R$ 97 único',
    badge: 'OFERTA LOTE 1',
    tone: 'amber',
    features: [
      'Acesso completo para o seu concurso alvo',
      'Diagnóstico Cognitivo IA + Simulador ilimitado',
      'Memorização SM-2 e Meus Erros offline',
    ],
  },
  {
    id: 'pro',
    name: 'Concurseiro PRO',
    price: 'R$ 99/mês',
    badge: 'COPILOTO COGNITIVO',
    tone: 'blue',
    features: [
      'Até 3 editais simultâneos',
      '100 requisições IA/dia + 3 discursivas/mês',
    ],
  },
  {
    id: 'elite',
    name: 'Carreiras Elite',
    price: 'R$ 189/mês',
    badge: 'VIP ELITE',
    tone: 'brand',
    features: [
      'Editais ilimitados e Tutor IA Gemini sem limites',
      'Correção discursiva com banca examinadora IA',
    ],
  },
  {
    id: 'black',
    name: 'Black Vitalício',
    price: 'R$ 1.497 vitalício',
    badge: 'ATÉ A POSSE',
    tone: 'green',
    features: [
      'Tudo liberado até a sua nomeação no Diário Oficial',
      'Suporte prioritário SLA 1h',
    ],
  },
];

export default function UpgradeScreen() {
  const { colors } = useAppTheme();
  const isRefreshingSession = useAuthStore((s) => s.isRefreshingSession);
  const refreshSession = useAuthStore((s) => s.refreshSession);
  const hasActivePlan = useAuthStore((s) => s.hasActivePlan);
  const subscriptionTier = useAuthStore((s) => s.subscriptionTier);

  const openCheckout = async (planId: SubscriptionPlan) => {
    const url = checkoutApi.getExternalCheckoutUrl(planId);
    await WebBrowser.openBrowserAsync(url);
  };

  return (
    <AmbientCanvas>
      <SafeAreaView style={styles.safe}>
        <ScreenHeader
          title="Planos & Preços"
          subtitle="Checkout oficial seguro no portal web"
          showBack
        />
        <ScrollView contentContainerStyle={styles.scroll}>
          <Card active style={styles.infoCard}>
            <View style={styles.rowGap}>
              <ShieldCheck size={20} color={colors.accentGreen} />
              <Text style={[styles.infoTitle, { color: colors.textPrimary }]}>
                {hasActivePlan
                  ? `Plano atual: ${subscriptionTier.toUpperCase()}`
                  : 'Pagamento seguro via Pix ou Cartão no portal oficial'}
              </Text>
            </View>
            <Text style={[styles.infoSub, { color: colors.textSecondary }]}>
              Após concluir o pagamento no navegador, toque em "Já paguei • Validar Plano" para sincronizar seu acesso.
            </Text>
            <Button
              title="Já paguei • Validar Plano Agora"
              variant="secondary"
              compact
              loading={isRefreshingSession}
              onPress={() => refreshSession()}
              icon={<RefreshCw size={15} color={colors.textPrimary} />}
            />
          </Card>

          {PLANS.map((plan) => (
            <Card key={plan.id} elevated style={styles.planCard}>
              <View style={styles.planHead}>
                <View style={styles.rowGap}>
                  <Crown size={18} color={colors.accentAmber} />
                  <Text
                    style={[styles.planName, { color: colors.textPrimary }]}
                  >
                    {plan.name}
                  </Text>
                </View>
                <Badge label={plan.badge} tone={plan.tone} />
              </View>
              <Text style={[styles.planPrice, { color: colors.accentGreen }]}>
                {plan.price}
              </Text>
              <View style={styles.featList}>
                {plan.features.map((f) => (
                  <Text
                    key={f}
                    style={[styles.featText, { color: colors.textSecondary }]}
                  >
                    ✓ {f}
                  </Text>
                ))}
              </View>
              <Button
                title={`Assinar ${plan.name}`}
                onPress={() => openCheckout(plan.id)}
                icon={<ExternalLink size={16} color="#FFFFFF" />}
              />
            </Card>
          ))}
        </ScrollView>
      </SafeAreaView>
    </AmbientCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 14, paddingBottom: 36 },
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
    gap: 8,
  },
  planName: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  planPrice: {
    fontFamily: fonts.extrabold,
    fontSize: fontSize.xl,
    fontWeight: '800',
  },
  featList: { gap: 4 },
  featText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
});
