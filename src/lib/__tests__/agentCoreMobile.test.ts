import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import {
  createAgentClient,
  resolveMobileAppOrigin,
} from '../../modules/agent-core/client.ts';

test('resolveMobileAppOrigin aceita apenas argus_mobile e argus_agent_mobile', () => {
  assert.equal(resolveMobileAppOrigin(undefined), 'argus_mobile');
  assert.equal(resolveMobileAppOrigin('argus_mobile'), 'argus_mobile');
  assert.equal(resolveMobileAppOrigin('argus_agent_mobile'), 'argus_agent_mobile');
  assert.equal(resolveMobileAppOrigin('forged_admin'), 'argus_mobile');
});

test('createAgentClient.sendMessage envia Authorization Bearer e X-Argus-App-Origin para /api/agent/chat', async () => {
  let capturedUrl = '';
  let capturedInit: RequestInit | undefined;

  const client = createAgentClient({
    baseUrl: 'https://argus-edu.vercel.app/',
    appOrigin: 'argus_mobile',
    getAccessToken: async () => 'jwt-mobile-123',
    fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
      capturedUrl = String(url);
      capturedInit = init;
      return new Response(
        JSON.stringify({
          success: true,
          conversationId: 'conv-uuid-1',
          appOrigin: 'argus_mobile',
          source: 'tool',
          text: 'Resumo do dia pronto.',
          reply: 'Resumo do dia pronto.',
          toolResult: null,
          quickAction: { label: 'Abrir Simulador', actionTab: 'simulator' },
          recommendedAction: { label: 'Abrir Simulador', tab: 'simulator' },
          plan: 'pro',
          quota: {
            allowed: true,
            plan: 'pro',
            usedTurns: 1,
            limitTurns: 120,
            remainingTurns: 119,
            entitlements: {
              plan: 'pro',
              dailyTurnsLimit: 120,
              dailyFlashcardsLimit: 50,
              allowedTools: ['get_today_briefing'],
              voiceEnabled: false,
              photoEnabled: false,
              priorityModel: false,
            },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }) as typeof fetch,
  });

  const res = await client.sendMessage({ query: 'o que estudar hoje?' });
  assert.equal(capturedUrl, 'https://argus-edu.vercel.app/api/agent/chat');
  const headers = capturedInit?.headers as Record<string, string>;
  assert.equal(headers.Authorization, 'Bearer jwt-mobile-123');
  assert.equal(headers['X-Argus-App-Origin'], 'argus_mobile');
  assert.equal(res.success, true);
  assert.equal(res.conversationId, 'conv-uuid-1');
  assert.equal(res.quota.remainingTurns, 119);
});

test('createAgentClient.sendMessage faz fallback automático para POST /api/copilot em 404', async () => {
  const calls: string[] = [];

  const client = createAgentClient({
    baseUrl: 'https://argus-edu.vercel.app',
    appOrigin: 'argus_mobile',
    fetchImpl: (async (url: string | URL | Request) => {
      const target = String(url);
      calls.push(target);
      if (target.endsWith('/api/agent/chat')) {
        return new Response(JSON.stringify({ error: 'Not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(
        JSON.stringify({
          reply: 'Resposta via legado /api/copilot',
          recommendedAction: { label: 'Abrir Vade Mecum', tab: 'vademecum' },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }) as typeof fetch,
  });

  const res = await client.sendMessage({
    query: 'art. 5 CF/88',
    history: [
      { sender: 'tool', text: 'internal' },
      { sender: 'user', text: 'oi' },
    ],
  });

  assert.deepEqual(calls, [
    'https://argus-edu.vercel.app/api/agent/chat',
    'https://argus-edu.vercel.app/api/copilot',
  ]);
  assert.equal(res.success, true);
  assert.equal(res.source, 'fallback');
  assert.equal(res.text, 'Resposta via legado /api/copilot');
  assert.equal(res.quickAction.actionTab, 'vademecum');
});

test('createAgentClient.sendMessage retorna AGENT_QUOTA_EXCEEDED em HTTP 429', async () => {
  const client = createAgentClient({
    baseUrl: 'https://argus-edu.vercel.app',
    appOrigin: 'argus_agent_mobile',
    fetchImpl: (async () =>
      new Response(
        JSON.stringify({
          success: false,
          code: 'AGENT_QUOTA_EXCEEDED',
          error: 'Limite diário atingido.',
        }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      )) as typeof fetch,
  });

  const res = await client.sendMessage({ query: 'teste quota' });
  assert.equal(res.success, false);
  assert.equal(res.code, 'AGENT_QUOTA_EXCEEDED');
  assert.equal(res.error, 'Limite diário atingido.');
});

test('listConversations, getConversationMessages e archiveConversation chamam rotas cross-device e tratam 404', async () => {
  const calls: { method: string; url: string }[] = [];

  const client = createAgentClient({
    baseUrl: 'https://argus-edu.vercel.app',
    appOrigin: 'argus_mobile',
    fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ method: init?.method || 'GET', url: String(url) });
      return new Response('{}', { status: 404 });
    }) as typeof fetch,
  });

  const list = await client.listConversations();
  const msgs = await client.getConversationMessages('conv/1');
  const archived = await client.archiveConversation('conv 1');

  assert.equal(list.success, true);
  assert.deepEqual(list.conversations, []);
  assert.equal(list.mode, 'legacy_fallback');

  assert.equal(msgs.success, true);
  assert.deepEqual(msgs.messages, []);

  assert.equal(archived.success, false);
  assert.ok(archived.error);

  assert.deepEqual(calls, [
    { method: 'GET', url: 'https://argus-edu.vercel.app/api/agent/conversations' },
    {
      method: 'GET',
      url: 'https://argus-edu.vercel.app/api/agent/conversations/conv%2F1/messages',
    },
    {
      method: 'DELETE',
      url: 'https://argus-edu.vercel.app/api/agent/conversations?id=conv%201',
    },
  ]);
});

test('src/modules/agent-core é puro (sem window, document, next/server ou next/headers)', () => {
  const dir = resolve(process.cwd(), 'src/modules/agent-core');
  const files = readdirSync(dir).filter((f) => f.endsWith('.ts'));
  assert.ok(files.length >= 4);

  for (const file of files) {
    const content = readFileSync(resolve(dir, file), 'utf8');
    const codeOnly = content
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '');
    assert.ok(!/from\s+['"]next\/(server|headers)['"]/.test(codeOnly), file);
    assert.ok(!/\b(window|document)\b/.test(codeOnly), file);
  }
});

test('app/(tabs)/copilot.tsx usa useAgentChat, expo-speech, AgentInlineToolCard e redireciona quota para /upgrade', () => {
  const copilotPath = resolve(process.cwd(), 'app/(tabs)/copilot.tsx');
  const source = readFileSync(copilotPath, 'utf8');

  assert.ok(source.includes('useAgentChat'));
  assert.ok(source.includes("from 'expo-speech'"));
  assert.ok(source.includes('AgentInlineToolCard'));
  assert.ok(source.includes('/upgrade?source=quota&feature=copilot'));
  assert.ok(source.includes('ARGUS_MOBILE_APP_ORIGIN'));
});

test('regressão: useAgentChat não dispara callbacks de store dentro de setMessages e só atualiza quota em sucesso/429', () => {
  const hookSource = readFileSync(
    resolve(process.cwd(), 'src/modules/agent-core/useAgentChat.ts'),
    'utf8'
  );
  assert.ok(!/setMessages\(\(prev\)\s*=>\s*\{[\s\S]*?onMessagesChangeRef/.test(hookSource));
  assert.ok(hookSource.includes("res.code === 'AGENT_QUOTA_EXCEEDED'"));
  assert.ok(hookSource.includes('replaceMessagesSilently'));
});

test('regressão: Card.tsx propaga layout width/flex ao Animated.View externo e iap.ts evita require literal', () => {
  const cardSource = readFileSync(
    resolve(process.cwd(), 'src/components/ui/Card.tsx'),
    'utf8'
  );
  assert.ok(cardSource.includes('outerFrameStyle'));
  assert.ok(cardSource.includes('StyleSheet.flatten(style)'));

  const iapSource = readFileSync(
    resolve(process.cwd(), 'src/services/iap.ts'),
    'utf8'
  );
  assert.ok(!iapSource.includes("require('react-native-purchases')"));
});

