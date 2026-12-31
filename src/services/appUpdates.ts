import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { Platform } from 'react-native';

export type UpdateCheckStatus =
  | 'downloaded'
  | 'up_to_date'
  | 'unavailable'
  | 'error';

export interface UpdateCheckResult {
  status: UpdateCheckStatus;
  message: string;
  updateId?: string | null;
}

export interface UpdateRuntimeInfo {
  isEnabled: boolean;
  appVersion: string;
  runtimeVersion: string | null;
  channel: string | null;
  updateId: string | null;
  createdAt: string | null;
}

const CHECK_THROTTLE_MS = 5 * 60 * 1000;

let lastCheckedAt = 0;
let inFlightCheck: Promise<UpdateCheckResult> | null = null;

export function isOtaSupported(): boolean {
  if (Platform.OS === 'web' || __DEV__) return false;
  try {
    return Boolean(Updates.isEnabled);
  } catch {
    return false;
  }
}

export function getUpdateRuntimeInfo(): UpdateRuntimeInfo {
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  try {
    const enabled = isOtaSupported();
    return {
      isEnabled: enabled,
      appVersion,
      runtimeVersion: Updates.runtimeVersion ?? null,
      channel: Updates.channel ?? null,
      updateId: Updates.updateId ?? null,
      createdAt: Updates.createdAt ? Updates.createdAt.toISOString() : null,
    };
  } catch {
    return {
      isEnabled: false,
      appVersion,
      runtimeVersion: null,
      channel: null,
      updateId: null,
      createdAt: null,
    };
  }
}

export async function checkAndDownloadUpdate(options?: {
  force?: boolean;
}): Promise<UpdateCheckResult> {
  if (!isOtaSupported()) {
    return {
      status: 'unavailable',
      message:
        Platform.OS === 'web'
          ? 'Atualizações OTA são exclusivas dos aplicativos Android e iOS.'
          : 'Disponível nos builds instalados (APK Preview ou Loja).',
    };
  }

  const force = Boolean(options?.force);
  const now = Date.now();
  if (!force && lastCheckedAt > 0 && now - lastCheckedAt < CHECK_THROTTLE_MS) {
    return {
      status: 'up_to_date',
      message: 'Você já está na versão mais recente do Argus.',
    };
  }

  if (inFlightCheck) {
    return inFlightCheck;
  }

  inFlightCheck = (async (): Promise<UpdateCheckResult> => {
    try {
      lastCheckedAt = Date.now();
      const check = await Updates.checkForUpdateAsync();
      if (!check.isAvailable) {
        return {
          status: 'up_to_date',
          message: 'Você já está na versão mais recente do Argus.',
        };
      }

      const fetched = await Updates.fetchUpdateAsync();
      if (fetched.isNew) {
        return {
          status: 'downloaded',
          message: 'Nova atualização baixada! Reinicie para aplicar as melhorias.',
          updateId: Updates.updateId ?? null,
        };
      }

      return {
        status: 'up_to_date',
        message: 'Você já está na versão mais recente do Argus.',
      };
    } catch {
      return {
        status: 'error',
        message:
          'Não foi possível verificar atualizações agora. Tente novamente com internet.',
      };
    } finally {
      inFlightCheck = null;
    }
  })();

  return inFlightCheck;
}

export async function applyDownloadedUpdate(): Promise<boolean> {
  if (!isOtaSupported()) return false;
  try {
    await Updates.reloadAsync();
    return true;
  } catch {
    return false;
  }
}

export const appUpdatesService = {
  isOtaSupported,
  getUpdateRuntimeInfo,
  checkAndDownloadUpdate,
  applyDownloadedUpdate,
};
