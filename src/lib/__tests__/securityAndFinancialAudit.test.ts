import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildSafeMobileCheckoutUrl,
  derivePlanFromUser,
  extractSafeAuthToken,
} from '../planIntegrity.ts';
import { calculateExamScore } from '../examScoring.ts';
import { isValidUuid } from '../uuid.ts';

test('MOBILE-FIN-1: derivePlanFromUser bloqueia assinatura cancelada/estornada mesmo se tier for black ou elite', () => {
  const revokedBlack = derivePlanFromUser({
    id: '00000000-0000-4000-8000-000000000001',
    email: 'estornado@exemplo.com',
    role: 'student',
    plan: 'black',
    profile: {
      subscription_tier: 'black',
      subscription_status: 'cancelled',
    },
  });
  assert.equal(revokedBlack.isPaid, false);
  assert.equal(revokedBlack.status, 'cancelled');

  const inactivePro = derivePlanFromUser({
    id: '00000000-0000-4000-8000-000000000002',
    email: 'expirado@exemplo.com',
    role: 'student',
    profile: {
      subscription_tier: 'pro',
      subscription_status: 'inactive',
    },
  });
  assert.equal(inactivePro.isPaid, false);
  assert.equal(inactivePro.status, 'inactive');
});

test('MOBILE-FIN-2: derivePlanFromUser neutraliza tiers forjados (__proto__, constructor, vip_free)', () => {
  for (const forged of ['__proto__', 'constructor', 'toString', 'vip_free', 'superadmin']) {
    const res = derivePlanFromUser({
      id: '00000000-0000-4000-8000-000000000003',
      email: 'forjado@exemplo.com',
      role: 'student',
      plan: forged as any,
      profile: {
        subscription_tier: forged as any,
        subscription_status: 'active',
      },
    });
    assert.equal(res.isPaid, false);
    assert.equal(res.tier, 'aspirante');
  }
});

test('MOBILE-FIN-3: buildSafeMobileCheckoutUrl higieniza XSS/CRLF, bloqueia plano inválido e omite conta visitante', () => {
  const urlGuest = buildSafeMobileCheckoutUrl(
    'https://argus-edu.vercel.app/',
    'aspirante',
    {
      email: 'visitante@argus.app.br',
      name: 'Concurseiro Visitante',
    }
  );
  const parsedGuest = new URL(urlGuest);
  assert.equal(parsedGuest.searchParams.get('plan'), 'lancamento');
  assert.equal(parsedGuest.searchParams.get('email'), null);
  assert.equal(parsedGuest.searchParams.get('name'), null);

  const urlInjected = buildSafeMobileCheckoutUrl(
    'https://argus-edu.vercel.app',
    'black',
    {
      email: 'aluno@gmail.com\r\n<script>alert(1)</script>',
      name: 'Maria <img src=x onerror=alert(1)>',
      targetExam: 'TJ-SP\r\nSet-Cookie: admin=1',
    }
  );
  assert.ok(!urlInjected.includes('<script>'));
  assert.ok(!urlInjected.includes('\r'));
  assert.ok(!urlInjected.includes('\n'));
  const parsedInj = new URL(urlInjected);
  assert.equal(parsedInj.searchParams.get('plan'), 'black');
});

test('MOBILE-AUTH-1: extractSafeAuthToken rejeita tokens malformados, objetos, CRLF e XSS', () => {
  assert.equal(extractSafeAuthToken(null), null);
  assert.equal(extractSafeAuthToken({ token: { admin: true } }), null);
  assert.equal(extractSafeAuthToken({ token: 'short' }), null);
  assert.equal(extractSafeAuthToken({ session: { accessToken: 'tok_123456\r\nSet-Cookie: x=1' } }), null);
  assert.equal(extractSafeAuthToken({ session: { accessToken: 'tok_<script>alert(1)</script>' } }), null);
  assert.equal(
    extractSafeAuthToken({ session: { accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.valid' } }),
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.valid'
  );
});

test('MOBILE-DATA-1: isValidUuid bloqueia payloads SQL Injection antes do sync com Supabase', () => {
  const maliciousIds = [
    "1' OR '1'='1",
    '00000000-0000-4000-8000-000000000001; DROP TABLE flashcards;--',
    '../../../etc/passwd',
    'demo-student',
    '__proto__',
  ];
  for (const bad of maliciousIds) {
    assert.equal(isValidUuid(bad), false);
  }
  assert.equal(isValidUuid('550e8400-e29b-41d4-a716-446655440000'), true);
});

test('MOBILE-SCORE-1: calculateExamScore impede nota líquida negativa ou NaN sob ataque de chutes em massa Cebraspe', () => {
  const allWrong = Array.from({ length: 120 }, (_, i) => ({
    questionId: `q-${i}`,
    subjectName: 'Direito Penal',
    selectedOption: 'CERTO',
    officialAnswer: 'ERRADO',
    weight: 1,
  }));
  const scored = calculateExamScore({
    examId: 'pf-attack',
    examTitle: 'PF Cebraspe',
    banca: 'Cebraspe',
    totalQuestions: 120,
    scoringRule: 'cebraspe_uma_anula_uma',
    answers: allWrong,
    cutoffScore: 75,
  });
  assert.equal(scored.netScore, 0);
  assert.equal(scored.percentage, 0);
  assert.equal(scored.isAboveCutoff, false);
  assert.ok(Number.isFinite(scored.percentage));
});
