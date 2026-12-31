import { Platform } from 'react-native';
import Constants from 'expo-constants';
import type { SubscriptionPlan } from '@/lib/types';

/**
 * ============================================================================
 * IN-APP PURCHASES (STOREKIT iOS / GOOGLE PLAY BILLING VIA REVENUECAT)
 * ============================================================================
 * - Compatível com Expo Go e Web (nunca quebra se o módulo nativo não estiver compilado).
 * - Em Development Build / Production Build (EAS), usa `react-native-purchases`
 *   com as chaves públicas `EXPO_PUBLIC_REVENUECAT_IOS_KEY` e
 *   `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`.
 */

const REVENUECAT_IOS_KEY = (
  process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || ''
).trim();
const REVENUECAT_ANDROID_KEY = (
  process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY || ''
).trim();

/** Mapeamento dos planos Argus para os identifiers de produto na App Store / Google Play */
export const IAP_PRODUCT_IDS: Record<
  Exclude<SubscriptionPlan, 'aspirante'>,
  string
> = {
  lancamento: 'argus_passe_prova_unico',
  pro: 'argus_pro_mensal',
  elite: 'argus_elite_mensal',
  black: 'argus_black_vitalicio',
};

export interface IapPurchaseResult {
  ok: boolean;
  cancelled?: boolean;
  fallbackToWeb?: boolean;
  activeEntitlement?: boolean;
  message: string;
}

let configured = false;

function getNativePurchasesModule(): any | null {
  if (Platform.OS === 'web') return null;
  // Expo Go não inclui módulos nativos customizados como react-native-purchases
  if (Constants.appOwnership === 'expo') return null;

  try {
    const pkgName = 'react-native-purchases';
    // Acesso dinâmico evita erro/warning de resolução no Metro/Expo Go enquanto o módulo nativo não estiver instalado
    const dynamicRequire = (globalThis as Record<string, any>)['require'];
    if (typeof dynamicRequire !== 'function') return null;
    const mod = dynamicRequire(pkgName);
    return mod?.default || mod || null;
  } catch {
    return null;
  }
}

export function isNativeIapConfigured(): boolean {
  if (Platform.OS === 'ios') return REVENUECAT_IOS_KEY.length > 10;
  if (Platform.OS === 'android') return REVENUECAT_ANDROID_KEY.length > 10;
  return false;
}

export function isNativeIapAvailable(): boolean {
  return Boolean(getNativePurchasesModule() && isNativeIapConfigured());
}

export const iapService = {
  async configure(appUserId?: string | null): Promise<boolean> {
    const Purchases = getNativePurchasesModule();
    if (!Purchases || !isNativeIapConfigured()) return false;

    const apiKey =
      Platform.OS === 'ios' ? REVENUECAT_IOS_KEY : REVENUECAT_ANDROID_KEY;

    try {
      if (!configured) {
        Purchases.configure({
          apiKey,
          ...(appUserId ? { appUserID: appUserId } : {}),
        });
        configured = true;
      } else if (appUserId && typeof Purchases.logIn === 'function') {
        await Purchases.logIn(appUserId);
      }
      return true;
    } catch {
      return false;
    }
  },

  async purchasePlan(
    planId: SubscriptionPlan,
    appUserId?: string | null
  ): Promise<IapPurchaseResult> {
    if (planId === 'aspirante') {
      return { ok: false, message: 'Selecione um plano pago para continuar.' };
    }

    const ready = await this.configure(appUserId);
    const Purchases = getNativePurchasesModule();
    if (!ready || !Purchases) {
      return {
        ok: false,
        fallbackToWeb: true,
        message:
          'Cobrança nativa disponível no build oficial iOS/Android. Abrindo checkout seguro no navegador.',
      };
    }

    try {
      const targetProductId = IAP_PRODUCT_IDS[planId];
      const offerings = await Purchases.getOfferings();
      const packages: any[] = offerings?.current?.availablePackages || [];
      const matchedPkg = packages.find(
        (pkg: any) =>
          pkg?.product?.identifier === targetProductId ||
          pkg?.identifier === planId
      );

      let customerInfo: any;
      if (matchedPkg) {
        const res = await Purchases.purchasePackage(matchedPkg);
        customerInfo = res?.customerInfo;
      } else if (typeof Purchases.purchaseProduct === 'function') {
        const res = await Purchases.purchaseProduct(targetProductId);
        customerInfo = res?.customerInfo;
      } else {
        return {
          ok: false,
          message: `Produto ${targetProductId} ainda não está publicado na loja.`,
        };
      }

      const activeEntitlements = Object.keys(
        customerInfo?.entitlements?.active || {}
      );
      return {
        ok: true,
        activeEntitlement: activeEntitlements.length > 0,
        message: 'Assinatura confirmada pela loja! Sincronizando seu acesso...',
      };
    } catch (err: any) {
      if (err?.userCancelled) {
        return {
          ok: false,
          cancelled: true,
          message: 'Compra cancelada pelo usuário.',
        };
      }
      return {
        ok: false,
        message:
          err?.message ||
          'Não foi possível concluir a compra pela loja agora. Tente novamente.',
      };
    }
  },

  async restorePurchases(appUserId?: string | null): Promise<IapPurchaseResult> {
    const ready = await this.configure(appUserId);
    const Purchases = getNativePurchasesModule();
    if (!ready || !Purchases) {
      return {
        ok: false,
        fallbackToWeb: true,
        message:
          'Sincronizando assinatura diretamente com sua conta Argus na nuvem...',
      };
    }

    try {
      const customerInfo = await Purchases.restorePurchases();
      const activeEntitlements = Object.keys(
        customerInfo?.entitlements?.active || {}
      );
      if (activeEntitlements.length > 0) {
        return {
          ok: true,
          activeEntitlement: true,
          message: 'Compras restauradas com sucesso!',
        };
      }
      return {
        ok: false,
        activeEntitlement: false,
        message:
          'Nenhuma assinatura ativa encontrada nesta conta da App Store / Google Play.',
      };
    } catch (err: any) {
      return {
        ok: false,
        message:
          err?.message || 'Não foi possível restaurar suas compras agora.',
      };
    }
  },
};
