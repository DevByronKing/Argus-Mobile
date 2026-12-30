import type { ExamNotice, VadeMecumArticle } from '../types';

export interface PrfBacenTrapChallenge {
  id: string;
  diploma: string;
  numberStr: string;
  topic: string;
  banca: string;
  adulteratedText: string;
  trapWord: string;
  originalWord: string;
  explanation: string;
  frequency: string;
}

export const PRF_BACEN_EXAM_IDS = [
  'exam-prf-2027',
  'exam-bacen-auditor-p1-2027',
  'exam-bacen-auditor-p2-2027',
  'exam-bacen-auditor-p3-2027',
  'exam-bacen-auditor-p4-2027',
  'exam-bacen-tecnico-2027',
  'exam-bacen-procurador-2027',
] as const;

export type PrfBacenExamId = (typeof PRF_BACEN_EXAM_IDS)[number];

export function isPrfOrBacenExam(examId?: string | null): boolean {
  if (!examId) return false;
  return (
    examId.includes('prf-2027') ||
    examId.includes('bacen-') ||
    (PRF_BACEN_EXAM_IDS as readonly string[]).includes(examId)
  );
}

export function isPrfExam(examId?: string | null): boolean {
  if (!examId) return false;
  return examId.toLowerCase().includes('prf');
}

export function isBacenExam(examId?: string | null): boolean {
  if (!examId) return false;
  return examId.toLowerCase().includes('bacen');
}

export function computeDaysRemaining(examDateIso: string, nowMs: number = Date.now()): number {
  const target = new Date(`${examDateIso}T12:00:00Z`).getTime();
  if (!Number.isFinite(target)) return 0;
  return Math.max(0, Math.ceil((target - nowMs) / 86_400_000));
}

function makeTopic(
  id: string,
  name: string,
  frequencyInBanca: 'Alta' | 'Média' | 'Baixa',
  articlesOrLaws?: string[]
) {
  return {
    id,
    name,
    frequencyInBanca,
    status: 'Não Estudado' as const,
    ...(articlesOrLaws ? { articlesOrLaws } : {}),
  };
}

/**
 * Núcleo comum oficial do Módulo I — Auditor do Banco Central do Brasil
 * Edital nº 1/2026 (DOU 28/12/2026) • Banca FGV • 30 questões (mín. 15 acertos)
 */
function buildBacenAuditorCommonSubjects(prefix: string) {
  return [
    {
      id: `${prefix}-lp`,
      name: 'Língua Portuguesa',
      weight: 10,
      relevancePercentage: 11,
      totalTopics: 6,
      topics: [
        makeTopic(`${prefix}-lp-1`, 'Compreensão e interpretação de textos de gêneros variados', 'Alta'),
        makeTopic(`${prefix}-lp-2`, 'Tipologia textual e mecanismos de coesão e coerência', 'Alta'),
        makeTopic(`${prefix}-lp-3`, 'Relações de coordenação e subordinação entre orações', 'Alta'),
        makeTopic(`${prefix}-lp-4`, 'Pontuação, concordância verbal/nominal e regência', 'Alta'),
        makeTopic(`${prefix}-lp-5`, 'Crase e colocação de pronomes átonos', 'Média'),
        makeTopic(`${prefix}-lp-6`, 'Reescrita de frases, significação vocabular e formalidade', 'Alta'),
      ],
    },
    {
      id: `${prefix}-ing`,
      name: 'Língua Inglesa',
      weight: 8,
      relevancePercentage: 9,
      totalTopics: 4,
      topics: [
        makeTopic(`${prefix}-ing-1`, 'Compreensão e interpretação de textos técnicos em inglês', 'Alta'),
        makeTopic(`${prefix}-ing-2`, 'Vocabulário econômico-financeiro e estruturas gramaticais', 'Alta'),
        makeTopic(`${prefix}-ing-3`, 'Ideias principais, secundárias e inferências implícitas', 'Alta'),
        makeTopic(`${prefix}-ing-4`, 'Relações intertextuais e comparação entre argumentos', 'Média'),
      ],
    },
    {
      id: `${prefix}-rlm`,
      name: 'Raciocínio Lógico Matemático',
      weight: 6,
      relevancePercentage: 7,
      totalTopics: 5,
      topics: [
        makeTopic(`${prefix}-rlm-1`, 'Proposições, conectivos, equivalências e quantificadores', 'Alta'),
        makeTopic(`${prefix}-rlm-2`, 'Conjuntos, diagramas, porcentagem, juros e proporcionalidade', 'Alta'),
        makeTopic(`${prefix}-rlm-3`, 'Gráficos, tabelas, contagem e noções de probabilidade', 'Alta'),
        makeTopic(`${prefix}-rlm-4`, 'Geometria básica, medidas e plano cartesiano', 'Média'),
        makeTopic(`${prefix}-rlm-5`, 'Noções de estatística: média, moda, mediana e desvio padrão', 'Alta'),
      ],
    },
    {
      id: `${prefix}-leg`,
      name: 'Legislação e Ética',
      weight: 6,
      relevancePercentage: 7,
      totalTopics: 5,
      topics: [
        makeTopic(`${prefix}-leg-1`, 'Princípios éticos, moralidade, probidade e conflito de interesses', 'Alta', ['Art. 37, CF/88']),
        makeTopic(`${prefix}-leg-2`, 'Regime funcional: deveres, vedações, PAD e responsabilidades', 'Alta', ['Lei 8.112/90']),
        makeTopic(`${prefix}-leg-3`, 'Improbidade Administrativa (reforma da LIA)', 'Alta', ['Lei 8.429/92', 'Lei 14.230/21']),
        makeTopic(`${prefix}-leg-4`, 'Lei Anticorrupção, responsabilidade objetiva e acordo de leniência', 'Alta', ['Lei 12.846/13']),
        makeTopic(`${prefix}-leg-5`, 'Programas de integridade na Administração Pública', 'Média', ['Lei 12.846/13']),
      ],
    },
  ];
}

