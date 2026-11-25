import {
  ALL_OFFICIAL_QUESTIONS,
  CEBRASPE_QUESTIONS,
  CESGRANRIO_QUESTIONS,
  FCC_QUESTIONS,
  FGV_QUESTIONS,
  VUNESP_QUESTIONS,
} from '@/lib/questions';
import type { MistakeEntry, MockExam, Question } from '@/lib/types';

function pickUniqueQuestions(primary: Question[], fallbackPool: Question[], targetCount: number): Question[] {
  const map = new Map<string, Question>();
  for (const q of primary) {
    map.set(q.id, q);
    if (map.size >= targetCount) break;
  }
  if (map.size < targetCount) {
    for (const q of fallbackPool) {
      if (!map.has(q.id)) {
        map.set(q.id, q);
      }
      if (map.size >= targetCount) break;
    }
  }
  return Array.from(map.values());
}

const PF_CORE_QUESTIONS: Question[] = [
  {
    id: 'q-pf-1',
    subjectId: 'sub-dir-penal',
    subjectName: 'Direito Penal',
    topicId: 'top-penal-1',
    topicName: 'Aplicação da Lei Penal no Tempo e Espaço',
    banca: 'Cebraspe',
    year: 2021,
    institution: 'Polícia Federal',
    statement:
      'Acerca da aplicação da lei penal no tempo e no espaço, julgue o item a seguir:\n\nA lei penal mais gravosa aplica-se ao crime continuado ou ao crime permanente se a sua vigência for anterior à cessação da continuidade ou da permanência.',
    codeCitation: 'Súmula 711 do STF',
    options: [
      { id: 'opt-c', text: 'CERTO', isCorrect: true },
      {
        id: 'opt-e',
        text: 'ERRADO',
        isCorrect: false,
        distractorReason:
          'O candidato supõe erroneamente que a lei mais gravosa nunca pode incidir, esquecendo que no crime permanente o delito continua sendo praticado sob a lei nova.',
      },
    ],
    explanation:
      'GABARITO: CERTO. Aplica-se integralmente a Súmula 711 do STF: "A lei penal mais grave aplica-se ao crime continuado ou ao crime permanente, se a sua vigência é anterior à cessação da continuidade ou da permanência".',
    lawArticles: ['Súmula 711/STF', 'Art. 2º do Código Penal'],
    cognitiveAnalysis: {
      commonTrap:
        'Confundir irretroatividade da lei mais gravosa com vigência simultânea ao crime permanente.',
      keyConcept: 'Crime permanente e Súmula 711 do STF.',
      bancaTendency: 'Cobrança literal recorrente em provas policiais do Cebraspe.',
    },
  },
  {
    id: 'q-pf-4',
    subjectId: 'sub-dir-proc-penal',
    subjectName: 'Direito Processual Penal',
    topicId: 'top-proc-2',
    topicName: 'Prisão em Flagrante e Liberdade Provisória',
    banca: 'Cebraspe',
    year: 2021,
    institution: 'Polícia Federal',
    statement:
      'Julgue o item relativo às medidas cautelares pessoais:\n\nConsidera-se flagrante impróprio (ou quase-flagrante) a hipótese em que o indivíduo é surpreendido cometendo a infração penal ou acaba de cometê-la no exato local dos fatos.',
    codeCitation: 'Art. 302 do CPP',
    options: [
      {
        id: 'opt-c',
        text: 'CERTO',
        isCorrect: false,
        distractorReason:
          'Confundir o flagrante próprio (incisos I e II) com o flagrante impróprio (inciso III).',
      },
      { id: 'opt-e', text: 'ERRADO', isCorrect: true },
    ],
    explanation:
      'GABARITO: ERRADO. A situação narrada configura flagrante PRÓPRIO (art. 302, I e II, do CPP). O flagrante IMPRÓPRIO (art. 302, III) ocorre quando o agente é perseguido logo após a infração.',
    lawArticles: ['Art. 302, I, II e III do CPP'],
    cognitiveAnalysis: {
      commonTrap: 'Inversão doutrinária das espécies de flagrante do art. 302 do CPP.',
      keyConcept: 'Flagrante Próprio vs Impróprio vs Presumido.',
      bancaTendency: 'O Cebraspe frequentemente inverte os incisos do art. 302.',
    },
  },
  {
    id: 'q-pf-7',
    subjectId: 'sub-dir-adm',
    subjectName: 'Direito Administrativo',
    topicId: 'top-adm-2',
    topicName: 'Nova Lei de Improbidade Administrativa (Lei 14.230/21)',
    banca: 'Cebraspe',
    year: 2026,
    institution: 'Polícia Federal',
    statement:
      'Acerca da Lei de Improbidade Administrativa reformada, julgue o item:\n\nA configuração de ato de improbidade administrativa causador de prejuízo ao erário independe de demonstração de dolo específico, bastando a constatação de culpa grave ou negligência inescusável do agente público no manejo de verbas orçamentárias.',
    codeCitation: 'Art. 1º e Art. 10 da Lei 8.429/92 reformada',
    options: [
      {
        id: 'opt-c',
        text: 'CERTO',
        isCorrect: false,
        distractorReason:
          'Lembrar da redação antiga anterior a 2021, que admitia improbidade culposa no art. 10.',
      },
      { id: 'opt-e', text: 'ERRADO', isCorrect: true },
    ],
    explanation:
      'GABARITO: ERRADO. Com a Lei nº 14.230/2021, foi expressamente EXTINTA a improbidade culposa. Exige-se DOLO ESPECÍFICO.',
    lawArticles: ['Art. 1º, §§ 1º e 2º da Lei 8.429/92', 'Lei 14.230/2021'],
    cognitiveAnalysis: {
      commonTrap: 'Aplicar redação anterior à reforma da Lei 14.230/2021.',
      keyConcept: 'Exigência universal de dolo específico nos atos de improbidade.',
      bancaTendency: 'Tema campeão de incidência em todas as bancas.',
    },
  },
  {
    id: 'q-pf-9',
    subjectId: 'sub-informatica',
    subjectName: 'Informática e Segurança',
    topicId: 'top-info-1',
    topicName: 'Criptografia e Assinatura Digital',
    banca: 'Cebraspe',
    year: 2021,
    institution: 'Polícia Federal',
    statement:
      'No âmbito da segurança da informação e da perícia forense digital, julgue o item subsequente:\n\nEm um esquema de criptografia assimétrica, para que o remetente garanta a autenticidade e o não repúdio de uma mensagem enviada a um policial federal, ele deve cifrar a mensagem utilizando a chave pública do destinatário.',
    codeCitation: 'Fundamentos de Criptografia Assimétrica (ICP-Brasil)',
    options: [
      {
        id: 'opt-c',
        text: 'CERTO',
        isCorrect: false,
        distractorReason:
          'Confundir confidencialidade (chave pública do destinatário) com autenticidade/não repúdio (chave privada do remetente).',
      },
      { id: 'opt-e', text: 'ERRADO', isCorrect: true },
    ],
    explanation:
      'GABARITO: ERRADO. Para garantir AUTENTICIDADE e NÃO REPÚDIO (assinatura digital), o remetente cifra o hash com sua própria CHAVE PRIVADA.',
    lawArticles: ['MP 2.200-2/2001 (ICP-Brasil)'],
    cognitiveAnalysis: {
      commonTrap: 'Inversão do papel das chaves pública e privada.',
      keyConcept: 'Criptografia Assimétrica: Sigilo vs Assinatura Digital.',
      bancaTendency: 'Clássico absoluto do Cebraspe em TI Policial.',
    },
  },
  {
    id: 'q-pf-10',
    subjectId: 'sub-dir-penal',
    subjectName: 'Direito Penal',
    topicId: 'top-penal-3',
    topicName: 'Crimes Contra a Administração Pública',
    banca: 'Cebraspe',
    year: 2021,
    institution: 'Polícia Federal',
    statement:
      'Julgue o item no tocante aos crimes praticados por funcionário público contra a administração em geral:\n\nO servidor público que exige, para si ou para outrem, direta ou indiretamente, ainda que fora da função ou antes de assumi-la, mas em razão dela, vantagem indevida comete o crime de corrupção passiva consumado no momento da efetiva entrega do numerário.',
    codeCitation: 'Art. 316 e Art. 317 do Código Penal',
    options: [
      {
        id: 'opt-c',
        text: 'CERTO',
        isCorrect: false,
        distractorReason:
          'Confundir o verbo "exigir" (concussão) com "solicitar/receber" (corrupção passiva) e errar a natureza formal.',
      },
      { id: 'opt-e', text: 'ERRADO', isCorrect: true },
    ],
    explanation:
      'GABARITO: ERRADO. O verbo "exigir" configura CONCUSSÃO (art. 316 do CP), crime formal que se consuma no instante da exigência, sendo o recebimento mero exaurimento.',
    lawArticles: ['Art. 316 do Código Penal', 'Art. 317 do Código Penal'],
    cognitiveAnalysis: {
      commonTrap: 'Troca do verbo nuclear exigir vs solicitar associada à consumação.',
      keyConcept: 'Concussão vs Corrupção Passiva.',
      bancaTendency: 'Pegadinha recorrente em Direito Penal.',
    },
  },
];

