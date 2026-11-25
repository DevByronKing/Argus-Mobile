import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark';

interface ThemeState {
  mode: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

/**
 * Store de tema alinhado ao Argus Web:
 * Abre por padrão em Modo Claro Editorial ('light') com alternância instantânea para 'dark'.
 */
export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: 'light',
      setTheme: (mode) => set({ mode }),
      toggleTheme: () =>
        set((state) => ({
          mode: state.mode === 'light' ? 'dark' : 'light',
        })),
    }),
    {
      name: 'argus-mobile-theme',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