export const PRF_BACEN_2027_EXAMS: ExamNotice[] = [
  // =========================================================================
  // 1) PRF 2027 — PROJETADO (BASE EDITAL PRF Nº 1/2021 • CEBRASPE)
  // =========================================================================
  {
    id: 'exam-prf-2027',
    title: 'PRF 2027 — Policial Rodoviário Federal (Projetado)',
    institution: 'Polícia Rodoviária Federal',
    banca: 'Cebraspe',
    role: 'Policial Rodoviário Federal (Base Edital 2021)',
    salary: 'R$ 10.790,87',
    vacancies: 1500,
    examDate: '2027-09-12',
    daysRemaining: computeDaysRemaining('2027-09-12'),
    status: 'previsto',
    pdfFileName: 'ED_1_PRF_2021_ABERTURA.PDF (Base Projetada)',
    uploadedAt: '2026-12-30',
    subjects: [
      {
        id: 'prf27-ctb',
        name: 'Legislação de Trânsito (CTB • Bloco II)',
        weight: 30,
        relevancePercentage: 25,
        totalTopics: 7,
        topics: [
          makeTopic('prf27-ctb-1', 'Sistema Nacional de Trânsito, competências da PRF e órgãos executivos', 'Alta', ['Arts. 5º–24, Lei 9.503/97']),
          makeTopic('prf27-ctb-2', 'Normas gerais de circulação, conduta, velocidade e ultrapassagem', 'Alta', ['Arts. 26–67, CTB']),
          makeTopic('prf27-ctb-3', 'Habilitação, registro, licenciamento e CRLV-e', 'Alta', ['Arts. 120–160, CTB']),
          makeTopic('prf27-ctb-4', 'Infrações, penalidades, medidas administrativas e alcoolemia', 'Alta', ['Arts. 161–290, CTB', 'Art. 165-A, CTB']),
          makeTopic('prf27-ctb-5', 'Crimes de trânsito em espécie e processo administrativo', 'Alta', ['Arts. 291–312, CTB']),
          makeTopic('prf27-ctb-6', 'Resoluções CONTRAN: equipamentos, cargas, transporte e fiscalização', 'Alta', ['Res. CONTRAN 432/13', 'Res. CONTRAN 918/22']),
          makeTopic('prf27-ctb-7', 'Sinalização viária, engenharia e educação para o trânsito', 'Média', ['Res. CONTRAN 160/04']),
        ],
      },
      {
        id: 'prf27-lp',
        name: 'Língua Portuguesa (Bloco I)',
        weight: 18,
        relevancePercentage: 15,
        totalTopics: 5,
        topics: [
          makeTopic('prf27-lp-1', 'Compreensão e interpretação de textos de gêneros variados', 'Alta'),
          makeTopic('prf27-lp-2', 'Mecanismos de coesão, referenciação e conectivos', 'Alta'),
          makeTopic('prf27-lp-3', 'Reescrita de frases, paráfrase e manutenção de sentido/correção', 'Alta'),
          makeTopic('prf27-lp-4', 'Pontuação, concordância, regência e crase', 'Alta'),
          makeTopic('prf27-lp-5', 'Correspondência oficial (Manual de Redação da Presidência)', 'Média'),
        ],
      },
      {
        id: 'prf27-rlm',
        name: 'Raciocínio Lógico-Matemático (Bloco I)',
        weight: 8,
        relevancePercentage: 7,
        totalTopics: 4,
        topics: [
          makeTopic('prf27-rlm-1', 'Funções, equações de 1º/2º grau, PA/PG e modelagem', 'Alta'),
          makeTopic('prf27-rlm-2', 'Razão, proporção, regra de três, porcentagem e gráficos', 'Alta'),
          makeTopic('prf27-rlm-3', 'Análise combinatória, probabilidade e estatística descritiva', 'Alta'),
          makeTopic('prf27-rlm-4', 'Geometria plana/espacial e sequências lógicas', 'Média'),
        ],
      },
      {
        id: 'prf27-inf',
        name: 'Informática (Bloco I)',
        weight: 6,
        relevancePercentage: 5,
        totalTopics: 4,
        topics: [
          makeTopic('prf27-inf-1', 'Internet, intranet, navegadores, nuvem e e-mail', 'Alta'),
          makeTopic('prf27-inf-2', 'Segurança da informação: malware, firewall, backup e criptografia', 'Alta'),
          makeTopic('prf27-inf-3', 'Sistemas operacionais, editores, planilhas e organização de arquivos', 'Média'),
          makeTopic('prf27-inf-4', 'Redes, protocolos TCP/IP, DNS, HTTP/HTTPS e VPN', 'Média'),
        ],
      },
      {
        id: 'prf27-fis',
        name: 'Física Aplicada (Bloco I)',
        weight: 6,
        relevancePercentage: 5,
        totalTopics: 4,
        topics: [
          makeTopic('prf27-fis-1', 'Cinemática escalar/vetorial e movimento circular', 'Alta'),
          makeTopic('prf27-fis-2', 'Leis de Newton, atrito e dinâmica em curvas/rampas', 'Alta'),
          makeTopic('prf27-fis-3', 'Trabalho, energia cinética/potencial e conservação', 'Alta'),
          makeTopic('prf27-fis-4', 'Impulso, quantidade de movimento e colisões veiculares', 'Alta'),
        ],
      },
      {
        id: 'prf27-eti',
        name: 'Ética e Cidadania (Bloco I)',
        weight: 5,
        relevancePercentage: 4,
        totalTopics: 3,
        topics: [
          makeTopic('prf27-eti-1', 'Ética, moral, valores e integridade no serviço público', 'Alta', ['Dec. 1.171/94']),
          makeTopic('prf27-eti-2', 'Moralidade administrativa e conflito de interesses', 'Alta', ['Lei 8.112/90, art. 116, IX', 'Lei 12.813/13']),
          makeTopic('prf27-eti-3', 'Transparência ativa, acesso à informação e governança', 'Média', ['Lei 12.527/11', 'Dec. 9.203/17']),
        ],
      },
      {
        id: 'prf27-geo',
        name: 'Geopolítica (Bloco I)',
        weight: 4,
        relevancePercentage: 3,
        totalTopics: 3,
        topics: [
          makeTopic('prf27-geo-1', 'Brasil político, organização do Estado e fronteiras terrestres', 'Alta'),
          makeTopic('prf27-geo-2', 'Infraestrutura de transportes, rodovias e integração regional', 'Alta'),
          makeTopic('prf27-geo-3', 'Biomas, questão ambiental e dinâmica demográfica brasileira', 'Média'),
        ],
      },
      {
        id: 'prf27-le',
        name: 'Língua Estrangeira — Inglês ou Espanhol (Bloco I)',
        weight: 8,
        relevancePercentage: 7,
        totalTopics: 3,
        topics: [
          makeTopic('prf27-le-1', 'Compreensão e interpretação de texto (Inglês)', 'Alta'),
          makeTopic('prf27-le-2', 'Compreensão e interpretação de texto (Espanhol)', 'Alta'),
          makeTopic('prf27-le-3', 'Gramática contextualizada, falsos cognatos e conectores', 'Média'),
        ],
      },
      {
        id: 'prf27-da',
        name: 'Direito Administrativo (Bloco III)',
        weight: 6,
        relevancePercentage: 5,
        totalTopics: 4,
        topics: [
          makeTopic('prf27-da-1', 'Organização administrativa, órgãos, entidades e princípios LIMPE', 'Alta', ['Art. 37, CF/88']),
          makeTopic('prf27-da-2', 'Atos administrativos, poderes administrativos e poder de polícia', 'Alta', ['Lei 9.784/99']),
          makeTopic('prf27-da-3', 'Agentes públicos, regime jurídico e responsabilidade civil do Estado', 'Alta', ['Lei 8.112/90', 'Art. 37, §6º, CF/88']),
          makeTopic('prf27-da-4', 'Licitações e contratos administrativos', 'Média', ['Lei 14.133/21']),
        ],
      },
      {
        id: 'prf27-dc',
        name: 'Direito Constitucional (Bloco III)',
        weight: 6,
        relevancePercentage: 5,
        totalTopics: 4,
        topics: [
          makeTopic('prf27-dc-1', 'Direitos e garantias fundamentais e inviolabilidade domiciliar', 'Alta', ['Art. 5º, CF/88']),
          makeTopic('prf27-dc-2', 'Segurança pública e competências constitucionais da PRF', 'Alta', ['Art. 144, §2º, CF/88']),
          makeTopic('prf27-dc-3', 'Organização do Estado, União, bens e competências', 'Média', ['Arts. 20–24, CF/88']),
          makeTopic('prf27-dc-4', 'Poder Executivo, atribuições do Presidente e Poder Constituinte', 'Média', ['Art. 84, CF/88']),
        ],
      },
      {
        id: 'prf27-dp',
        name: 'Direito Penal (Bloco III)',
        weight: 6,
        relevancePercentage: 5,
        totalTopics: 4,
        topics: [
          makeTopic('prf27-dp-1', 'Aplicação da lei penal no tempo e no espaço', 'Alta', ['Arts. 1º–12, CP']),
          makeTopic('prf27-dp-2', 'Teoria do crime, ilicitude, excludentes e culpabilidade', 'Alta', ['Arts. 13–28, CP']),
          makeTopic('prf27-dp-3', 'Crimes contra a pessoa, patrimônio e fé pública', 'Alta', ['Arts. 121–183, CP']),
          makeTopic('prf27-dp-4', 'Crimes contra a Administração Pública', 'Alta', ['Arts. 312–359, CP']),
        ],
      },
      {
        id: 'prf27-dpp',
        name: 'Direito Processual Penal (Bloco III)',
        weight: 6,
        relevancePercentage: 5,
        totalTopics: 4,
        topics: [
          makeTopic('prf27-dpp-1', 'Ação penal, inquérito policial e Termo Circunstanciado (TCO)', 'Alta', ['Arts. 4º–24, CPP', 'Lei 9.099/95']),
          makeTopic('prf27-dpp-2', 'Provas, cadeia de custódia, busca pessoal/veicular e ilícitas', 'Alta', ['Arts. 155–250, CPP']),
          makeTopic('prf27-dpp-3', 'Prisão em flagrante, preventiva, temporária e fiança', 'Alta', ['Arts. 282–322, CPP']),
          makeTopic('prf27-dpp-4', 'Sujeitos do processo e identificação criminal', 'Média', ['Lei 12.037/09']),
        ],
      },
      {
        id: 'prf27-le-esp',
        name: 'Legislação Especial (Bloco III)',
        weight: 6,
        relevancePercentage: 5,
        totalTopics: 4,
        topics: [
          makeTopic('prf27-esp-1', 'Lei de Drogas e Estatuto do Desarmamento', 'Alta', ['Lei 11.343/06', 'Lei 10.826/03']),
          makeTopic('prf27-esp-2', 'Abuso de Autoridade e Tortura', 'Alta', ['Lei 13.869/19', 'Lei 9.455/97']),
          makeTopic('prf27-esp-3', 'Crimes Ambientais, Hediondos e Organizações Criminosas', 'Alta', ['Lei 9.605/98', 'Lei 8.072/90', 'Lei 12.850/13']),
          makeTopic('prf27-esp-4', 'ECA, Identificação Criminal e Juizados Especiais', 'Média', ['Lei 8.069/90', 'Lei 5.553/68', 'Lei 9.099/95']),
        ],
      },
      {
        id: 'prf27-dh',
        name: 'Direitos Humanos (Bloco III)',
        weight: 5,
        relevancePercentage: 4,
        totalTopics: 3,
        topics: [
          makeTopic('prf27-dh-1', 'Direitos humanos na CF/88 e status dos tratados internacionais', 'Alta', ['Art. 5º, §§2º–3º, CF/88']),
          makeTopic('prf27-dh-2', 'Declaração Universal (DUDH) e Pacto de San José da Costa Rica', 'Alta', ['Dec. 678/92']),
          makeTopic('prf27-dh-3', 'Uso diferenciado da força e atuação policial em direitos humanos', 'Alta', ['Lei 13.060/14']),
        ],
      },
    ],
  },

  // =========================================================================
  // 2) BACEN 2027 — AUDITOR PERFIL 1: SUPERVISÃO DO SFN (EDITAL OFICIAL FGV)
  // =========================================================================
  {
    id: 'exam-bacen-auditor-p1-2027',
    title: 'BACEN 2027 — Auditor (Perfil 1: Supervisão do SFN)',
    institution: 'Banco Central do Brasil',
    banca: 'FGV',
    role: 'Auditor • Perfil 1: Supervisão do SFN (BSB/SP)',
    salary: 'R$ 20.000,00',
    vacancies: 37,
    examDate: '2027-04-11',
    daysRemaining: computeDaysRemaining('2027-04-11'),
    status: 'publicado',
    pdfFileName: 'Edital nº 1/2026 — BCB/FGV (DOU 28/12/2026)',
    uploadedAt: '2026-12-30',
    subjects: [
      ...buildBacenAuditorCommonSubjects('bcb-p1'),
      {
        id: 'bcb-p1-cont',
        name: 'Contabilidade de Instituições Financeiras',
        weight: 12,
        relevancePercentage: 13,
        totalTopics: 4,
        topics: [
          makeTopic('bcb-p1-cont-1', 'Padrão Contábil das Instituições Reguladas (COSIF)', 'Alta', ['Res. CMN 4.858/20']),
          makeTopic('bcb-p1-cont-2', 'Instrumentos financeiros, perda esperada e mensuração a valor justo', 'Alta', ['Res. CMN 4.966/21']),
          makeTopic('bcb-p1-cont-3', 'Normas CPC aplicadas ao SFN e receitas de contratos', 'Alta', ['Res. CMN 4.924/21']),
          makeTopic('bcb-p1-cont-4', 'Demonstrações contábeis, consolidação e auditoria prudencial', 'Média'),
        ],
      },
      {
        id: 'bcb-p1-sup',
        name: 'Supervisão do SFN e do SPB',
        weight: 12,
        relevancePercentage: 13,
        totalTopics: 5,
        topics: [
          makeTopic('bcb-p1-sup-1', 'Segmentação prudencial e Princípios Fundamentais de Basileia', 'Alta', ['Res. CMN 4.553/17']),
          makeTopic('bcb-p1-sup-2', 'SPB, câmaras de compensação e arranjos de pagamento / Pix', 'Alta', ['Lei 10.214/01', 'Lei 12.865/13']),
          makeTopic('bcb-p1-sup-3', 'Open Finance, Drex, tokenização e inovação financeira', 'Alta'),
          makeTopic('bcb-p1-sup-4', 'Prevenção à lavagem de dinheiro (PLD/FTP) e COAF', 'Alta', ['Lei 9.613/98', 'Lei 13.974/20']),
          makeTopic('bcb-p1-sup-5', 'Novo marco cambial e segurança cibernética no SFN', 'Média', ['Lei 14.286/21', 'Res. CMN 4.893/21']),
        ],
      },
      {
        id: 'bcb-p1-dir',
        name: 'Direito Adm., Comercial, Empresarial e Penal',
        weight: 20,
        relevancePercentage: 22,
        totalTopics: 6,
        topics: [
          makeTopic('bcb-p1-dir-1', 'Autonomia do Banco Central e estrutura do SFN', 'Alta', ['LC 179/21', 'Lei 4.595/64']),
          makeTopic('bcb-p1-dir-2', 'Processo Administrativo Sancionador no BC e CRSFN', 'Alta', ['Lei 13.506/17', 'Lei 9.784/99']),
          makeTopic('bcb-p1-dir-3', 'Sigilo bancário e cooperativismo de crédito', 'Alta', ['LC 105/01', 'LC 130/09']),
          makeTopic('bcb-p1-dir-4', 'Sociedades anônimas, limitadas, cooperativas e recuperação judicial', 'Alta', ['Lei 6.404/76', 'Lei 11.101/05']),
          makeTopic('bcb-p1-dir-5', 'Intervenção, liquidação extrajudicial e títulos de crédito/LIG/LF', 'Alta', ['Lei 6.024/74', 'Lei 10.931/04']),
          makeTopic('bcb-p1-dir-6', 'Crimes contra o SFN e lavagem de capitais', 'Alta', ['Lei 7.492/86', 'Lei 9.613/98']),
        ],
      },
      {
        id: 'bcb-p1-fin',
        name: 'Finanças',
        weight: 16,
        relevancePercentage: 18,
        totalTopics: 5,
        topics: [
          makeTopic('bcb-p1-fin-1', 'Instrumentos financeiros, títulos públicos, renda fixa e derivativos', 'Alta'),
          makeTopic('bcb-p1-fin-2', 'Ativos ponderados pelo risco (RWA), Índice de Basileia e alavancagem', 'Alta'),
          makeTopic('bcb-p1-fin-3', 'Risco de crédito, de mercado (VaR/Expected Shortfall) e de liquidez', 'Alta'),
          makeTopic('bcb-p1-fin-4', 'Precificação de ativos (CAPM, Duration, Convexidade) e Black-Scholes', 'Alta'),
          makeTopic('bcb-p1-fin-5', 'Finanças digitais: fintechs, instituições de pagamento e blockchain', 'Média'),
        ],
      },
    ],
  },

  // =========================================================================
  // 3) BACEN 2027 — AUDITOR PERFIL 2: POLÍTICA ECONÔMICA (EDITAL OFICIAL FGV)
  // =========================================================================
  {
    id: 'exam-bacen-auditor-p2-2027',
    title: 'BACEN 2027 — Auditor (Perfil 2: Política Econômica)',
    institution: 'Banco Central do Brasil',
    banca: 'FGV',
    role: 'Auditor • Perfil 2: Política Econômica (BSB)',
    salary: 'R$ 20.000,00',
    vacancies: 10,
    examDate: '2027-04-11',
    daysRemaining: computeDaysRemaining('2027-04-11'),
    status: 'publicado',
    pdfFileName: 'Edital nº 1/2026 — BCB/FGV (DOU 28/12/2026)',
    uploadedAt: '2026-12-30',
    subjects: [
      ...buildBacenAuditorCommonSubjects('bcb-p2'),
      {
        id: 'bcb-p2-macro',
        name: 'Macroeconomia',
        weight: 20,
        relevancePercentage: 22,
        totalTopics: 5,
        topics: [
          makeTopic('bcb-p2-macro-1', 'Contabilidade nacional, PIB, balanço de pagamentos e agregados', 'Alta'),
          makeTopic('bcb-p2-macro-2', 'Modelos IS-LM, Mundell-Fleming, oferta e demanda agregada', 'Alta'),
          makeTopic('bcb-p2-macro-3', 'Regime de metas para inflação, regra de Taylor e Copom', 'Alta'),
          makeTopic('bcb-p2-macro-4', 'Interação fiscal-monetária, sustentabilidade da dívida e dominância fiscal', 'Alta'),
          makeTopic('bcb-p2-macro-5', 'Crescimento econômico (Solow, crescimento endógeno) e ciclos reais', 'Média'),
        ],
      },
      {
        id: 'bcb-p2-micro',
        name: 'Microeconomia',
        weight: 10,
        relevancePercentage: 11,
        totalTopics: 4,
        topics: [
          makeTopic('bcb-p2-micro-1', 'Teoria do consumidor, escolha sob incerteza e utilidade esperada', 'Alta'),
          makeTopic('bcb-p2-micro-2', 'Teoria da firma, custos, maximização de lucros e oferta', 'Alta'),
          makeTopic('bcb-p2-micro-3', 'Estruturas de mercado, oligopólio (Cournot/Bertrand) e teoria dos jogos', 'Alta'),
          makeTopic('bcb-p2-micro-4', 'Falhas de mercado, externalidades e assimetria de informação', 'Média'),
        ],
      },
      {
        id: 'bcb-p2-fin',
        name: 'Finanças',
        weight: 10,
        relevancePercentage: 11,
        totalTopics: 4,
        topics: [
          makeTopic('bcb-p2-fin-1', 'Matemática financeira, curva de juros e estrutura a termo (ETTJ)', 'Alta'),
          makeTopic('bcb-p2-fin-2', 'Teoria moderna de carteiras, CAPM, APT e fronteira eficiente', 'Alta'),
          makeTopic('bcb-p2-fin-3', 'Derivativos financeiros, precificação de opções e swaps', 'Média'),
          makeTopic('bcb-p2-fin-4', 'Estabilidade financeira, alavancagem e riscos sistêmicos', 'Alta'),
        ],
      },
      {
        id: 'bcb-p2-est',
        name: 'Estatística e Econometria',
        weight: 20,
        relevancePercentage: 22,
        totalTopics: 5,
        topics: [
          makeTopic('bcb-p2-est-1', 'Probabilidade, distribuições contínuas/discretas e inferência estatística', 'Alta'),
          makeTopic('bcb-p2-est-2', 'Regressão linear (MQO), hipóteses de Gauss-Markov e diagnósticos', 'Alta'),
          makeTopic('bcb-p2-est-3', 'Endogeneidade, variáveis instrumentais (MQ2E) e dados em painel', 'Alta'),
          makeTopic('bcb-p2-est-4', 'Séries temporais: estacionariedade, ARIMA, VAR, cointegração e VECM', 'Alta'),
          makeTopic('bcb-p2-est-5', 'Modelos de resposta binária (Logit/Probit) e inferência causal', 'Média'),
        ],
      },
    ],
  },

  // =========================================================================
  // 4) BACEN 2027 — AUDITOR PERFIL 3: INTELIGÊNCIA DE DADOS (EDITAL OFICIAL FGV)
  // =========================================================================
  {
    id: 'exam-bacen-auditor-p3-2027',
    title: 'BACEN 2027 — Auditor (Perfil 3: Inteligência de Dados)',
    institution: 'Banco Central do Brasil',
    banca: 'FGV',
    role: 'Auditor • Perfil 3: Inteligência de Dados (BSB/SP/RJ)',
    salary: 'R$ 20.000,00',
    vacancies: 38,
    examDate: '2027-04-11',
    daysRemaining: computeDaysRemaining('2027-04-11'),
    status: 'publicado',
    pdfFileName: 'Edital nº 1/2026 — BCB/FGV (DOU 28/12/2026)',
    uploadedAt: '2026-12-30',
    subjects: [
      ...buildBacenAuditorCommonSubjects('bcb-p3'),
      {
        id: 'bcb-p3-bd',
        name: 'Fundamentos, Arquitetura e Bancos de Dados',
        weight: 10,
        relevancePercentage: 11,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-p3-bd-1', 'Modelagem relacional, normalização e SQL avançado (window functions/CTEs)', 'Alta'),
          makeTopic('bcb-p3-bd-2', 'Modelagem dimensional (Star/Snowflake), Data Warehouse e Lakehouse', 'Alta'),
          makeTopic('bcb-p3-bd-3', 'Bancos NoSQL, consistência (ACID/BASE) e indexação', 'Média'),
        ],
      },
      {
        id: 'bcb-p3-prog',
        name: 'Programação e Engenharia de Software para Dados',
        weight: 6,
        relevancePercentage: 7,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-p3-prog-1', 'Algoritmos, estruturas de dados e complexidade computacional', 'Alta'),
          makeTopic('bcb-p3-prog-2', 'Python e R para análise de dados, APIs e automação', 'Alta'),
          makeTopic('bcb-p3-prog-3', 'Versionamento Git, testes automatizados e reprodutibilidade', 'Média'),
        ],
      },
      {
        id: 'bcb-p3-eng',
        name: 'Engenharia, Integração e Processamento de Dados',
        weight: 8,
        relevancePercentage: 9,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-p3-eng-1', 'Pipelines ETL/ELT, orquestração, qualidade e linhagem', 'Alta'),
          makeTopic('bcb-p3-eng-2', 'Processamento distribuído (Spark), batch e streaming (Kafka)', 'Alta'),
          makeTopic('bcb-p3-eng-3', 'Arquiteturas em nuvem, particionamento e formatos colunares (Parquet)', 'Média'),
        ],
      },
      {
        id: 'bcb-p3-est',
        name: 'Probabilidade, Estatística, Econometria e Inferência',
        weight: 10,
        relevancePercentage: 11,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-p3-est-1', 'Inferência bayesiana/frequentista, testes de hipótese e bootstrap', 'Alta'),
          makeTopic('bcb-p3-est-2', 'Regressão, regularização (Ridge/Lasso), séries temporais e painel', 'Alta'),
          makeTopic('bcb-p3-est-3', 'Inferência causal, experimentos A/B e comunicação de incertezas', 'Alta'),
        ],
      },
      {
        id: 'bcb-p3-bi',
        name: 'Análise, BI e Visualização de Dados',
        weight: 6,
        relevancePercentage: 7,
        totalTopics: 2,
        topics: [
          makeTopic('bcb-p3-bi-1', 'Análise exploratória (EDA), detecção de outliers e KPIs', 'Alta'),
          makeTopic('bcb-p3-bi-2', 'Design de dashboards, storytelling analítico e percepção visual', 'Média'),
        ],
      },
      {
        id: 'bcb-p3-ml',
        name: 'Machine Learning, Ciência de Dados e IA',
        weight: 8,
        relevancePercentage: 9,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-p3-ml-1', 'Modelos supervisionados, ensembles (XGBoost/RF) e métricas (AUC/F1)', 'Alta'),
          makeTopic('bcb-p3-ml-2', 'Aprendizado não supervisionado, redução de dimensionalidade e clustering', 'Média'),
          makeTopic('bcb-p3-ml-3', 'Redes neurais, NLP, LLMs, RAG, explicabilidade (SHAP) e MLOps', 'Alta'),
        ],
      },
      {
        id: 'bcb-p3-gov',
        name: 'Qualidade, Governança, LGPD e IA Responsável',
        weight: 6,
        relevancePercentage: 7,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-p3-gov-1', 'Dimensões de qualidade de dados, catálogos e metadados', 'Alta'),
          makeTopic('bcb-p3-gov-2', 'Privacidade, anonimização e conformidade com a LGPD', 'Alta', ['Lei 13.709/18']),
          makeTopic('bcb-p3-gov-3', 'Viés algorítmico, justiça, auditoria e governança de IA', 'Alta'),
        ],
      },
      {
        id: 'bcb-p3-dec',
        name: 'Inteligência de Decisão e Setor Público',
        weight: 6,
        relevancePercentage: 6,
        totalTopics: 2,
        topics: [
          makeTopic('bcb-p3-dec-1', 'Estruturação de problemas decisórios e avaliação de políticas públicas', 'Média'),
          makeTopic('bcb-p3-dec-2', 'Dados abertos, supervisão orientada a dados e contexto do BCB', 'Média'),
        ],
      },
    ],
  },

  // =========================================================================
  // 5) BACEN 2027 — AUDITOR PERFIL 4: SEGURANÇA CIBERNÉTICA (EDITAL OFICIAL FGV)
  // =========================================================================
  {
    id: 'exam-bacen-auditor-p4-2027',
    title: 'BACEN 2027 — Auditor (Perfil 4: Segurança Cibernética)',
    institution: 'Banco Central do Brasil',
    banca: 'FGV',
    role: 'Auditor • Perfil 4: Segurança Cibernética (BSB)',
    salary: 'R$ 20.000,00',
    vacancies: 15,
    examDate: '2027-04-11',
    daysRemaining: computeDaysRemaining('2027-04-11'),
    status: 'publicado',
    pdfFileName: 'Edital nº 1/2026 — BCB/FGV (DOU 28/12/2026)',
    uploadedAt: '2026-12-30',
    subjects: [
      ...buildBacenAuditorCommonSubjects('bcb-p4'),
      {
        id: 'bcb-p4-risc',
        name: 'Gestão de Ameaças, Vulnerabilidades e Riscos',
        weight: 8,
        relevancePercentage: 9,
        totalTopics: 2,
        topics: [
          makeTopic('bcb-p4-risc-1', 'Modelagem de ameaças (STRIDE), CVSS e gestão de vulnerabilidades', 'Alta'),
          makeTopic('bcb-p4-risc-2', 'Gestão de riscos cibernéticos e continuidade de negócios (ISO 27005/22301)', 'Alta'),
        ],
      },
      {
        id: 'bcb-p4-def',
        name: 'Defesa Cibernética, Threat Intel e Incidentes',
        weight: 8,
        relevancePercentage: 9,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-p4-def-1', 'Red Team, Blue Team, Purple Team e framework MITRE ATT&CK', 'Alta'),
          makeTopic('bcb-p4-def-2', 'SOC, SIEM, SOAR, EDR/XDR e Threat Hunting', 'Alta'),
          makeTopic('bcb-p4-def-3', 'Ciclo de resposta a incidentes (NIST) e forense digital', 'Alta'),
        ],
      },
      {
        id: 'bcb-p4-app',
        name: 'AppSec, DevSecOps e Segurança em IA',
        weight: 8,
        relevancePercentage: 9,
        totalTopics: 2,
        topics: [
          makeTopic('bcb-p4-app-1', 'OWASP Top 10, SAST/DAST/SCA e ciclo de desenvolvimento seguro (SSDLC)', 'Alta'),
          makeTopic('bcb-p4-app-2', 'Segurança de APIs, supply chain (SBOM) e ameaças a modelos de IA', 'Alta'),
        ],
      },
      {
        id: 'bcb-p4-cld',
        name: 'Segurança de Nuvem, Contêineres e Orquestração',
        weight: 8,
        relevancePercentage: 9,
        totalTopics: 2,
        topics: [
          makeTopic('bcb-p4-cld-1', 'Modelo de responsabilidade compartilhada, CSPM e IAM em nuvem', 'Alta'),
          makeTopic('bcb-p4-cld-2', 'Hardening de contêineres Docker, Kubernetes, RBAC e secrets', 'Alta'),
        ],
      },
      {
        id: 'bcb-p4-red',
        name: 'Segurança de Redes, Identidades e Sistemas Operacionais',
        weight: 8,
        relevancePercentage: 9,
        totalTopics: 2,
        topics: [
          makeTopic('bcb-p4-red-1', 'Zero Trust, microssegmentação, WAF, DDoS e hardening Linux/Windows', 'Alta'),
          makeTopic('bcb-p4-red-2', 'OAuth 2.0, OpenID Connect, SAML, MFA/FIDO2 e Active Directory', 'Alta'),
        ],
      },
      {
        id: 'bcb-p4-crip',
        name: 'Criptografia, Chaves e Acessos Privilegiados',
        weight: 8,
        relevancePercentage: 9,
        totalTopics: 2,
        topics: [
          makeTopic('bcb-p4-crip-1', 'Criptografia simétrica/assimétrica, hashes, PKI, TLS 1.3 e pós-quântica', 'Alta'),
          makeTopic('bcb-p4-crip-2', 'Gestão de chaves (KMS/HSM) e acessos privilegiados (PAM)', 'Alta'),
        ],
      },
      {
        id: 'bcb-p4-arq',
        name: 'Arquitetura e Avaliação de Controles de Segurança',
        weight: 6,
        relevancePercentage: 6,
        totalTopics: 2,
        topics: [
          makeTopic('bcb-p4-arq-1', 'Defesa em profundidade, arquitetura de referência e testes de intrusão', 'Média'),
          makeTopic('bcb-p4-arq-2', 'Métricas de segurança, KRI/KPI e avaliação de eficácia de controles', 'Média'),
        ],
      },
      {
        id: 'bcb-p4-gov',
        name: 'Governança, Normas e Privacidade',
        weight: 6,
        relevancePercentage: 6,
        totalTopics: 2,
        topics: [
          makeTopic('bcb-p4-gov-1', 'Política de segurança cibernética do SFN e computação em nuvem', 'Alta', ['Res. CMN 4.893/21', 'Res. BCB 85/21']),
          makeTopic('bcb-p4-gov-2', 'ISO 27001/27002, NIST CSF, CIS Controls e LGPD', 'Alta', ['Lei 13.709/18']),
        ],
      },
    ],
  },

  // =========================================================================
  // 6) BACEN 2027 — TÉCNICO: SUPORTE TÉCNICO-ADMINISTRATIVO (EDITAL OFICIAL FGV)
  // =========================================================================
  {
    id: 'exam-bacen-tecnico-2027',
    title: 'BACEN 2027 — Técnico (Suporte Técnico-Administrativo)',
    institution: 'Banco Central do Brasil',
    banca: 'FGV',
    role: 'Técnico • Nível Médio (50 vagas • Peso 1,0 Gerais / 1,2 Espec.)',
    salary: 'R$ 8.300,00',
    vacancies: 50,
    examDate: '2027-04-11',
    daysRemaining: computeDaysRemaining('2027-04-11'),
    status: 'publicado',
    pdfFileName: 'Edital nº 2/2026 — BCB/FGV (DOU 28/12/2026)',
    uploadedAt: '2026-12-30',
    subjects: [
      {
        id: 'bcb-tec-lp',
        name: 'Língua Portuguesa (Geral • Peso 1,0)',
        weight: 10,
        relevancePercentage: 11,
        totalTopics: 4,
        topics: [
          makeTopic('bcb-tec-lp-1', 'Interpretação de textos, gêneros e coesão textual', 'Alta'),
          makeTopic('bcb-tec-lp-2', 'Concordância, regência, crase e pontuação', 'Alta'),
          makeTopic('bcb-tec-lp-3', 'Reescrita de frases e equivalência semântica', 'Alta'),
          makeTopic('bcb-tec-lp-4', 'Redação dissertativo-argumentativa (20 a 30 linhas • 60 pts)', 'Alta'),
        ],
      },
      {
        id: 'bcb-tec-rlm',
        name: 'Raciocínio Lógico Matemático (Geral • Peso 1,0)',
        weight: 6,
        relevancePercentage: 7,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-tec-rlm-1', 'Lógica proposicional, conectivos e equivalências', 'Alta'),
          makeTopic('bcb-tec-rlm-2', 'Porcentagem, juros simples/compostos e proporcionalidade', 'Alta'),
          makeTopic('bcb-tec-rlm-3', 'Análise de gráficos, tabelas, contagem e estatística básica', 'Média'),
        ],
      },
      {
        id: 'bcb-tec-ti',
        name: 'Letramento em Tecnologia (Geral • Peso 1,0)',
        weight: 10,
        relevancePercentage: 11,
        totalTopics: 4,
        topics: [
          makeTopic('bcb-tec-ti-1', 'Computação em nuvem, colaboração digital e planilhas/editores', 'Alta'),
          makeTopic('bcb-tec-ti-2', 'Segurança digital, phishing, MFA, backup e privacidade', 'Alta'),
          makeTopic('bcb-tec-ti-3', 'Fundamentos de dados, reconhecimento de padrões e apoio à decisão', 'Alta'),
          makeTopic('bcb-tec-ti-4', 'Inteligência Artificial generativa: uso ético, riscos e limitações', 'Alta'),
        ],
      },
      {
        id: 'bcb-tec-cid',
        name: 'Cidadania (Geral • Peso 1,0)',
        weight: 4,
        relevancePercentage: 4,
        totalTopics: 2,
        topics: [
          makeTopic('bcb-tec-cid-1', 'Ética pública, direitos fundamentais, inclusão e cidadania digital', 'Alta'),
          makeTopic('bcb-tec-cid-2', 'Transparência, acesso à informação e participação social', 'Média', ['Lei 12.527/11']),
        ],
      },
      {
        id: 'bcb-tec-dir',
        name: 'Noções de Dir. Const. e Adm. (Espec. • Peso 1,2)',
        weight: 12,
        relevancePercentage: 13,
        totalTopics: 4,
        topics: [
          makeTopic('bcb-tec-dir-1', 'Princípios fundamentais, direitos individuais e sociais', 'Alta', ['Arts. 1º–16, CF/88']),
          makeTopic('bcb-tec-dir-2', 'Organização do Estado, Administração Pública e servidores', 'Alta', ['Arts. 37–41, CF/88']),
          makeTopic('bcb-tec-dir-3', 'Atos administrativos, poderes, licitações e contratos', 'Alta', ['Lei 14.133/21']),
          makeTopic('bcb-tec-dir-4', 'Regime jurídico único, improbidade e processo administrativo', 'Alta', ['Lei 8.112/90', 'Lei 9.784/99']),
        ],
      },
      {
        id: 'bcb-tec-gp',
        name: 'Gestão Pública (Espec. • Peso 1,2)',
        weight: 9.6,
        relevancePercentage: 11,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-tec-gp-1', 'Governança pública, accountability, compliance e integridade', 'Alta', ['Dec. 9.203/17']),
          makeTopic('bcb-tec-gp-2', 'Planejamento estratégico, indicadores de desempenho e OKRs', 'Alta'),
          makeTopic('bcb-tec-gp-3', 'Gestão por processos (BPM) e qualidade no atendimento', 'Média'),
        ],
      },
      {
        id: 'bcb-tec-gpe',
        name: 'Gestão de Pessoas (Espec. • Peso 1,2)',
        weight: 9.6,
        relevancePercentage: 11,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-tec-gpe-1', 'Gestão por competências, avaliação de desempenho e feedback', 'Alta'),
          makeTopic('bcb-tec-gpe-2', 'Motivação, liderança, cultura e clima organizacional', 'Alta'),
          makeTopic('bcb-tec-gpe-3', 'Desenvolvimento de pessoas, qualidade de vida e diversidade', 'Média'),
        ],
      },
      {
        id: 'bcb-tec-log',
        name: 'Gestão Logística e Patrimonial (Espec. • Peso 1,2)',
        weight: 9.6,
        relevancePercentage: 11,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-tec-log-1', 'Administração de materiais, estoques (ABC/PEPS) e compras', 'Alta'),
          makeTopic('bcb-tec-log-2', 'Gestão patrimonial: tombamento, inventário, depreciação e baixa', 'Alta'),
          makeTopic('bcb-tec-log-3', 'Fiscalização de contratos administrativos e logística sustentável', 'Média', ['Lei 14.133/21']),
        ],
      },
      {
        id: 'bcb-tec-gof',
        name: 'Gestão Orçamentária e Financeira (Espec. • Peso 1,2)',
        weight: 9.6,
        relevancePercentage: 11,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-tec-gof-1', 'PPA, LDO, LOA, princípios orçamentários e créditos adicionais', 'Alta', ['Art. 165, CF/88', 'Lei 4.320/64']),
          makeTopic('bcb-tec-gof-2', 'Estágios da receita e da despesa (empenho, liquidação e pagamento)', 'Alta', ['Lei 4.320/64']),
          makeTopic('bcb-tec-gof-3', 'Lei de Responsabilidade Fiscal, transparência e controle financeiro', 'Alta', ['LC 101/00']),
        ],
      },
      {
        id: 'bcb-tec-seg',
        name: 'Segurança Institucional (Espec. • Peso 1,2)',
        weight: 9.6,
        relevancePercentage: 10,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-tec-seg-1', 'Segurança orgânica, controle de acesso e proteção de ativos', 'Alta'),
          makeTopic('bcb-tec-seg-2', 'Prevenção de riscos, planos de emergência e evacuação', 'Média'),
          makeTopic('bcb-tec-seg-3', 'Classificação de informações, sigilo e compliance institucional', 'Alta', ['Lei 12.527/11']),
        ],
      },
    ],
  },

  // =========================================================================
  // 7) BACEN 2027 — PROCURADOR (AUTORIZADO AGU/CEBRASPE • PORTARIA MGI 5.508/26)
  // =========================================================================
  {
    id: 'exam-bacen-procurador-2027',
    title: 'BACEN 2027 — Procurador (Projetado • AGU/Cebraspe)',
    institution: 'Banco Central do Brasil',
    banca: 'Cebraspe',
    role: 'Procurador do Banco Central (20 vagas autorizadas)',
    salary: 'R$ 24.500,00',
    vacancies: 20,
    examDate: '2027-08-15',
    daysRemaining: computeDaysRemaining('2027-08-15'),
    status: 'confirmado',
    pdfFileName: 'Portaria MGI nº 5.508/2026 (Aguardando Edital Cebraspe)',
    uploadedAt: '2026-12-30',
    subjects: [
      {
        id: 'bcb-proc-sfn',
        name: 'Direito do Sistema Financeiro e Monetário',
        weight: 22,
        relevancePercentage: 22,
        totalTopics: 4,
        topics: [
          makeTopic('bcb-proc-sfn-1', 'Autonomia operacional do BCB e competências do CMN', 'Alta', ['LC 179/21', 'Lei 4.595/64']),
          makeTopic('bcb-proc-sfn-2', 'Processo Administrativo Sancionador (PAS) e CRSFN', 'Alta', ['Lei 13.506/17']),
          makeTopic('bcb-proc-sfn-3', 'Regimes especiais de intervenção e liquidação extrajudicial', 'Alta', ['Lei 6.024/74']),
          makeTopic('bcb-proc-sfn-4', 'Sigilo bancário, SPB, Pix, câmbio e PLD/FTP', 'Alta', ['LC 105/01', 'Lei 12.865/13', 'Lei 14.286/21']),
        ],
      },
      {
        id: 'bcb-proc-adm',
        name: 'Direito Administrativo e Constitucional',
        weight: 24,
        relevancePercentage: 24,
        totalTopics: 4,
        topics: [
          makeTopic('bcb-proc-adm-1', 'Controle de constitucionalidade, ordem econômica e finanças', 'Alta', ['Arts. 170–192, CF/88']),
          makeTopic('bcb-proc-adm-2', 'Agências reguladoras, autarquias especiais e poder normativo', 'Alta', ['Lei 13.848/19']),
          makeTopic('bcb-proc-adm-3', 'Atos, contratos, licitações e responsabilidade civil do Estado', 'Alta', ['Lei 14.133/21']),
          makeTopic('bcb-proc-adm-4', 'Improbidade, servidores públicos e LINDB', 'Alta', ['Lei 14.230/21', 'DL 4.657/42']),
        ],
      },
      {
        id: 'bcb-proc-proc',
        name: 'Direito Processual Civil e Fazenda Pública',
        weight: 18,
        relevancePercentage: 18,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-proc-proc-1', 'Prerrogativas da Fazenda Pública, prazos e remessa necessária', 'Alta', ['Arts. 183 e 496, CPC']),
          makeTopic('bcb-proc-proc-2', 'Tutelas provisórias, mandado de segurança e ação civil pública', 'Alta', ['Lei 12.016/09', 'Lei 7.347/85']),
          makeTopic('bcb-proc-proc-3', 'Execução fiscal, recursos aos tribunais superiores e precedentes', 'Alta', ['Lei 6.830/80']),
        ],
      },
      {
        id: 'bcb-proc-emp',
        name: 'Direito Empresarial, Civil e Tributário',
        weight: 20,
        relevancePercentage: 20,
        totalTopics: 3,
        topics: [
          makeTopic('bcb-proc-emp-1', 'Sociedades anônimas, mercado de capitais e recuperação judicial', 'Alta', ['Lei 6.404/76', 'Lei 11.101/05']),
          makeTopic('bcb-proc-emp-2', 'Obrigações, contratos bancários e títulos de crédito', 'Alta', ['Código Civil', 'Lei 10.931/04']),
          makeTopic('bcb-proc-emp-3', 'Sistema Tributário Nacional, crédito tributário e IOF', 'Média', ['CTN']),
        ],
      },
      {
        id: 'bcb-proc-pen',
        name: 'Direito Penal Econômico e Financeiro',
        weight: 16,
        relevancePercentage: 16,
        totalTopics: 2,
        topics: [
          makeTopic('bcb-proc-pen-1', 'Crimes contra o Sistema Financeiro Nacional', 'Alta', ['Lei 7.492/86']),
          makeTopic('bcb-proc-pen-2', 'Lavagem de dinheiro e quebra de sigilo bancário', 'Alta', ['Lei 9.613/98', 'LC 105/01']),
        ],
      },
    ],
  },
];

