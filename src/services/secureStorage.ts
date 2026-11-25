import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'argus_auth_token';
let memoryWebToken: string | null = null;

/**
 * Armazenamento criptografado de tokens (Keychain no iOS / Keystore no Android).
 * NUNCA usa AsyncStorage sem criptografia para credenciais.
 */
export const secureStorage = {
  async getToken(): Promise<string | null> {
    if (Platform.OS === 'web') {
      try {
        if (typeof sessionStorage !== 'undefined') {
          return sessionStorage.getItem(TOKEN_KEY) || memoryWebToken;
        }
      } catch {}
      return memoryWebToken;
    }
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  async setToken(token: string): Promise<void> {
    if (Platform.OS === 'web') {
      memoryWebToken = token;
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem(TOKEN_KEY, token);
        }
      } catch {}
      return;
    }
    await SecureStore.setItemAsync(TOKEN_KEY, token, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },

  async deleteToken(): Promise<void> {
    if (Platform.OS === 'web') {
      memoryWebToken = null;
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem(TOKEN_KEY);
        }
      } catch {}
      return;
    }
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } catch {}
  },
};
