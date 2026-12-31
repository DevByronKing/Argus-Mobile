import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Flashcard, SubscriptionPlan } from '../../lib/types.ts';
import { createAgentClient } from './client.ts';
import type {
  AgentActionAdapter,
  AgentAppOrigin,
  AgentConversationSummary,
  AgentExamContext,
  AgentPlatformAdapter,
  AgentQuotaStatus,
  AgentStudentContext,
  AgentToolName,
  AgentUiMessage,
} from './types.ts';

export interface UseAgentChatOptions {
  appOrigin: AgentAppOrigin;
  baseUrl?: string;
  getAccessToken?: () => Promise<string | null> | string | null;
  examContext?: AgentExamContext;
  studentProfile?: AgentStudentContext;
  initialMessages?: AgentUiMessage[];
  initialConversationId?: string | null;
  onMessagesChange?: (messages: AgentUiMessage[]) => void;
  onConversationIdChange?: (conversationId: string | null) => void;
  onQuotaExceeded?: (quota?: AgentQuotaStatus, reason?: string) => void;
  actionAdapter?: AgentActionAdapter;
  platformAdapter?: AgentPlatformAdapter;
}

function makeMessageId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Hook React agnóstico de plataforma (zero APIs de navegador ou Next.js).
 * Pronto para uso direto em Expo React Native e compartilhamento em monorepo.
 */