export const PRF_BACEN_VADE_MECUM: VadeMecumArticle[] = [
  {
    id: 'vm-ctb-165a',
    diploma: 'CTB (Lei 9.503/97)',
    numberStr: 'Art. 165-A',
    title: 'Recusa ao Teste do Bafômetro (Etilômetro)',
    text: 'Recusar-se a ser submetido a teste, exame clínico, perícia ou outro procedimento que permita certificar influência de álcool ou outra substância psicoativa: Infração gravíssima; penalidade de multa (dez vezes) e suspensão do direito de dirigir por 12 meses.',
    incidence: 'Alta',
    trapKeywords: ['crime de trânsito', 'prisão', 'suspensão por 6 meses', 'multa simples'],
    bancaTrapNote:
      'A mera RECUSA é infração ADMINISTRATIVA gravíssima (multa 10x + suspensão 12 meses), e NÃO crime autônomo do art. 306.',
    tags: ['PRF', 'Trânsito', 'CTB', 'Cebraspe'],
  },
  {
    id: 'vm-ctb-306',
    diploma: 'CTB (Lei 9.503/97)',
    numberStr: 'Art. 306',
    title: 'Embriaguez ao Volante (Crime de Trânsito)',
    text: 'Conduzir veículo automotor com capacidade psicomotora alterada em razão da influência de álcool ou de outra substância psicoativa que determine dependência. Constatação: concentração igual ou superior a 6 dg de álcool por litro de sangue ou 0,3 mg por litro de ar alveolar.',
    incidence: 'Alta',
    trapKeywords: ['qualquer quantidade', '0,05 mg/L', 'exclusivamente bafômetro'],
    bancaTrapNote:
      'Qualquer concentração gera infração administrativa (art. 165); o CRIME (art. 306) exige 0,3 mg/L de ar alveolar ou sinais de alteração da capacidade psicomotora.',
    tags: ['PRF', 'Trânsito', 'CTB', 'Cebraspe'],
  },
  {
    id: 'vm-cf-144-prf',
    diploma: 'CF/88',
    numberStr: 'Art. 144, § 2º',
    title: 'Competência Constitucional da PRF',
    text: 'A polícia rodoviária federal, órgão permanente, organizado e mantido pela União e estruturado em carreira, destina-se, na forma da lei, ao patrulhamento ostensivo das rodovias federais.',
    incidence: 'Alta',
    trapKeywords: ['polícia judiciária', 'investigação de crimes', 'rodovias estaduais'],
    bancaTrapNote:
      'A PRF realiza patrulhamento OSTENSIVO das rodovias FEDERAIS; não exerce função de polícia judiciária da União (competência da PF).',
    tags: ['PRF', 'Constitucional', 'Cebraspe'],
  },
  {
    id: 'vm-lc179-1-4',
    diploma: 'LC 179/2021 (Autonomia BCB)',
    numberStr: 'Arts. 1º a 4º',
    title: 'Objetivos e Autonomia do Banco Central do Brasil',
    text: 'O BCB é autarquia de natureza especial caracterizada pela ausência de vinculação a Ministério, de tutela ou de subordinação hierárquica, e pela autonomia técnica, operacional, administrativa e financeira. Objetivo fundamental: assegurar a estabilidade de preços. Objetivos acessórios (sem prejuízo do fundamental): zelar pela estabilidade do sistema financeiro, suavizar flutuações e fomentar o pleno emprego.',
    incidence: 'Alta',
    trapKeywords: ['vinculada ao Ministério da Fazenda', 'pleno emprego como objetivo principal', 'mandato coincidente'],
    bancaTrapNote:
      'O Presidente e Diretores têm mandato fixo de 4 anos NÃO coincidente com o do Presidente da República. Estabilidade de preços é o objetivo FUNDAMENTAL.',
    tags: ['BACEN', 'FGV', 'Cebraspe', 'SFN'],
  },
  {
    id: 'vm-lei4595-9',
    diploma: 'Lei 4.595/1964 (SFN)',
    numberStr: 'Art. 9º e Art. 10',
    title: 'Execução da Política Monetária e Competências do BCB',
    text: 'Compete ao Banco Central do Brasil cumprir e fazer cumprir as disposições que lhe são atribuídas pela legislação em vigor e as normas expedidas pelo Conselho Monetário Nacional (CMN), emitir moeda-papel e moeda metálica, receber recolhimentos compulsórios e realizar operações de redesconto e empréstimo.',
    incidence: 'Alta',
    trapKeywords: ['CMN emite moeda', 'BCB define metas de inflação sozinho'],
    bancaTrapNote:
      'O CMN formula a diretriz/meta (órgão normativo); o BCB EXECUTA e fiscaliza (órgão supervisor/executor). Quem emite moeda é o BCB, não a Casa da Moeda.',
    tags: ['BACEN', 'FGV', 'SFN'],
  },
  {
    id: 'vm-lei13506-pas',
    diploma: 'Lei 13.506/2017 (PAS-BC)',
    numberStr: 'Arts. 5º e 7º',
    title: 'Penalidades e Limite de Multa no PAS do BCB',
    text: 'O Banco Central pode aplicar admoestação pública, multa (até R$ 2 bilhões ou 0,5% da receita de serviços e produtos financeiros), proibição de prestar serviços/atividades e inabilitação para atuação em cargos de direção por até 20 anos.',
    incidence: 'Alta',
    trapKeywords: ['R$ 500 milhões', '10 anos', 'sem recurso ao CRSFN'],
    bancaTrapNote:
      'A reforma da Lei 13.506/17 elevou a multa máxima para R$ 2 BILHÕES e a inabilitação para até 20 ANOS, cabendo recurso ao CRSFN.',
    tags: ['BACEN', 'FGV', 'Procurador', 'Auditor'],
  },
  {
    id: 'vm-lei12865-pix',
    diploma: 'Lei 12.865/2013 (SPB/Pix)',
    numberStr: 'Art. 6º',
    title: 'Arranjos e Instituições de Pagamento',
    text: 'Arranjo de pagamento é o conjunto de regras e procedimentos que disciplina a prestação de determinado serviço de pagamento ao público. Instituição de pagamento é a pessoa jurídica que adere a arranjo(s) e executa serviços de pagamento, sendo vedada a realização de atividades privativas de instituições financeiras (como concessão de empréstimo).',
    incidence: 'Alta',
    trapKeywords: ['conceder empréstimos livremente', 'captar depósito à vista'],
    bancaTrapNote:
      'Instituição de pagamento NÃO é banco: não pode conceder empréstimos nem financiamentos com recursos próprios de forma privativa de IF.',
    tags: ['BACEN', 'FGV', 'SPB', 'Pix'],
  },
  {
    id: 'vm-lc105-sigilo',
    diploma: 'LC 105/2001 (Sigilo Bancário)',
    numberStr: 'Arts. 1º e 10',
    title: 'Dever de Sigilo e Crime de Quebra Ilegal',
    text: 'As instituições financeiras conservarão sigilo em suas operações ativas e passivas e serviços prestados. A quebra de sigilo fora das hipóteses autorizadas constitui crime punido com reclusão de 1 a 4 anos e multa.',
    incidence: 'Alta',
    trapKeywords: ['sigilo absoluto', 'detenção', 'exclusivamente poder judiciário'],
    bancaTrapNote:
      'Sigilo bancário é RELATIVO. Além do Judiciário, CPIs federais/estaduais e autoridades fiscais (nos limites legais do art. 6º) podem ter acesso.',
    tags: ['BACEN', 'FGV', 'Procurador', 'Penal'],
  },
];