const pfQuestions = pickUniqueQuestions(PF_CORE_QUESTIONS, CEBRASPE_QUESTIONS, 10);
const rfbQuestions = pickUniqueQuestions([], FGV_QUESTIONS, 8);
const prfQuestions = pickUniqueQuestions(
  CEBRASPE_QUESTIONS.slice(0, 8),
  PF_CORE_QUESTIONS,
  8
);
const tjspQuestions = pickUniqueQuestions([], VUNESP_QUESTIONS, 8);
const trtQuestions = pickUniqueQuestions([], FCC_QUESTIONS, 8);
const caixaQuestions = pickUniqueQuestions([], CESGRANRIO_QUESTIONS, 8);

export const MOCK_FULL_EXAMS: MockExam[] = [
  {
    id: 'sim-pf-cebraspe-2021',
    title: 'Prova Oficial PF — Agente de Polícia Federal',
    banca: 'Cebraspe',
    institution: 'Polícia Federal',
    role: 'Agente de Polícia Federal',
    durationMinutes: 30,
    totalQuestions: pfQuestions.length,
    scoringRule: 'cebraspe_uma_anula_uma',
    estimatedCutoffScore: 70,
    isOfficialPastExam: true,
    examYear: 2021,
    careerCategory: 'policial',
    historicalCutoffScore: 70,
    historicalCutoffDescription:
      'Método Cebraspe (1 errada anula 1 certa). Corte histórico de referência: 70% de pontuação líquida.',
    isFreeDemo: true,
    requiredPlan: 'aspirante',
    description:
      'Caderno oficial no método Certo/Errado (1 errada anula 1 certa). Treine sangue frio para decidir quando responder ou deixar em branco.',
    questions: pfQuestions,
  },
  {
    id: 'sim-receita-fgv-2023',
    title: 'Prova Oficial Receita Federal — Auditor-Fiscal',
    banca: 'FGV',
    institution: 'Receita Federal do Brasil',
    role: 'Auditor-Fiscal da RFB',
    durationMinutes: 35,
    totalQuestions: rfbQuestions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 70,
    isOfficialPastExam: true,
    examYear: 2023,
    careerCategory: 'fiscal',
    historicalCutoffScore: 70,
    historicalCutoffDescription:
      'Nota de corte de referência FGV para Auditor-Fiscal da RFB: 70% de aproveitamento nas provas objetivas.',
    isFreeDemo: true,
    requiredPlan: 'pro',
    description:
      'Caderno FGV com casos práticos extensos, dupla negação e jurisprudência vinculante do STF/STJ.',
    questions: rfbQuestions,
  },
  {
    id: 'exam-prf-cebraspe-2021',
    title: 'Prova Oficial PRF — Policial Rodoviário Federal',
    banca: 'Cebraspe',
    institution: 'Polícia Rodoviária Federal',
    role: 'Policial Rodoviário Federal',
    durationMinutes: 30,
    totalQuestions: prfQuestions.length,
    scoringRule: 'cebraspe_uma_anula_uma',
    estimatedCutoffScore: 73,
    isOfficialPastExam: true,
    examYear: 2021,
    careerCategory: 'policial',
    historicalCutoffScore: 73,
    historicalCutoffDescription:
      'Nota de corte de referência PRF (Cebraspe): 73% líquidos com penalidade 1x1 ativa.',
    isFreeDemo: false,
    requiredPlan: 'pro',
    description:
      'Simulado tático Cebraspe com anulação 1x1 focado em Constitucional, Administrativo, Penal e Legislação.',
    questions: prfQuestions,
  },
  {
    id: 'exam-tjsp-vunesp-2023',
    title: 'Prova Oficial TJ-SP — Escrevente Técnico Judiciário',
    banca: 'Vunesp',
    institution: 'Tribunal de Justiça de São Paulo',
    role: 'Escrevente Técnico Judiciário',
    durationMinutes: 30,
    totalQuestions: tjspQuestions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 80,
    isOfficialPastExam: true,
    examYear: 2023,
    careerCategory: 'tribunais',
    historicalCutoffScore: 80,
    historicalCutoffDescription:
      'Nota de corte real Vunesp TJ-SP Capital: ~80% de aproveitamento na prova objetiva.',
    isFreeDemo: false,
    requiredPlan: 'pro',
    description:
      'Caderno Vunesp de múltipla escolha com alta exigência de literalidade de lei seca e prazos processuais.',
    questions: tjspQuestions,
  },
  {
    id: 'sim-trt-fcc-2024',
    title: 'Prova Oficial TRT — Analista e Técnico Judiciário',
    banca: 'FCC',
    institution: 'Tribunais Regionais do Trabalho',
    role: 'Analista Judiciário',
    durationMinutes: 30,
    totalQuestions: trtQuestions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 80,
    isOfficialPastExam: true,
    examYear: 2024,
    careerCategory: 'tribunais',
    historicalCutoffScore: 80,
    historicalCutoffDescription:
      'Média histórica FCC nos TRTs: 80% de acertos nas provas objetivas.',
    isFreeDemo: false,
    requiredPlan: 'pro',
    description:
      'Questões aplicadas pela Fundação Carlos Chagas (FCC) para Tribunais com foco em letra fria da lei e súmulas.',
    questions: trtQuestions,
  },
  {
    id: 'sim-caixa-cesgranrio-2024',
    title: 'Prova Oficial Caixa — Técnico Bancário Novo',
    banca: 'Cesgranrio',
    institution: 'Caixa Econômica Federal',
    role: 'Técnico Bancário Novo',
    durationMinutes: 30,
    totalQuestions: caixaQuestions.length,
    scoringRule: 'multipla_escolha_ponderada',
    estimatedCutoffScore: 78,
    isOfficialPastExam: true,
    examYear: 2024,
    careerCategory: 'bancaria',
    historicalCutoffScore: 78,
    historicalCutoffDescription:
      'Corte de referência Cesgranrio Caixa 2024: ~78% de aproveitamento.',
    isFreeDemo: true,
    requiredPlan: 'lancamento',
    description:
      'Caderno Cesgranrio focado em Conhecimentos Bancários, Pix, SFN, Atendimento e LGPD.',
    questions: caixaQuestions,
  },
];