export function useAgentChat(options: UseAgentChatOptions) {
  const {
    appOrigin,
    baseUrl,
    getAccessToken,
    examContext,
    studentProfile,
    initialMessages,
    initialConversationId = null,
    onMessagesChange,
    onConversationIdChange,
    onQuotaExceeded,
    actionAdapter,
    platformAdapter,
  } = options;

  const [messages, setMessages] = useState<AgentUiMessage[]>(
    () => initialMessages ?? []
  );
  const [conversations, setConversations] = useState<AgentConversationSummary[]>(
    []
  );
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    initialConversationId
  );
  const [isTyping, setIsTyping] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [quota, setQuota] = useState<AgentQuotaStatus | null>(null);
  const [plan, setPlan] = useState<SubscriptionPlan>('aspirante');
  const [error, setError] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [lastFailedQuery, setLastFailedQuery] = useState<string | null>(null);

  const actionAdapterRef = useRef(actionAdapter);
  const platformAdapterRef = useRef(platformAdapter);
  const onMessagesChangeRef = useRef(onMessagesChange);
  const onConversationIdChangeRef = useRef(onConversationIdChange);
  const onQuotaExceededRef = useRef(onQuotaExceeded);

  useEffect(() => {
    actionAdapterRef.current = actionAdapter;
    platformAdapterRef.current = platformAdapter;
    onMessagesChangeRef.current = onMessagesChange;
    onConversationIdChangeRef.current = onConversationIdChange;
    onQuotaExceededRef.current = onQuotaExceeded;
  }, [
    actionAdapter,
    platformAdapter,
    onMessagesChange,
    onConversationIdChange,
    onQuotaExceeded,
  ]);

  const didMountMessagesRef = useRef(false);
  const didMountConvIdRef = useRef(false);
  const skipNextMessagesEffectRef = useRef(false);

  const applyMessages = useCallback(
    (updater: AgentUiMessage[] | ((prev: AgentUiMessage[]) => AgentUiMessage[])) => {
      setMessages(updater);
    },
    []
  );

  const applyConversationId = useCallback((id: string | null) => {
    setActiveConversationId(id);
  }, []);

  useEffect(() => {
    if (!didMountMessagesRef.current) {
      didMountMessagesRef.current = true;
      return;
    }
    if (skipNextMessagesEffectRef.current) {
      skipNextMessagesEffectRef.current = false;
      return;
    }
    onMessagesChangeRef.current?.(messages);
  }, [messages]);

  useEffect(() => {
    if (!didMountConvIdRef.current) {
      didMountConvIdRef.current = true;
      return;
    }
    onConversationIdChangeRef.current?.(activeConversationId);
  }, [activeConversationId]);

  const replaceMessagesSilently = useCallback((next: AgentUiMessage[], convId: string | null = null) => {
    skipNextMessagesEffectRef.current = true;
    setMessages(next);
    setActiveConversationId(convId);
  }, []);

  const client = useMemo(
    () =>
      createAgentClient({
        baseUrl,
        appOrigin,
        getAccessToken,
      }),
    [baseUrl, appOrigin, getAccessToken]
  );

  useEffect(() => {
    return () => {
      platformAdapterRef.current?.stopSpeak?.();
    };
  }, []);

  const loadConversations = useCallback(async () => {
    setIsLoadingHistory(true);
    try {
      const data = await client.listConversations();
      if (data.success && Array.isArray(data.conversations)) {
        setConversations(data.conversations);
      } else if (data.error) {
        setError(data.error);
      }
    } finally {
      setIsLoadingHistory(false);
    }
  }, [client]);

  const selectConversation = useCallback(
    async (id: string) => {
      setError(null);
      setLastFailedQuery(null);
      setIsLoadingHistory(true);
      applyConversationId(id);
      try {
        const data = await client.getConversationMessages(id);
        if (data.success && Array.isArray(data.messages)) {
          const mapped: AgentUiMessage[] = data.messages.map((m) => ({
            id: m.id,
            sender: m.role,
            text: m.content,
            timestamp: m.created_at || new Date().toISOString(),
            toolResult:
              Array.isArray(m.tool_calls) && m.tool_calls.length > 0
                ? m.tool_calls[0]
                : null,
          }));
          applyMessages(mapped);
          platformAdapterRef.current?.onHaptic?.('light');
        } else if (data.error) {
          setError(data.error);
        }
      } finally {
        setIsLoadingHistory(false);
      }
    },
    [client, applyConversationId, applyMessages]
  );

  const archiveConversation = useCallback(
    async (id: string) => {
      const data = await client.archiveConversation(id);
      if (data.success) {
        setConversations((prev) => prev.filter((c) => c.id !== id));
        if (activeConversationId === id) {
          applyConversationId(null);
          applyMessages([]);
        }
        platformAdapterRef.current?.onHaptic?.('light');
      } else if (data.error) {
        setError(data.error);
      }
    },
    [client, activeConversationId, applyConversationId, applyMessages]
  );

  const startNewConversation = useCallback(() => {
    platformAdapterRef.current?.stopSpeak?.();
    setSpeakingId(null);
    setError(null);
    setLastFailedQuery(null);
    applyConversationId(null);
    applyMessages([]);
  }, [applyConversationId, applyMessages]);

  const clearLocalMessages = useCallback(() => {
    startNewConversation();
  }, [startNewConversation]);

  const toggleSpeech = useCallback(
    (id: string, text: string) => {
      const adapter = platformAdapterRef.current;
      if (!adapter?.speak) return;

      if (speakingId === id) {
        adapter.stopSpeak?.();
        setSpeakingId(null);
        return;
      }

      adapter.stopSpeak?.();
      setSpeakingId(id);
      adapter.speak(id, text, () => {
        setSpeakingId((curr) => (curr === id ? null : curr));
      });
    },
    [speakingId]
  );

  const sendMessage = useCallback(
    async (
      rawQuery: string,
      opts?: {
        requestedTool?: AgentToolName;
        toolPayload?: Record<string, unknown>;
      }
    ) => {
      const query = rawQuery.trim();
      if (!query || isTyping) return;

      setError(null);
      setLastFailedQuery(null);
      platformAdapterRef.current?.onHaptic?.('light');

      const userMsg: AgentUiMessage = {
        id: makeMessageId('u'),
        sender: 'user',
        text: query,
        timestamp: new Date().toISOString(),
      };

      const historySnapshot = [...messages, userMsg].slice(-6).map((m) => ({
        sender: m.sender,
        text: m.text,
      }));

      applyMessages((prev) => [...prev, userMsg]);
      setIsTyping(true);

      try {
        const res = await client.sendMessage({
          query,
          conversationId: activeConversationId || undefined,
          appOrigin,
          requestedTool: opts?.requestedTool,
          toolPayload: opts?.toolPayload,
          examContext,
          studentProfile,
          history: historySnapshot,
        });

        if ((res.success || res.code === 'AGENT_QUOTA_EXCEEDED') && res.quota) {
          setQuota(res.quota);
        }
        if ((res.success || res.code === 'AGENT_QUOTA_EXCEEDED') && res.plan) {
          setPlan(res.plan);
        }
        if (res.conversationId) applyConversationId(res.conversationId);

        if (!res.success) {
          platformAdapterRef.current?.onHaptic?.('warning');
          const errMessage =
            res.error || 'Não foi possível concluir a requisição.';
          setError(errMessage);

          if (res.code === 'AGENT_QUOTA_EXCEEDED' && onQuotaExceededRef.current) {
            onQuotaExceededRef.current(res.quota, errMessage);
            return;
          }

          setLastFailedQuery(query);
          applyMessages((prev) => [
            ...prev,
            {
              id: makeMessageId('a-err'),
              sender: 'assistant',
              text: errMessage,
              timestamp: new Date().toISOString(),
              isError: true,
            },
          ]);
          return;
        }

        const assistantMsg: AgentUiMessage = {
          id: makeMessageId('a'),
          sender: 'assistant',
          text:
            res.text ||
            res.reply ||
            'Não recebi resposta completa. Tente reformular sua dúvida jurídica.',
          timestamp: new Date().toISOString(),
          quickAction: res.quickAction,
          toolResult: res.toolResult,
        };

        applyMessages((prev) => [...prev, assistantMsg]);
        platformAdapterRef.current?.onHaptic?.('success');

        if (
          res.toolResult?.tool === 'save_flashcard_sm2' &&
          res.toolResult.ok &&
          res.toolResult.data &&
          typeof res.toolResult.data === 'object' &&
          'flashcard' in res.toolResult.data
        ) {
          const card = (res.toolResult.data as { flashcard?: Flashcard }).flashcard;
          if (card) {
            actionAdapterRef.current?.onFlashcardSaved?.(card);
          }
        }
      } catch (err: any) {
        platformAdapterRef.current?.onHaptic?.('warning');
        setLastFailedQuery(query);
        const msg =
          err?.message ||
          'Sem conexão no momento. Verifique sua internet para consultar o Tutor IA.';
        setError(msg);
        applyMessages((prev) => [
          ...prev,
          {
            id: makeMessageId('a-err'),
            sender: 'assistant',
            text: msg,
            timestamp: new Date().toISOString(),
            isError: true,
          },
        ]);
      } finally {
        setIsTyping(false);
      }
    },
    [
      isTyping,
      messages,
      client,
      activeConversationId,
      appOrigin,
      examContext,
      studentProfile,
      applyMessages,
      applyConversationId,
    ]
  );

  return {
    messages,
    conversations,
    activeConversationId,
    isTyping,
    isLoadingHistory,
    quota,
    plan,
    error,
    speakingId,
    lastFailedQuery,
    sendMessage,
    loadConversations,
    selectConversation,
    archiveConversation,
    startNewConversation,
    clearLocalMessages,
    replaceMessagesSilently,
    toggleSpeech,
  };
}