export const PRF_BACEN_TRAP_CHALLENGES: PrfBacenTrapChallenge[] = [
  {
    id: 'trap-prf-ctb-165a',
    diploma: 'CTB (Lei 9.503/97)',
    numberStr: 'Art. 165-A',
    topic: 'Recusa ao Etilômetro',
    banca: 'Cebraspe',
    adulteratedText:
      'A recusa em submeter-se ao teste do etilômetro configura crime de trânsito punido com detenção de seis meses a três anos e suspensão da CNH por 12 meses.',
    trapWord: 'crime de trânsito punido com detenção',
    originalWord: 'infração administrativa gravíssima (multa 10x)',
    explanation:
      'A simples recusa ao bafômetro (Art. 165-A) é infração administrativa gravíssima com multa decuplicada e suspensão de 12 meses, NÃO crime do Art. 306.',
    frequency: 'Altíssima na PRF',
  },
  {
    id: 'trap-bacen-lc179-obj',
    diploma: 'LC 179/2021',
    numberStr: 'Art. 3º',
    topic: 'Objetivo Fundamental do BCB',
    banca: 'FGV',
    adulteratedText:
      'O objetivo fundamental do Banco Central do Brasil é fomentar o pleno emprego, competindo-lhe acessoriamente assegurar a estabilidade de preços.',
    trapWord: 'fomentar o pleno emprego',
    originalWord: 'assegurar a estabilidade de preços',
    explanation:
      'Inversão clássica: assegurar a estabilidade de preços é o objetivo FUNDAMENTAL; estabilidade financeira, suavizar flutuações e pleno emprego são objetivos acessórios (sem prejuízo do fundamental).',
    frequency: 'Muito Alta no BACEN',
  },
  {
    id: 'trap-bacen-lei13506-multa',
    diploma: 'Lei 13.506/2017',
    numberStr: 'Art. 7º',
    topic: 'Limite de Multa no PAS-BC',
    banca: 'FGV / Cebraspe',
    adulteratedText:
      'No processo administrativo sancionador, o Banco Central poderá aplicar multa de até R$ 500.000.000,00 (quinhentos milhões de reais) e inabilitação por até 10 anos.',
    trapWord: 'R$ 500.000.000,00 (quinhentos milhões de reais) e inabilitação por até 10 anos',
    originalWord: 'R$ 2.000.000.000,00 (dois bilhões de reais) e inabilitação por até 20 anos',
    explanation:
      'A Lei 13.506/2017 elevou os tetos sancionatórios para até R$ 2 bilhões (ou 0,5% da receita de serviços/produtos) e inabilitação por até 20 anos.',
    frequency: 'Alta no BACEN',
  },
];