export function buildSprintMockExam(banca: string = 'Todas'): MockExam {
  const normalized = banca.trim();
  const isCebraspe = normalized.toLowerCase() === 'cebraspe';
  const pool =
    normalized === 'Todas'
      ? ALL_OFFICIAL_QUESTIONS
      : ALL_OFFICIAL_QUESTIONS.filter(
          (q) => q.banca.toLowerCase() === normalized.toLowerCase()
        );
  const selected = (pool.length > 0 ? pool : ALL_OFFICIAL_QUESTIONS).slice(0, 10);

  return {
    id: `sprint-${normalized.toLowerCase()}-${Date.now()}`,
    title: `Sprint Tático Cronometrado • ${normalized}`,
    banca: normalized === 'Todas' ? 'Misto' : normalized,
    institution: 'Bateria Personalizada Argus',
    role: 'Treino de Tempo & Corte',
    durationMinutes: 25,
    totalQuestions: selected.length,
    scoringRule: isCebraspe
      ? 'cebraspe_uma_anula_uma'
      : 'multipla_escolha_ponderada',
    estimatedCutoffScore: isCebraspe ? 65 : 75,
    isOfficialPastExam: false,
    isFreeDemo: true,
    description: isCebraspe
      ? 'Bateria rápida com regra Cebraspe ativa (1 erro anula 1 acerto).'
      : 'Bateria rápida de múltipla escolha ponderada com cronômetro regressivo.',
    questions: selected,
  };
}

