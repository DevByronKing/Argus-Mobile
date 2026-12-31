import { ALL_OFFICIAL_QUESTIONS } from '@/lib/questions';
import type {
  ConcursoRadarItem,
  DiscursiveEvaluation,
  ExamNotice,
  Question,
  SessionResponse,
  SubscriptionPlan,
} from '@/lib/types';
import {
  evaluateDiscursiveLocally,
  generateDiagnosisLocally,
} from '@/lib/localAiFallback';
import {
  buildSafeMobileCheckoutUrl,
  extractSafeAuthToken,
} from '@/lib/planIntegrity';
import {
  createAgentClient,
  resolveMobileAppOrigin,
} from '@/modules/agent-core';
import { secureStorage } from './secureStorage';

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL || 'https://argus-edu.vercel.app'
).replace(/\/$/, '');

export const ARGUS_MOBILE_APP_ORIGIN = resolveMobileAppOrigin(
  process.env.EXPO_PUBLIC_ARGUS_APP_ORIGIN
);

export const agentApi = createAgentClient({
  baseUrl: API_BASE_URL,
  appOrigin: ARGUS_MOBILE_APP_ORIGIN,
  getAccessToken: () => secureStorage.getToken(),
});

export const LEGAL_URLS = {
  privacy: `${API_BASE_URL}/privacidade`,
  terms: `${API_BASE_URL}/termos`,
} as const;

export interface LegalDiagnosticResponse {
  source?: string;
  errorType: 'pegadinha_banca' | 'lacuna_teorica' | 'leitura_apressada' | 'curva_esquecimento';
  officialArticle: string;
  exactLawQuote: string;
  bancaTrapIdentified: string;
  actionableAdvice: string;
  flashcardFront: string;
  flashcardBack: string;
  reviewIntervalDays: number;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  requiresUpgrade?: boolean;

  constructor(
    message: string,
    status: number,
    code?: string,
    requiresUpgrade?: boolean
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.requiresUpgrade = requiresUpgrade;
  }
}

export function extractAuthToken(payload: any): string | null {
  return extractSafeAuthToken(payload);
}

async function apiFetch<T>(
  path: string,
  options: RequestInit & { timeoutMs?: number; skipAuth?: boolean } = {}
): Promise<T> {
  const { timeoutMs = 15000, skipAuth = false, headers, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const token = skipAuth ? null : await secureStorage.getToken();
    const mergedHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(headers as Record<string, string>),
    };
    if (token) {
      mergedHeaders.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: mergedHeaders,
      signal: controller.signal,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new ApiError(
        data?.error || `Erro HTTP ${res.status}`,
        res.status,
        data?.code,
        res.status === 402 || data?.code === 'PAYMENT_REQUIRED'
      );
    }
    return data as T;
  } catch (err: any) {
    if (err instanceof ApiError) throw err;
    const rawMessage = String(err?.message || '');
    if (err?.name === 'AbortError' || /abort|cancel/i.test(rawMessage)) {
      throw new ApiError(
        'Tempo de resposta esgotado. Verifique sua conexão e tente novamente.',
        408,
        'TIMEOUT'
      );
    }
    const friendlyMessage =
      !rawMessage || /network request failed|failed to fetch|load failed/i.test(rawMessage)
        ? 'Falha de conexão com o servidor Argus. Verifique sua internet e tente novamente.'
        : rawMessage;
    throw new ApiError(friendlyMessage, 0, 'NETWORK_ERROR');
  } finally {
    clearTimeout(timer);
  }
}

