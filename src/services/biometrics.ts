import { Platform } from 'react-native';

async function loadLocalAuth() {
  if (Platform.OS === 'web') return null;
  try {
    return await import('expo-local-authentication');
  } catch {
    return null;
  }
}

export const biometricsService = {
  async isSupported(): Promise<boolean> {
    const LocalAuth = await loadLocalAuth();
    if (!LocalAuth) return false;
    try {
      const hasHardware = await LocalAuth.hasHardwareAsync();
      if (!hasHardware) return false;
      const isEnrolled = await LocalAuth.isEnrolledAsync();
      return isEnrolled;
    } catch {
      return false;
    }
  },

  async authenticate(
    promptMessage: string = 'Desbloqueie seu Passaporte Cognitivo Argus'
  ): Promise<boolean> {
    const LocalAuth = await loadLocalAuth();
    if (!LocalAuth) return true;
    try {
      const result = await LocalAuth.authenticateAsync({
        promptMessage,
        cancelLabel: 'Cancelar',
        fallbackLabel: 'Usar senha do aparelho',
      });
      return Boolean(result.success);
    } catch {
      return false;
    }
  },
};
