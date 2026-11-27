import type { SubscriptionPlan } from '@/lib/types';
import { API_BASE_URL } from './api';
import { secureStorage } from './secureStorage';

export const ELIGIBLE_NEURAL_PLANS: readonly SubscriptionPlan[] = [
  'pro',
  'elite',
  'black',
];

export function canUseNeuralAudio(
  plan: SubscriptionPlan,
  hasActivePlan: boolean,
  isAdmin?: boolean
): boolean {
  if (isAdmin) return true;
  if (!hasActivePlan) return false;
  return ELIGIBLE_NEURAL_PLANS.includes(plan);
}

export interface NeuralAudioResult {
  ok: boolean;
  notDeployedYet?: boolean;
  requiresUpgrade?: boolean;
  audioUri?: string;
  message: string;
}

/**
 * Solicita síntese de voz neural via proxy seguro do backend (`/api/tts` -> ElevenLabs),
 * mantendo a `ELEVENLABS_API_KEY` estritamente no servidor (nunca embutida no app mobile).
 */
export const elevenLabsAudio = {
  async requestNeuralSummaryAudio(params: {
    id: string;
    text: string;
  }): Promise<NeuralAudioResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const token = await secureStorage.getToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`${API_BASE_URL}/api/tts`, {
        method: 'POST',
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          summaryId: params.id,
          text: params.text.slice(0, 2500),
          provider: 'elevenlabs',
        }),
      });

      if (res.status === 404 || res.status === 501) {
        return {
          ok: false,
          notDeployedYet: true,
          message:
            'O endpoint /api/tts (ElevenLabs) ainda precisa ser ativado no backend Argus Web com a chave ELEVENLABS_API_KEY.',
        };
      }

      if (res.status === 402 || res.status === 403) {
        return {
          ok: false,
          requiresUpgrade: true,
          message:
            'Áudio Neural ElevenLabs é exclusivo dos planos PRO, Elite e Vitalício.',
        };
      }

      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        return {
          ok: false,
          message:
            payload?.error || `Falha ao gerar áudio neural (HTTP ${res.status}).`,
        };
      }

      const data = await res.json().catch(() => ({}));
      const uri = data?.audioUrl || data?.url || null;
      if (uri) {
        return {
          ok: true,
          audioUri: uri,
          message: 'Áudio neural gerado via ElevenLabs.',
        };
      }

      return {
        ok: false,
        notDeployedYet: true,
        message: 'Resposta de áudio do servidor sem URL reproduzível.',
      };
    } catch (err: any) {
      return {
        ok: false,
        message:
          err?.name === 'AbortError'
            ? 'Tempo esgotado ao gerar áudio neural.'
            : 'Sem conexão para gerar áudio neural ElevenLabs.',
      };
    } finally {
      clearTimeout(timer);
    }
  },
};