export const authApi = {
  async login(email: string, password: string) {
    const data = await apiFetch<any>('/api/auth/login', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({ email, password }),
    });
    const token = extractAuthToken(data);
    if (token) {
      await secureStorage.setToken(token);
    }
    return { ...data, token };
  },

  async register(payload: {
    fullName: string;
    email: string;
    password: string;
    targetExam?: string;
    birthDate: string;
    parentalConsent?: boolean;
    guardianName?: string;
    guardianContact?: string;
  }) {
    const data = await apiFetch<any>('/api/auth/register', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify(payload),
    });
    const token = extractAuthToken(data);
    if (token) {
      await secureStorage.setToken(token);
    }
    return { ...data, token };
  },

  async getSession(): Promise<SessionResponse> {
    return apiFetch<SessionResponse>('/api/auth/session', {
      method: 'GET',
      timeoutMs: 10000,
    });
  },

  async logout(): Promise<void> {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST', timeoutMs: 6000 });
    } catch {
      // Logout local deve prosseguir mesmo se offline
    } finally {
      await secureStorage.deleteToken();
    }
  },

  async forgotPassword(email: string) {
    return apiFetch<{ success: boolean; message?: string }>(
      '/api/auth/forgot-password',
      {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({ email }),
      }
    );
  },

  async deleteAccount(params?: {
    email?: string;
    name?: string;
    reason?: string;
  }): Promise<{
    deletedImmediately: boolean;
    requestedViaSupport: boolean;
    message: string;
  }> {
    try {
      const res = await apiFetch<{ success?: boolean; message?: string }>(
        '/api/auth/delete-account',
        {
          method: 'DELETE',
          timeoutMs: 15000,
          body: JSON.stringify({ reason: params?.reason || '' }),
        }
      );
      await secureStorage.deleteToken();
      return {
        deletedImmediately: true,
        requestedViaSupport: false,
        message:
          res?.message ||
          'Sua conta e seus dados pessoais foram excluídos permanentemente.',
      };
    } catch (err: any) {
      if (err instanceof ApiError && (err.status === 404 || err.status === 501)) {
        let ticketSent = false;
        if (params?.email) {
          try {
            await supportApi.openTicket({
              studentName: params.name || 'Aluno Argus',
              studentEmail: params.email,
              category: 'Exclusão de Conta (LGPD)',
              message: `Solicitação de exclusão definitiva de conta e dados pessoais (LGPD) enviada via Argus Mobile.${params.reason ? ` Motivo informado: ${params.reason}` : ''}`,
              currentTab: 'profile',
            });
            ticketSent = true;
          } catch {
            // Prossegue com limpeza local mesmo sem rede
          }
        }
        await secureStorage.deleteToken();
        return {
          deletedImmediately: false,
          requestedViaSupport: ticketSent,
          message: ticketSent
            ? 'Todos os seus dados locais foram removidos deste aparelho e sua solicitação de exclusão definitiva (LGPD) foi protocolada junto à equipe Argus.'
            : 'Seus dados locais foram removidos deste aparelho. Para concluir a exclusão na nuvem, acesse argus-edu.vercel.app/privacidade ou o suporte Argus.',
        };
      }
      throw err;
    }
  },
};

export const questionsApi = {
  async fetchQuestions(params: {
    banca?: string;
    subject?: string;
    institution?: string;
    limit?: number;
  } = {}): Promise<{ questions: Question[]; source: 'api' | 'offline' }> {
    const query = new URLSearchParams();
    if (params.banca && params.banca !== 'Todas') {
      query.set('banca', params.banca);
    }
    if (params.subject && params.subject !== 'Todas') {
      query.set('subject', params.subject);
    }
    const limit = params.limit || 10;
    query.set('limit', String(limit));

    const matchLocal = () => {
      let pool = [...ALL_OFFICIAL_QUESTIONS];
      if (params.banca && params.banca !== 'Todas') {
        const b = params.banca.toLowerCase();
        pool = pool.filter((q) => q.banca.toLowerCase() === b);
      }
      if (params.institution && params.institution.trim()) {
        const needles = params.institution
          .toLowerCase()
          .split('|')
          .map((n) => n.trim())
          .filter(Boolean);
        pool = pool.filter((q) => {
          const inst = (q.institution || '').toLowerCase();
          return needles.some((needle) => inst === needle || inst.includes(needle));
        });
      }
      if (params.subject && params.subject !== 'Todas') {
        const s = params.subject.toLowerCase();
        const bySub = pool.filter((q) =>
          q.subjectName.toLowerCase().includes(s)
        );
        if (bySub.length > 0) pool = bySub;
      }
      return pool;
    };

    const curatedLocal = matchLocal();
    if (params.institution) {
      if (curatedLocal.length > 0) {
        return {
          questions: curatedLocal.slice(0, limit),
          source: 'offline',
        };
      }
    }

    try {
      const data = await apiFetch<{ success: boolean; questions?: Question[] }>(
        `/api/questions?${query.toString()}`,
        { method: 'GET', timeoutMs: 10000 }
      );
      if (Array.isArray(data?.questions) && data.questions.length > 0) {
        return { questions: data.questions, source: 'api' };
      }
    } catch {
      // Fallback offline garantido
    }

    return {
      questions: curatedLocal.slice(0, limit),
      source: 'offline',
    };
  },
};

