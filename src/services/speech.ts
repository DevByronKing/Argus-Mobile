import { Platform } from 'react-native';

let currentUtteranceId: string | null = null;

async function loadExpoSpeech() {
  if (Platform.OS === 'web') return null;
  try {
    return await import('expo-speech');
  } catch {
    return null;
  }
}

export const speechService = {
  getActiveId(): string | null {
    return currentUtteranceId;
  },

  async stop(): Promise<void> {
    currentUtteranceId = null;
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    const Speech = await loadExpoSpeech();
    if (Speech) {
      try {
        await Speech.stop();
      } catch {}
    }
  },

  async speak(
    id: string,
    text: string,
    onDone?: () => void
  ): Promise<boolean> {
    if (currentUtteranceId === id) {
      await this.stop();
      onDone?.();
      return false;
    }

    await this.stop();
    currentUtteranceId = id;

    if (Platform.OS === 'web') {
      if (
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof SpeechSynthesisUtterance !== 'undefined'
      ) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'pt-BR';
        utterance.rate = 1.04;
        utterance.onend = () => {
          if (currentUtteranceId === id) currentUtteranceId = null;
          onDone?.();
        };
        utterance.onerror = () => {
          if (currentUtteranceId === id) currentUtteranceId = null;
          onDone?.();
        };
        window.speechSynthesis.speak(utterance);
        return true;
      }
      currentUtteranceId = null;
      return false;
    }

    const Speech = await loadExpoSpeech();
    if (!Speech) {
      currentUtteranceId = null;
      return false;
    }

    try {
      Speech.speak(text, {
        language: 'pt-BR',
        rate: 1.03,
        onDone: () => {
          if (currentUtteranceId === id) currentUtteranceId = null;
          onDone?.();
        },
        onStopped: () => {
          if (currentUtteranceId === id) currentUtteranceId = null;
          onDone?.();
        },
        onError: () => {
          if (currentUtteranceId === id) currentUtteranceId = null;
          onDone?.();
        },
      });
      return true;
    } catch {
      currentUtteranceId = null;
      return false;
    }
  },
};