export const INITIAL_MISTAKES: MistakeEntry[] = [
  {
    id: 'mistake-1',
    question: PF_CORE_QUESTIONS[2],
    attemptDate: '2026-11-20',
    userSelectedOptionId: 'opt-c',
    errorType: 'pegadinha_banca',
    confidenceLevel: 'alta',
    feedback:
      'Você caiu na armadilha clássica do direito transitório. A Lei 14.230/21 revogou a modalidade culposa em toda a LIA.',
    actionableAdvice:
      'Memorize: Não existe mais improbidade por culpa no Brasil (nem culpa grave). Apenas dolo específico.',
    userPersonalNote:
      'Sempre que falar em negligência ou culpa grave em improbidade, o item está ERRADO.',
    isOvercome: false,
    revancheAttemptsCount: 0,
  },
  {
    id: 'mistake-2',
    question: PF_CORE_QUESTIONS[3],
    attemptDate: '2026-11-19',
    userSelectedOptionId: 'opt-c',
    errorType: 'lacuna_teorica',
    confidenceLevel: 'media',
    feedback:
      'Confundiu confidencialidade (chave pública do destinatário) com autenticidade/não repúdio (chave privada do remetente).',
    actionableAdvice:
      'Mnemônico: Cifra com Privada = Prova quem sou (Assinatura). Cifra com Pública = Só você lê (Sigilo).',
    userPersonalNote:
      'Chave PRIVADA do remetente = Assinatura Digital / Autenticidade!',
    isOvercome: false,
    revancheAttemptsCount: 0,
  },
  {
    id: 'mistake-3',
    question: PF_CORE_QUESTIONS[4],
    attemptDate: '2026-11-18',
    userSelectedOptionId: 'opt-c',
    errorType: 'leitura_apressada',
    confidenceLevel: 'alta',
    feedback:
      'Passou batido pelo verbo EXIGIR (concussão) e pela alegação de consumação apenas com a entrega.',
    actionableAdvice:
      'Sempre destaque o verbo nuclear do tipo penal antes de confirmar a alternativa.',
    userPersonalNote:
      'EXIGIR = Concussão (formal). SOLICITAR/RECEBER = Corrupção Passiva.',
    isOvercome: false,
    revancheAttemptsCount: 0,
  },
];