export const aiApi = {
  async generateDiagnosis(payload: {
    questionId?: string;
    questionStatement: string;
    banca: string;
    subject: string;
    topic: string;
    selectedOptionText: string;
    isCorrect: boolean;
    confidenceLevel: 'alta' | 'media' | 'chute';
    knownLawArticle?: string;
    knownExplanation?: string;
    knownTrap?: string;
  }): Promise<LegalDiagnosticResponse> {
    try {
      const res = await apiFetch<{
        success: boolean;
        data: LegalDiagnosticResponse;
      }>('/api/diagnosis', {
        method: 'POST',
        timeoutMs: 18000,
        body: JSON.stringify(payload),
      });
      if (res?.data) return res.data;
    } catch (err: any) {
      if (err instanceof ApiError && err.requiresUpgrade) {
        throw err;
      }
      // Timeout, cancelamento de fetch ou queda de rede -> motor local Argus
    }
    return generateDiagnosisLocally(payload);
  },

  async askCopilot(payload: {
    query: string;
    studentProfile: Record<string, any>;
    examContext: Record<string, any>;
    history: { sender: 'user' | 'assistant'; text: string }[];
  }): Promise<{
    text: string;
    source?: string;
    quickAction?: { label: string; actionTab: string };
  }> {
    const res = await apiFetch<any>('/api/copilot', {
      method: 'POST',
      timeoutMs: 28000,
      body: JSON.stringify(payload),
    });
    const recommended = res.quickAction || res.recommendedAction;
    const quickAction = recommended?.label
      ? {
          label: recommended.label,
          actionTab: recommended.actionTab || recommended.tab || 'simulator',
        }
      : undefined;
    return {
      text: res.text || res.reply || res.response || '',
      source: res.source,
      quickAction,
    };
  },

  async evaluateDiscursive(payload: {
    essayText: string;
    promptTitle: string;
    banca: string;
    motivatingText: string;
    mandatoryTopics: { id: string; description: string; maxPoints: number }[];
    minLines: number;
    maxLines: number;
    totalLinesUsed: number;
    officialAnswerModel?: string;
  }): Promise<{ evaluation: DiscursiveEvaluation; source?: string }> {
    try {
      const { officialAnswerModel: _omit, ...apiBody } = payload;
      const res = await apiFetch<{
        success: boolean;
        data: DiscursiveEvaluation;
        source?: string;
      }>('/api/discursive', {
        method: 'POST',
        timeoutMs: 20000,
        body: JSON.stringify(apiBody),
      });
      if (res?.data) {
        return { evaluation: res.data, source: res.source || 'cloud_ai' };
      }
    } catch (err: any) {
      if (err instanceof ApiError && err.requiresUpgrade) {
        throw err;
      }
      // Fallback local confiável (evita "Fetch request has been canceled")
    }
    return {
      evaluation: evaluateDiscursiveLocally(payload),
      source: 'argus_local_engine',
    };
  },
};

export const editalApi = {
  async fetchGlobalEditais(): Promise<{
    editais: ExamNotice[];
    source: 'supabase' | 'fallback';
  }> {
    try {
      const res = await apiFetch<{
        success: boolean;
        source?: 'supabase' | 'fallback';
        editais?: ExamNotice[];
      }>('/api/edital', {
        method: 'GET',
        skipAuth: true,
        timeoutMs: 10000,
      });
      if (Array.isArray(res?.editais) && res.editais.length > 0) {
        return {
          editais: res.editais,
          source: res.source === 'supabase' ? 'supabase' : 'fallback',
        };
      }
    } catch {
      // Fallback offline garantido
    }
    return { editais: [], source: 'fallback' };
  },

  async parseEdital(payload: {
    examTitle: string;
    role: string;
    banca: string;
    editalText: string;
    pdfBase64?: string;
    pdfFileName?: string;
  }): Promise<ExamNotice> {
    const res = await apiFetch<{ success: boolean; data: ExamNotice }>(
      '/api/edital',
      {
        method: 'POST',
        timeoutMs: 45000,
        body: JSON.stringify(payload),
      }
    );
    return res.data;
  },
};

export const radarApi = {
  async fetchConcursos(params?: {
    status?: string;
    category?: string;
    q?: string;
  }): Promise<{
    items: ConcursoRadarItem[];
    source: 'supabase' | 'fallback';
    updatedAt?: string;
  }> {
    try {
      const query = new URLSearchParams();
      if (params?.status && params.status !== 'todos') {
        query.set('status', params.status);
      }
      if (params?.category && params.category !== 'todas') {
        query.set('category', params.category);
      }
      if (params?.q) {
        query.set('q', params.q);
      }
      const qs = query.toString();
      const res = await apiFetch<{
        success: boolean;
        source?: 'supabase' | 'fallback';
        updatedAt?: string;
        items?: ConcursoRadarItem[];
      }>(`/api/radar${qs ? `?${qs}` : ''}`, {
        method: 'GET',
        skipAuth: true,
        timeoutMs: 8000,
      });
      if (Array.isArray(res?.items) && res.items.length > 0) {
        return {
          items: res.items,
          source: res.source === 'supabase' ? 'supabase' : 'fallback',
          updatedAt: res.updatedAt,
        };
      }
    } catch {
      // Fallback offline garantido
    }
    return { items: [], source: 'fallback' };
  },
};

export const supportApi = {
  async openTicket(payload: {
    studentName: string;
    studentEmail: string;
    category: string;
    message: string;
    currentTab?: string;
    targetExam?: string;
  }) {
    return apiFetch<{ success: boolean; message?: string }>('/api/support', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export const checkoutApi = {
  getExternalCheckoutUrl(
    planId: SubscriptionPlan = 'lancamento',
    opts?: { email?: string; name?: string; targetExam?: string }
  ): string {
    return buildSafeMobileCheckoutUrl(API_BASE_URL, planId, opts);
  },
};
