import type {
  AgentAppOrigin,
  AgentChatRequest,
  AgentChatResponse,
  AgentConversationSummary,
  AgentQuotaStatus,
  AgentStoredMessage,
} from './types.ts';

export interface AgentClientOptions {
  /** URL base da API unificada (ex.: "https://argus-edu.vercel.app"). */
  baseUrl?: string;
  appOrigin: AgentAppOrigin;
  getAccessToken?: () => Promise<string | null> | string | null;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

const DEFAULT_TIMEOUT_MS = 28000;

const DEFAULT_FALLBACK_QUOTA: AgentQuotaStatus = {
  allowed: true,
  plan: 'aspirante',
  usedTurns: 0,
  limitTurns: 8,
  remainingTurns: 8,
  entitlements: {
    plan: 'aspirante',
    dailyTurnsLimit: 8,
    dailyFlashcardsLimit: 3,
    allowedTools: [
      'get_today_briefing',
      'lookup_law_and_traps',
      'start_trap_drill',
      'save_flashcard_sm2',
    ],
    voiceEnabled: false,
    photoEnabled: false,
    priorityModel: false,
  },
};

export function resolveMobileAppOrigin(
  envValue?: string
): 'argus_mobile' | 'argus_agent_mobile' {
  return envValue === 'argus_agent_mobile'
    ? 'argus_agent_mobile'
    : 'argus_mobile';
}

function buildTimeoutController(timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return {
    signal: controller.signal,
    clear: () => clearTimeout(timer),
  };
}

function normalizeLegacyQuickAction(raw: any): { label: string; actionTab: string } {
  const recommended = raw?.quickAction || raw?.recommendedAction;
  if (recommended?.label) {
    return {
      label: String(recommended.label),
      actionTab: String(recommended.actionTab || recommended.tab || 'simulator'),
    };
  }
  return { label: 'Abrir Simulador', actionTab: 'simulator' };
}

/**
 * Cliente HTTP tipado compartilhado entre Argus Mobile e Argus Tutor Mobile.
 * Inclui fallback automático para POST /api/copilot caso /api/agent/* retorne 404.
 */
export function createAgentClient(options: AgentClientOptions) {
  const cleanBaseUrl = (options.baseUrl || '').replace(/\/+$/, '');
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const doFetch = options.fetchImpl ?? fetch;

  async function buildHeaders(): Promise<Record<string, string>> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Argus-App-Origin': options.appOrigin,
    };
    if (options.getAccessToken) {
      const token = await options.getAccessToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }
    return headers;
  }

  async function sendLegacyCopilotFallback(
    payload: AgentChatRequest,
    headers: Record<string, string>,
    appOrigin: AgentAppOrigin
  ): Promise<AgentChatResponse> {
    const timeout = buildTimeoutController(timeoutMs);
    try {
      const legacyHistory = (payload.history || [])
        .filter((h) => h.sender === 'user' || h.sender === 'assistant')
        .map((h) => ({ sender: h.sender, text: h.text }));

      const res = await doFetch(`${cleanBaseUrl}/api/copilot`, {
        method: 'POST',
        headers,
        signal: timeout.signal,
        body: JSON.stringify({
          query: payload.query,
          studentProfile: payload.studentProfile || {},
          examContext: payload.examContext || {},
          history: legacyHistory,
        }),
      });

      const data = await res.json().catch(() => ({} as Record<string, any>));
      if (!res.ok) {
        return {
          success: false,
          conversationId: null,
          appOrigin,
          source: 'fallback',
          text: '',
          reply: '',
          toolResult: null,
          quickAction: { label: 'Abrir Simulador', actionTab: 'simulator' },
          recommendedAction: { label: 'Abrir Simulador', tab: 'simulator' },
          quota: data?.quota || DEFAULT_FALLBACK_QUOTA,
          plan: data?.plan || 'aspirante',
          code: data?.code || (res.status === 429 ? 'AGENT_QUOTA_EXCEEDED' : 'HTTP_ERROR'),
          error: data?.error || `Erro HTTP ${res.status}`,
        };
      }

      const text = String(data?.text || data?.reply || data?.response || '');
      const quickAction = normalizeLegacyQuickAction(data);

      return {
        success: true,
        conversationId: null,
        appOrigin,
        source: 'fallback',
        text,
        reply: text,
        toolResult: null,
        quickAction,
        recommendedAction: { label: quickAction.label, tab: quickAction.actionTab },
        quota: DEFAULT_FALLBACK_QUOTA,
        plan: 'aspirante',
      };
    } finally {
      timeout.clear();
    }
  }

  return {
    async sendMessage(payload: AgentChatRequest): Promise<AgentChatResponse> {
      const headers = await buildHeaders();
      const appOrigin = payload.appOrigin || options.appOrigin;
      const timeout = buildTimeoutController(timeoutMs);

      try {
        const res = await doFetch(`${cleanBaseUrl}/api/agent/chat`, {
          method: 'POST',
          headers,
          signal: timeout.signal,
          body: JSON.stringify({
            ...payload,
            appOrigin,
          }),
        });

        if (res.status === 404) {
          timeout.clear();
          return sendLegacyCopilotFallback(payload, headers, appOrigin);
        }

        const data = await res.json().catch(() => ({} as Record<string, any>));
        if (!res.ok) {
          return {
            success: false,
            conversationId: data?.conversationId ?? null,
            appOrigin: data?.appOrigin || appOrigin,
            source: 'fallback',
            text: '',
            reply: '',
            toolResult: null,
            quickAction: normalizeLegacyQuickAction(data),
            recommendedAction: {
              label: normalizeLegacyQuickAction(data).label,
              tab: normalizeLegacyQuickAction(data).actionTab,
            },
            quota: data?.quota || DEFAULT_FALLBACK_QUOTA,
            plan: data?.plan || 'aspirante',
            code:
              data?.code ||
              (res.status === 429 ? 'AGENT_QUOTA_EXCEEDED' : 'HTTP_ERROR'),
            error: data?.error || `Erro HTTP ${res.status}`,
          };
        }

        return data as AgentChatResponse;
      } catch (err: any) {
        const rawMessage = String(err?.message || '');
        const isTimeout =
          err?.name === 'AbortError' || /abort|cancel/i.test(rawMessage);
        return {
          success: false,
          conversationId: null,
          appOrigin,
          source: 'fallback',
          text: '',
          reply: '',
          toolResult: null,
          quickAction: { label: 'Abrir Simulador', actionTab: 'simulator' },
          recommendedAction: { label: 'Abrir Simulador', tab: 'simulator' },
          quota: DEFAULT_FALLBACK_QUOTA,
          plan: 'aspirante',
          code: isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
          error: isTimeout
            ? 'Tempo de resposta esgotado. Verifique sua conexão e tente novamente.'
            : 'Sem conexão no momento. Verifique sua internet para consultar o Tutor IA.',
        };
      } finally {
        timeout.clear();
      }
    },

    async listConversations(): Promise<{
      success: boolean;
      conversations: AgentConversationSummary[];
      mode?: string;
      error?: string;
    }> {
      const headers = await buildHeaders();
      const timeout = buildTimeoutController(timeoutMs);
      try {
        const res = await doFetch(`${cleanBaseUrl}/api/agent/conversations`, {
          method: 'GET',
          headers,
          signal: timeout.signal,
        });
        if (res.status === 404) {
          return {
            success: true,
            conversations: [],
            mode: 'legacy_fallback',
          };
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            success: false,
            conversations: [],
            error: data?.error || `Erro HTTP ${res.status}`,
          };
        }
        return data;
      } catch {
        return {
          success: false,
          conversations: [],
          error: 'Sem conexão para sincronizar conversas.',
        };
      } finally {
        timeout.clear();
      }
    },

    async getConversationMessages(conversationId: string): Promise<{
      success: boolean;
      conversationId: string;
      messages: AgentStoredMessage[];
      mode?: string;
      error?: string;
    }> {
      const headers = await buildHeaders();
      const timeout = buildTimeoutController(timeoutMs);
      try {
        const res = await doFetch(
          `${cleanBaseUrl}/api/agent/conversations/${encodeURIComponent(conversationId)}/messages`,
          {
            method: 'GET',
            headers,
            signal: timeout.signal,
          }
        );
        if (res.status === 404) {
          return {
            success: true,
            conversationId,
            messages: [],
            mode: 'legacy_fallback',
          };
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            success: false,
            conversationId,
            messages: [],
            error: data?.error || `Erro HTTP ${res.status}`,
          };
        }
        return data;
      } catch {
        return {
          success: false,
          conversationId,
          messages: [],
          error: 'Falha ao carregar mensagens da conversa.',
        };
      } finally {
        timeout.clear();
      }
    },

    async archiveConversation(
      id: string
    ): Promise<{ success: boolean; error?: string }> {
      const headers = await buildHeaders();
      const timeout = buildTimeoutController(timeoutMs);
      try {
        const res = await doFetch(
          `${cleanBaseUrl}/api/agent/conversations?id=${encodeURIComponent(id)}`,
          {
            method: 'DELETE',
            headers,
            signal: timeout.signal,
          }
        );
        if (res.status === 404) {
          return {
            success: false,
            error: 'Histórico em nuvem indisponível nesta versão do servidor.',
          };
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            success: false,
            error: data?.error || `Erro HTTP ${res.status}`,
          };
        }
        return data;
      } catch {
        return {
          success: false,
          error: 'Sem conexão para arquivar esta conversa.',
        };
      } finally {
        timeout.clear();
      }
    },
  };
}
