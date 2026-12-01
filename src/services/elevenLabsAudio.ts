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
  requiresAuth?: boolean;
  audioUri?: string;
  message: string;
}

function blobToDataUri(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string' && reader.result.length > 0) {
        resolve(reader.result);
      } else {
        reject(new Error('Falha ao converter fluxo de áudio.'));
      }
    };
    reader.onerror = () => reject(new Error('Falha ao ler fluxo de áudio.'));
    reader.readAsDataURL(blob);
  });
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
    const timer = setTimeout(() => controller.abort(), 25000);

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

      if (res.status === 404 || res.status === 501 || res.status === 503) {
        return {
          ok: false,
          notDeployedYet: true,
          message:
            'Endpoint /api/tts (ElevenLabs) ainda não está ativo no servidor.',
        };
      }

      if (res.status === 401) {
        return {
          ok: false,
          requiresAuth: true,
          message: 'Faça login na sua conta Argus para usar o Áudio Neural.',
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

      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (contentType.startsWith('audio/')) {
        const blob = await res.blob();
        const dataUri = await blobToDataUri(blob);
        return {
          ok: true,
          audioUri: dataUri,
          message: 'Áudio neural gerado via ElevenLabs.',
        };
      }

      const data = await res.json().catch(() => ({}));
      const mimeType =
        typeof data?.mimeType === 'string' ? data.mimeType : 'audio/mpeg';
      const uri =
        data?.audioUrl ||
        data?.url ||
        (typeof data?.audioBase64 === 'string' && data.audioBase64.length > 0
          ? data.audioBase64.startsWith('data:')
            ? data.audioBase64
            : `data:${mimeType};base64,${data.audioBase64}`
          : null);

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
