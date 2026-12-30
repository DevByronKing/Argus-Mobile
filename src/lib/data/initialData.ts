import type {
  DailyMission,
  DiscursivePrompt,
  ExamNotice,
  Flashcard,
  UserMetrics,
  VadeMecumArticle,
} from '../types';
import { toDateOnlyString } from '../sm2.ts';
import {
  PRF_BACEN_2027_EXAMS,
  PRF_BACEN_TRAP_CHALLENGES,
  PRF_BACEN_VADE_MECUM,
} from './prfBacenEditais.ts';
import {
  PRF_BACEN_DISCURSIVE_PROMPTS,
  PRF_BACEN_FLASHCARDS,
} from './prfBacenStudyContent.ts';

export interface TrapChallenge {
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

const todayStr = toDateOnlyString(new Date());

export const INITIAL_EXAMS: ExamNotice[] = [
  {
    id: 'exam-sefaz-sp-2026',
    title: 'SEFAZ-SP - Auditor Fiscal de Rendas',
    institution: 'Secretaria da Fazenda de São Paulo',
    banca: 'FGV',
    role: 'Auditor Fiscal de Rendas Estaduais',
    salary: 'R$ 31.850,00',
    vacancies: 120,
    examDate: '2026-12-20',
    daysRemaining: 26,
    status: 'publicado',
    pdfFileName: 'Edital_SEFAZ_SP_2026.pdf',
    uploadedAt: '2026-11-01',
    subjects: [
      {
        id: 'sub-trib',
        name: 'Direito Tributário & ICMS/IBS',
        weight: 3,
        relevancePercentage: 38,
        totalTopics: 3,
        topics: [
          {
            id: 'top-trib-1',
            name: 'Limitações ao Poder de Tributar e Imunidades',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 145-156, CF/88'],
          },
          {
            id: 'top-trib-2',
            name: 'Suspensão da Exigibilidade do Crédito Tributário (MODIFICA)',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Art. 151 do CTN'],
          },
          {
            id: 'top-trib-3',
            name: 'Não Cumulatividade e Reforma Tributária (IBS/CBS)',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['EC 132/2023'],
          },
        ],
      },
      {
        id: 'sub-adm-fisc',
        name: 'Direito Administrativo',
        weight: 2,
        relevancePercentage: 24,
        totalTopics: 3,
        topics: [
          {
            id: 'top-af-1',
            name: 'Atos Administrativos: Convalidação vs Anulação',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Art. 55 da Lei 9.784/99'],
          },
          {
            id: 'top-af-2',
            name: 'Nova Lei de Licitações e Contratos',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Lei 14.133/21'],
          },
          {
            id: 'top-af-3',
            name: 'Improbidade Administrativa (Reforma LIA)',
            frequencyInBanca: 'Média',
            status: 'Não Estudado',
            articlesOrLaws: ['Lei 14.230/21'],
          },
        ],
      },
      {
        id: 'sub-contab',
        name: 'Contabilidade Geral & Avançada',
        weight: 3,
        relevancePercentage: 24,
        totalTopics: 2,
        topics: [
          {
            id: 'top-ct-1',
            name: 'Demonstrações Contábeis (BP, DRE, DFC)',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Lei 6.404/76'],
          },
          {
            id: 'top-ct-2',
            name: 'Pronunciamentos Técnicos CPCs (Estoques e Imobilizado)',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
          },
        ],
      },
      {
        id: 'sub-port-fgv',
        name: 'Língua Portuguesa (FGV)',
        weight: 2,
        relevancePercentage: 14,
        totalTopics: 2,
        topics: [
          {
            id: 'top-pf-1',
            name: 'Semântica, Inferência e Reescrita FGV',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
          },
          {
            id: 'top-pf-2',
            name: 'Crase, Regência e Concordância',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
          },
        ],
      },
    ],
  },
  {
    id: 'exam-inss-2026',
    title: 'INSS 2026 - Técnico do Seguro Social',
    institution: 'Instituto Nacional do Seguro Social',
    banca: 'Cebraspe',
    role: 'Técnico do Seguro Social',
    salary: 'R$ 6.596,52',
    vacancies: 1500,
    examDate: '2026-12-28',
    daysRemaining: 34,
    status: 'publicado',
    pdfFileName: 'Edital_Abertura_INSS_2026.pdf',
    uploadedAt: '2026-10-15',
    subjects: [
      {
        id: 'sub-dir-prev',
        name: 'Seguridade Social (Direito Previdenciário)',
        weight: 3,
        relevancePercentage: 58,
        totalTopics: 4,
        topics: [
          {
            id: 'top-prev-1',
            name: 'Princípios e Diretrizes da Seguridade Social',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 194 e 195 da CF/88'],
          },
          {
            id: 'top-prev-2',
            name: 'Segurados Obrigatórios e Facultativos',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 11 a 14 da Lei 8.213/91'],
          },
          {
            id: 'top-prev-3',
            name: 'Manutenção e Perda da Qualidade de Segurado (Período de Graça)',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Art. 15 da Lei 8.213/91'],
          },
          {
            id: 'top-prev-4',
            name: 'Benefícios Previdenciários em Espécie',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Lei 8.213/91'],
          },
        ],
      },
      {
        id: 'sub-dir-adm',
        name: 'Direito Administrativo',
        weight: 2,
        relevancePercentage: 22,
        totalTopics: 2,
        topics: [
          {
            id: 'top-adm-1',
            name: 'Regime Jurídico dos Servidores (Lei 8.112/90)',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Lei 8.112/90'],
          },
          {
            id: 'top-adm-2',
            name: 'Atos Administrativos e Improbidade',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Lei 14.230/21'],
          },
        ],
      },
      {
        id: 'sub-dir-const',
        name: 'Direito Constitucional',
        weight: 2,
        relevancePercentage: 20,
        totalTopics: 2,
        topics: [
          {
            id: 'top-const-1',
            name: 'Direitos e Garantias Fundamentais (Art. 5º)',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Art. 5º, CF/88'],
          },
          {
            id: 'top-const-2',
            name: 'Administração Pública (Arts. 37 a 41)',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 37-41, CF/88'],
          },
        ],
      },
    ],
  },
  {
    id: 'exam-pf-2026',
    title: 'Polícia Federal - Agente & Escrivão',
    institution: 'Departamento de Polícia Federal',
    banca: 'Cebraspe',
    role: 'Agente e Escrivão de Polícia Federal',
    salary: 'R$ 13.900,54',
    vacancies: 1800,
    examDate: '2027-01-18',
    daysRemaining: 55,
    status: 'confirmado',
    pdfFileName: 'Edital_PF_2026.pdf',
    uploadedAt: '2026-10-25',
    subjects: [
      {
        id: 'sub-pf-penal',
        name: 'Direito Penal & Legislação Especial',
        weight: 3,
        relevancePercentage: 35,
        totalTopics: 3,
        topics: [
          {
            id: 'top-pf-pen-1',
            name: 'Crimes Contra a Administração Pública e Tráfico',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 312-327 CP', 'Lei 11.343/06'],
          },
          {
            id: 'top-pf-pen-2',
            name: 'Crimes Cibernéticos e Sistema Financeiro',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Lei 14.155/21'],
          },
          {
            id: 'top-pf-pen-3',
            name: 'Organizações Criminosas e Lavagem de Capitais',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Lei 12.850/13', 'Lei 9.613/98'],
          },
        ],
      },
      {
        id: 'sub-pf-ti',
        name: 'Informática Aplicada & Segurança',
        weight: 3,
        relevancePercentage: 35,
        totalTopics: 2,
        topics: [
          {
            id: 'top-pf-ti-1',
            name: 'Redes, Criptografia e Segurança Cibernética',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
          },
          {
            id: 'top-pf-ti-2',
            name: 'Banco de Dados (SQL/NoSQL) & Python',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
          },
        ],
      },
      {
        id: 'sub-pf-cpp',
        name: 'Direito Processual Penal',
        weight: 2,
        relevancePercentage: 30,
        totalTopics: 2,
        topics: [
          {
            id: 'top-pf-cpp-1',
            name: 'Inquérito Policial e Cadeia de Custódia',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 4º-23 e 158-A CPP'],
          },
          {
            id: 'top-pf-cpp-2',
            name: 'Prisões Cautelares e Interceptação Telefônica',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Lei 9.296/96'],
          },
        ],
      },
    ],
  },
  {
    id: 'exam-oab-43',
    title: 'OAB 43º Exame de Ordem Unificado',
    institution: 'Conselho Federal da OAB',
    banca: 'FGV',
    role: 'Advogado(a)',
    salary: 'Honorários Livres',
    vacancies: 9999,
    examDate: '2026-12-15',
    daysRemaining: 21,
    status: 'publicado',
    pdfFileName: 'Edital_OAB_43.pdf',
    uploadedAt: '2026-10-10',
    subjects: [
      {
        id: 'sub-oab-etica',
        name: 'Ética Profissional e Estatuto da OAB',
        weight: 3,
        relevancePercentage: 40,
        totalTopics: 3,
        topics: [
          {
            id: 'top-etica-1',
            name: 'Incompatibilidades e Impedimentos',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 27-30 EOAB'],
          },
          {
            id: 'top-etica-2',
            name: 'Sociedade de Advogados e Honorários',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 15-22 EOAB'],
          },
          {
            id: 'top-etica-3',
            name: 'Infrações e Sanções Disciplinares',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 34-43 EOAB'],
          },
        ],
      },
      {
        id: 'sub-oab-const',
        name: 'Direito Constitucional',
        weight: 2,
        relevancePercentage: 30,
        totalTopics: 2,
        topics: [
          {
            id: 'top-oab-const-1',
            name: 'Controle de Constitucionalidade (ADI, ADC, ADPF)',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 102-103 CF/88'],
          },
          {
            id: 'top-oab-const-2',
            name: 'Remédios Constitucionais (MS, HC, HD)',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Art. 5º, LXVIII-LXXIII CF/88'],
          },
        ],
      },
      {
        id: 'sub-oab-adm',
        name: 'Direito Administrativo',
        weight: 2,
        relevancePercentage: 30,
        totalTopics: 2,
        topics: [
          {
            id: 'top-oab-adm-1',
            name: 'Licitações e Contratos (Lei 14.133/21)',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Lei 14.133/21'],
          },
          {
            id: 'top-oab-adm-2',
            name: 'Poderes e Atos Administrativos',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
          },
        ],
      },
    ],
  },
  {
    id: 'exam-tjsp-2026',
    title: 'TJ-SP - Escrevente Técnico Judiciário',
    institution: 'Tribunal de Justiça de São Paulo',
    banca: 'Vunesp',
    role: 'Escrevente Técnico Judiciário',
    salary: 'R$ 6.345,94',
    vacancies: 572,
    examDate: '2027-02-15',
    daysRemaining: 80,
    status: 'previsto',
    pdfFileName: 'Edital_TJSP_Escrevente.pdf',
    uploadedAt: '2026-11-10',
    subjects: [
      {
        id: 'sub-tjsp-cpc',
        name: 'Direito Processual Civil',
        weight: 3,
        relevancePercentage: 30,
        totalTopics: 3,
        topics: [
          {
            id: 'top-tjsp-cpc-1',
            name: 'Prazos Processuais em Dias Úteis e Auxiliares da Justiça',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 149-155 e 219 CPC'],
          },
          {
            id: 'top-tjsp-cpc-2',
            name: 'Tutela de Urgência e Evidência',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 300 e 311 CPC'],
          },
          {
            id: 'top-tjsp-cpc-3',
            name: 'Recursos e Juizados Especiais',
            frequencyInBanca: 'Média',
            status: 'Não Estudado',
            articlesOrLaws: ['Lei 9.099/95'],
          },
        ],
      },
      {
        id: 'sub-tjsp-normas',
        name: 'Normas da Corregedoria Geral da Justiça',
        weight: 3,
        relevancePercentage: 25,
        totalTopics: 2,
        topics: [
          {
            id: 'top-tjsp-cgj-1',
            name: 'Deveres, Proibições e Atos dos Ofícios de Justiça',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['NSCGJ / TJ-SP'],
          },
          {
            id: 'top-tjsp-cgj-2',
            name: 'Processo Eletrônico, Cargas e Certidões',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
          },
        ],
      },
      {
        id: 'sub-tjsp-port',
        name: 'Língua Portuguesa (Vunesp)',
        weight: 3,
        relevancePercentage: 25,
        totalTopics: 2,
        topics: [
          {
            id: 'top-tjsp-port-1',
            name: 'Concordância, Regência Verbal/Nominal e Crase',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
          },
          {
            id: 'top-tjsp-port-2',
            name: 'Interpretação de Texto e Reescrita',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
          },
        ],
      },
      {
        id: 'sub-tjsp-penal',
        name: 'Direito Penal & Processual Penal',
        weight: 2,
        relevancePercentage: 20,
        totalTopics: 2,
        topics: [
          {
            id: 'top-tjsp-pen-1',
            name: 'Falsidade Documental e Crimes Contra a Fé Pública',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 297-311 CP'],
          },
          {
            id: 'top-tjsp-pen-2',
            name: 'Prazos, Citações e Intimações no CPP',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 351-372 e 798 CPP'],
          },
        ],
      },
    ],
  },
  {
    id: 'exam-trt-2026',
    title: 'TRT / TRF - Analista e Técnico Judiciário',
    institution: 'Tribunais Regionais do Trabalho e Federais',
    banca: 'FCC',
    role: 'Analista e Técnico Judiciário',
    salary: 'R$ 13.994,78',
    vacancies: 320,
    examDate: '2027-03-10',
    daysRemaining: 103,
    status: 'previsto',
    pdfFileName: 'Edital_TRT_FCC.pdf',
    uploadedAt: '2026-11-12',
    subjects: [
      {
        id: 'sub-trt-trab',
        name: 'Direito do Trabalho & CLT',
        weight: 3,
        relevancePercentage: 35,
        totalTopics: 3,
        topics: [
          {
            id: 'top-trt-1',
            name: 'Teletrabalho, Jornada e Controle de Ponto',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Art. 62, III CLT', 'Lei 14.442/22'],
          },
          {
            id: 'top-trt-2',
            name: 'Estabilidade da Gestante e Contrato por Prazo Determinado',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Súmula 244 TST', 'Tema 497/STF'],
          },
          {
            id: 'top-trt-3',
            name: 'Equiparação Salarial e Rescisão Contratual',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Art. 461 e 477 CLT'],
          },
        ],
      },
      {
        id: 'sub-trt-ptrab',
        name: 'Direito Processual do Trabalho',
        weight: 3,
        relevancePercentage: 30,
        totalTopics: 2,
        topics: [
          {
            id: 'top-trt-p1',
            name: 'Competência da Justiça do Trabalho e Audiência',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Art. 114 CF/88'],
          },
          {
            id: 'top-trt-p2',
            name: 'Recursos Trabalhistas (RO, RR e Prazos)',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 893-899 CLT'],
          },
        ],
      },
      {
        id: 'sub-trt-const',
        name: 'Direito Constitucional & Administrativo',
        weight: 2,
        relevancePercentage: 35,
        totalTopics: 2,
        topics: [
          {
            id: 'top-trt-c1',
            name: 'Direitos Sociais e Poder Judiciário na CF/88',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Arts. 7º e 92-116 CF/88'],
          },
          {
            id: 'top-trt-c2',
            name: 'Servidores Públicos (Lei 8.112/90) e Licitações',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Lei 8.112/90', 'Lei 14.133/21'],
          },
        ],
      },
    ],
  },
  {
    id: 'exam-caixa-2026',
    title: 'Caixa & Banco do Brasil - Carreira Bancária',
    institution: 'Caixa Econômica Federal / Banco do Brasil',
    banca: 'Cesgranrio',
    role: 'Técnico Bancário / Escriturário',
    salary: 'R$ 5.436,00 + Benefícios',
    vacancies: 4000,
    examDate: '2027-02-28',
    daysRemaining: 93,
    status: 'previsto',
    pdfFileName: 'Edital_Bancario_Cesgranrio.pdf',
    uploadedAt: '2026-11-15',
    subjects: [
      {
        id: 'sub-cx-banc',
        name: 'Conhecimentos Bancários & SFN',
        weight: 3,
        relevancePercentage: 45,
        totalTopics: 3,
        topics: [
          {
            id: 'top-cx-1',
            name: 'Sistema Financeiro Nacional: CMN, BACEN e CVM',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Lei 4.595/64'],
          },
          {
            id: 'top-cx-2',
            name: 'Pix Automático, Open Finance e Produtos FGC',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Resolução BCB 352/23'],
          },
          {
            id: 'top-cx-3',
            name: 'Prevenção à Lavagem de Dinheiro e LGPD',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
            articlesOrLaws: ['Lei 9.613/98', 'Lei 13.709/18'],
          },
        ],
      },
      {
        id: 'sub-cx-vend',
        name: 'Atendimento, Vendas & Matemática Financeira',
        weight: 2,
        relevancePercentage: 30,
        totalTopics: 2,
        topics: [
          {
            id: 'top-cx-4',
            name: 'Juros Compostos, Taxas Equivalentes e CDC Bancário',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
          },
          {
            id: 'top-cx-5',
            name: 'Ética, Ouvidoria e Negociação Digital',
            frequencyInBanca: 'Média',
            status: 'Não Estudado',
          },
        ],
      },
      {
        id: 'sub-cx-port',
        name: 'Língua Portuguesa & Tecnologia',
        weight: 2,
        relevancePercentage: 25,
        totalTopics: 2,
        topics: [
          {
            id: 'top-cx-6',
            name: 'Interpretação Textual Cesgranrio',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
          },
          {
            id: 'top-cx-7',
            name: 'Segurança Digital, Phishing e Nuvem',
            frequencyInBanca: 'Alta',
            status: 'Não Estudado',
          },
        ],
      },
    ],
  },
  ...PRF_BACEN_2027_EXAMS,
];

export const INITIAL_METRICS: UserMetrics = {
  totalAnswered: 0,
  totalCorrect: 0,
  globalAccuracy: 0,
  streakDays: 1,
  totalStudyMinutes: 0,
  estimatedCutoffScore: 78.5,
  probabilityOfPassing: 42,
  errorDistribution: {
    pegadinha_banca: 0,
    lacuna_teorica: 0,
    leitura_apressada: 0,
    curva_esquecimento: 0,
  },
  bancaAlignment: [
    { banca: 'Cebraspe', userProficiency: 62, bancaRequirement: 80 },
    { banca: 'FGV', userProficiency: 58, bancaRequirement: 75 },
    { banca: 'FCC', userProficiency: 70, bancaRequirement: 82 },
    { banca: 'Vunesp', userProficiency: 68, bancaRequirement: 85 },
  ],
};

export const INITIAL_FLASHCARDS: Flashcard[] = [
  {
    id: 'fc-1',
    subjectName: 'Direito Previdenciário',
    topicName: 'Segurados Obrigatórios',
    front:
      'O síndico de condomínio isento de taxa condominial é segurado obrigatório da Previdência Social?',
    back: 'SIM! Na condição de Contribuinte Individual. A dispensa da taxa condominial tem natureza jurídica de remuneração indireta (Art. 12, V, "f", Lei 8.212/91).',
    nextReviewDate: todayStr,
    intervalDays: 1,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['INSS', 'Administrativa', 'Cebraspe'],
  },
  {
    id: 'fc-2',
    subjectName: 'Direito Administrativo',
    topicName: 'Improbidade Administrativa',
    front:
      'Existe ato de improbidade administrativa culposo na Lei 8.429/92 após a Lei 14.230/2021?',
    back: 'NÃO! A reforma extinguiu qualquer modalidade culposa. Todos os atos de improbidade (arts. 9, 10 e 11) exigem DOLO ESPECÍFICO.',
    nextReviewDate: todayStr,
    intervalDays: 1,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['Tribunais', 'Policial', 'Fiscal', 'Administrativa', 'Jurídica', 'Controle'],
  },
  {
    id: 'fc-3',
    subjectName: 'Direito Processual Civil',
    topicName: 'Contagem de Prazos (Art. 219 CPC)',
    front:
      'Na contagem de prazo em dias no CPC/2015, os dias úteis valem também para prescrição e decadência?',
    back: 'NÃO! Art. 219, parágrafo único: a contagem em dias úteis aplica-se SOMENTE aos prazos processuais. Prazos de direito material (prescrição/decadência) correm em dias corridos.',
    nextReviewDate: todayStr,
    intervalDays: 1,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['Tribunais', 'TJ-SP', 'TRF', 'TRT', 'Jurídica', 'Vunesp', 'FCC'],
  },
  {
    id: 'fc-4',
    subjectName: 'Direito do Trabalho & CLT',
    topicName: 'Teletrabalho (Art. 62, III CLT)',
    front:
      'Todo empregado em teletrabalho está excluído do controle de jornada após a Lei 14.442/2022?',
    back: 'NÃO! A Lei 14.442/22 restringiu a exceção do Art. 62, III apenas aos empregados em teletrabalho que prestam serviço por PRODUÇÃO ou TAREFA. Quem trabalha por jornada/tempo tem controle de ponto.',
    nextReviewDate: todayStr,
    intervalDays: 1,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['Tribunais', 'TRT', 'FCC', 'OAB'],
  },
  {
    id: 'fc-5',
    subjectName: 'Direito Tributário',
    topicName: 'Crédito Tributário (CTN)',
    front:
      'Quais são as 6 hipóteses de suspensão da exigibilidade do crédito tributário (Art. 151 CTN)?',
    back: 'Mnemônico MODIFICA: Moratória, Depósito do montante integral, Impugnações/recursos administrativos, Liminar em Mandado de Segurança, Liminar/tutela em outras ações, Parcelamento.',
    nextReviewDate: todayStr,
    intervalDays: 1,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['Fiscal', 'SEFAZ', 'Receita Federal', 'OAB', 'FGV'],
  },
  {
    id: 'fc-6',
    subjectName: 'Direito Penal & Processual Penal',
    topicName: 'Súmula 711 STF e Crime Permanente',
    front:
      'Lei penal mais grave pode incidir sobre crime permanente iniciado antes de sua vigência?',
    back: 'SIM! Súmula 711/STF: A lei penal mais grave aplica-se ao crime continuado ou ao crime permanente se sua vigência for anterior à cessação da continuidade ou permanência.',
    nextReviewDate: todayStr,
    intervalDays: 1,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['Policial', 'PF', 'PRF', 'TJ-SP', 'Cebraspe'],
  },
  {
    id: 'fc-7',
    subjectName: 'Direito Administrativo',
    topicName: 'Convalidação vs Anulação',
    front:
      'Qual é o prazo decadencial para a Administração anular atos favoráveis ao administrado de boa-fé (Art. 54, Lei 9.784/99)?',
    back: '5 (cinco) anos, contados da data em que foram praticados, salvo comprovada má-fé. Atenção: vícios sanáveis de competência (não exclusiva) e forma (não essencial) admitem convalidação (Art. 55).',
    nextReviewDate: todayStr,
    intervalDays: 1,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['Tribunais', 'Fiscal', 'Controle', 'Administrativa', 'FGV', 'FCC'],
  },
  {
    id: 'fc-8',
    subjectName: 'Conhecimentos Bancários',
    topicName: 'SFN: CMN vs BACEN',
    front:
      'Quem fixa a meta anual de inflação e quem executa o redesconto bancário no Brasil?',
    back: 'CMN (órgão normativo máximo) fixa as diretrizes e metas; o BACEN (órgão executivo/supervisor) executa o redesconto, fiscaliza instituições e emite papel-moeda.',
    nextReviewDate: todayStr,
    intervalDays: 1,
    repetitions: 0,
    easeFactor: 2.5,
    tags: ['Bancária', 'Caixa', 'Banco do Brasil', 'Cesgranrio'],
  },
  ...PRF_BACEN_FLASHCARDS,
];

export const MOCK_DISCURSIVE_PROMPTS: DiscursivePrompt[] = [
  {
    id: 'disc-pf-2026',
    title: 'Interceptação Telefônica, Cooperação Policial e Lavagem de Capitais',
    banca: 'Cebraspe',
    institution: 'Polícia Federal',
    role: 'Agente de Polícia Federal',
    year: 2026,
    area: 'Policial',
    motivatingText:
      'A investigação de organizações criminosas dedicadas à lavagem de capitais transnacional tem exigido das polícias judiciárias a utilização articulada de meios extraordinários de obtenção de prova. A Lei nº 9.296/1996, com as inovações introduzidas pela Lei nº 13.964/2019 (Pacote Anticrime), estabeleceu balizas rígidas para a interceptação das comunicações e para a captação ambiental.',
    mandatoryTopics: [
      {
        id: 't1',
        description:
          'Requisitos constitucionais e infraconstitucionais para a decretação da interceptação telefônica e da captação ambiental (Lei 9.296/96 alterada).',
        maxPoints: 3.5,
      },
      {
        id: 't2',
        description:
          'Jurisprudência vinculante do STF (Tema 990) sobre o compartilhamento de relatórios do COAF com a autoridade policial.',
        maxPoints: 3.5,
      },
      {
        id: 't3',
        description:
          'Autonomia do crime de lavagem de capitais (Lei 9.613/98) e medidas assecuratórias patrimoniais.',
        maxPoints: 3.0,
      },
    ],
    minLines: 20,
    maxLines: 30,
    officialAnswerModel:
      '1. A interceptação telefônica exige ordem judicial fundamentada, indícios razoáveis de autoria, impossibilidade de obtenção por outros meios e infração punida com reclusão (art. 2º, Lei 9.296/96). A captação ambiental (art. 8º-A) exige pena máxima > 4 anos ou organização criminosa.\n2. Tema 990 STF: constitucional o compartilhamento de RIF do COAF sem prévia autorização judicial, resguardado o sigilo.\n3. Lavagem de capitais é crime autônomo, independendo de condenação pelo crime antecedente.',
    suggestedDraft:
      'A persecução penal contemporânea no âmbito dos crimes de lavagem de capitais exige a estrita observância das balizas constitucionais e legais que regem a obtenção de elementos probatórios.\n\nNesse diapasão, a interceptação telefônica, regulada pela Lei nº 9.296/1996, ostenta natureza subsidiária e depende de prévia e fundamentada autorização judicial. Para sua decretação, faz-se imperiosa a presença de indícios razoáveis de autoria e a demonstração de que a prova não pode ser obtida por outros meios idôneos.\n\nNo tocante à inteligência financeira, o Supremo Tribunal Federal, ao julgar o Tema 990, assentou a legitimidade do compartilhamento de Relatórios de Inteligência Financeira (RIF) emitidos pelo COAF diretamente com a autoridade policial, prescindindo de autorização judicial prévia.\n\nPor derradeiro, a lavagem de dinheiro (Lei nº 9.613/1998) configura tipo penal autônomo em relação à infração antecedente, autorizando a constrição assecuratória imediata de bens e valores.',
  },
  {
    id: 'disc-fgv-receita',
    title: 'Limitações ao Poder de Tributar e Não Cumulatividade do ICMS/IBS',
    banca: 'FGV',
    institution: 'Receita Federal / SEFAZ',
    role: 'Auditor Fiscal',
    year: 2026,
    area: 'Fiscal',
    motivatingText:
      'A Emenda Constitucional da Reforma Tributária reconfigurou as matrizes da tributação sobre o consumo no Brasil, promovendo a transição para o modelo do IBS e da CBS. Todavia, as premissas estruturais do Sistema Tributário Nacional continuam a nortear a atuação da administração tributária fazendária.',
    mandatoryTopics: [
      {
        id: 't1',
        description:
          'Diferenciação dogmática e prática entre Imunidade Tributária, Isenção e Não Incidência.',
        maxPoints: 3.5,
      },
      {
        id: 't2',
        description:
          'Aplicação do princípio da não cumulatividade plena e aproveitamento de créditos fiscais.',
        maxPoints: 3.5,
      },
      {
        id: 't3',
        description:
          'Limitações constitucionais ao poder de tributar em transações digitais.',
        maxPoints: 3.0,
      },
    ],
    minLines: 20,
    maxLines: 30,
    officialAnswerModel:
      '1. Imunidade decorre da CF/88 (incompetência tributária); isenção decorre de lei ordinária (exclusão do crédito tributário, art. 175 CTN); não incidência ocorre por ausência de subsunção.\n2. Não cumulatividade compensa o imposto devido em cada operação com o cobrado nas anteriores.\n3. Legalidade estrita, anterioridade e capacidade contributiva aplicam-se integralmente ao ambiente digital.',
  },
  {
    id: 'disc-oab-seguranca',
    title: 'Mandado de Segurança Coletivo contra Ato Fazendário',
    banca: 'OAB',
    institution: 'Conselho Federal da OAB',
    role: 'Advogado - 2ª Fase Constitucional',
    year: 2026,
    area: 'Jurídica',
    motivatingText:
      'Associação civil constituída há 3 anos no Estado de São Paulo toma conhecimento de portaria expedida pelo Secretário de Fazenda Estadual que exigiu taxa manifestamente ilegal para renovação de licenças operacionais, sob pena de interdição sumária em 15 dias.',
    mandatoryTopics: [
      {
        id: 't1',
        description:
          'Cabimento do Mandado de Segurança Coletivo e legitimação ativa da associação (art. 5º, LXX, CF e Lei 12.016/2009).',
        maxPoints: 3.5,
      },
      {
        id: 't2',
        description:
          'Competência originária do Tribunal de Justiça contra Secretário de Estado.',
        maxPoints: 3.0,
      },
      {
        id: 't3',
        description:
          'Requisitos para concessão de liminar inaudita altera parte (fumus boni iuris e periculum in mora).',
        maxPoints: 3.5,
      },
    ],
    minLines: 20,
    maxLines: 30,
    officialAnswerModel:
      '1. Art. 5º, LXX, "b", CF/88 e art. 21 da Lei 12.016/09: associação constituída há mais de 1 ano dispensa autorização nominal.\n2. Competência originária do TJ Estadual.\n3. Art. 7º, III, Lei 12.016/09: fumus boni iuris (ilegalidade da taxa por portaria) e periculum in mora (risco de interdição em 15 dias).',
  },
  ...PRF_BACEN_DISCURSIVE_PROMPTS,
];

export const INITIAL_VADE_MECUM: VadeMecumArticle[] = [
  {
    id: 'vm-cf-5-xi',
    diploma: 'CF/88',
    numberStr: 'Art. 5º, inciso XI',
    title: 'Inviolabilidade do Domicílio e Exceções Constitucionais',
    text: 'A casa é asilo inviolável do indivíduo, ninguém nela podendo penetrar sem consentimento do morador, salvo em caso de flagrante delito ou desastre, ou para prestar socorro, ou, durante o dia, por determinação judicial.',
    incidence: 'Alta',
    trapKeywords: ['salvo', 'durante o dia', 'determinação judicial', 'flagrante delito'],
    bancaTrapNote:
      'Mandado judicial SOMENTE DURANTE O DIA. Flagrante delito, desastre e prestação de socorro valem de dia e à noite.',
    tags: ['Direito Constitucional', 'Direitos Fundamentais', 'Policial', 'OAB'],
  },
  {
    id: 'vm-cf-37-caput',
    diploma: 'CF/88',
    numberStr: 'Art. 37, caput',
    title: 'Princípios Expressos da Administração Pública (LIMPE)',
    text: 'A administração pública direta e indireta de qualquer dos Poderes da União, dos Estados, do Distrito Federal e dos Municípios obedecerá aos princípios de legalidade, impessoalidade, moralidade, publicidade e eficiência.',
    incidence: 'Alta',
    trapKeywords: ['legalidade', 'impessoalidade', 'moralidade', 'publicidade', 'eficiência'],
    bancaTrapNote:
      'Eficiência foi incluída pela EC 19/98. Supremacia do interesse público e proporcionalidade são implícitos na CF/88.',
    tags: ['Direito Administrativo', 'Direito Constitucional'],
  },
  {
    id: 'vm-cf-37-par4',
    diploma: 'CF/88',
    numberStr: 'Art. 37, § 4º',
    title: 'Sanções Constitucionais por Improbidade Administrativa',
    text: 'Os atos de improbidade administrativa importarão a suspensão dos direitos políticos, a perda da função pública, a indisponibilidade dos bens e o ressarcimento ao erário, na forma e gradação previstas em lei, sem prejuízo da ação penal cabível.',
    incidence: 'Alta',
    trapKeywords: ['suspensão', 'perda da função pública', 'indisponibilidade dos bens'],
    bancaTrapNote:
      'É SUSPENSÃO dos direitos políticos, NUNCA cassação (vedada pelo art. 15 da CF/88).',
    tags: ['Direito Administrativo', 'Improbidade', 'CF/88'],
  },
  {
    id: 'vm-lia-1',
    diploma: 'Lei 14.230/21 (LIA)',
    numberStr: 'Art. 1º, §§ 1º e 2º',
    title: 'Exigência Universal de Dolo Específico (Reforma LIA)',
    text: 'Consideram-se atos de improbidade administrativa as condutas tipificadas nos arts. 9º, 10 e 11 desta Lei. § 1º Considera-se dolo a vontade livre e consciente de alcançar o resultado ilícito, não bastando a voluntariedade do agente. § 2º Na hipótese de mera negligência, imprudência ou imperícia, não haverá ato de improbidade administrativa.',
    incidence: 'Alta',
    trapKeywords: ['vontade livre e consciente', 'resultado ilícito', 'não haverá ato de improbidade'],
    bancaTrapNote:
      'Culpa grave NÃO configura improbidade após a Lei 14.230/21. Exige-se dolo específico.',
    tags: ['Direito Administrativo', 'Improbidade Administrativa'],
  },
  {
    id: 'vm-8112-136',
    diploma: 'Lei 8.112/90',
    numberStr: 'Art. 136 c/c Art. 132',
    title: 'Demissão e Indisponibilidade Patrimonial',
    text: 'A demissão ou a destituição de cargo em comissão, nos casos dos incisos IV, VIII, X e XI do art. 132, implica a indisponibilidade dos bens e o ressarcimento ao erário, sem prejuízo da ação penal cabível.',
    incidence: 'Alta',
    trapKeywords: ['indisponibilidade dos bens', 'ressarcimento ao erário'],
    bancaTrapNote:
      'Independe de prévia condenação criminal. Atenção também aos prazos: posse em 30 dias, exercício em 15 dias.',
    tags: ['Direito Administrativo', 'Lei 8.112/90'],
  },
  {
    id: 'vm-14133-74',
    diploma: 'Lei 14.133/21 (Licitações)',
    numberStr: 'Art. 74, inciso III',
    title: 'Inexigibilidade para Serviços Técnicos Notórios',
    text: 'É inexigível a licitação quando inviável a competição, em especial nos casos de: III - contratação dos seguintes serviços técnicos especializados de natureza predominantemente intelectual com profissionais ou empresas de notória especialização, vedada a inexigibilidade para serviços de publicidade e divulgação.',
    incidence: 'Alta',
    trapKeywords: ['inexigível', 'vedada a inexigibilidade para serviços de publicidade'],
    bancaTrapNote:
      'Publicidade e divulgação NUNCA podem ser contratadas por inexigibilidade!',
    tags: ['Direito Administrativo', 'Licitações', 'Lei 14.133/21'],
  },
  {
    id: 'vm-ctn-151',
    diploma: 'Código Tributário Nacional (CTN)',
    numberStr: 'Art. 151',
    title: 'Suspensão da Exigibilidade do Crédito Tributário (MODIFICA)',
    text: 'Suspendem a exigibilidade do crédito tributário: I - moratória; II - o depósito do seu montante integral; III - as reclamações e os recursos administrativos; IV - a concessão de medida liminar em mandado de segurança; V - liminar ou tutela antecipada em outras ações; VI - o parcelamento.',
    incidence: 'Alta',
    trapKeywords: ['depósito do seu montante integral', 'parcelamento', 'moratória'],
    bancaTrapNote:
      'Depósito PARCIAL não suspende exigibilidade! Compensação extingue o crédito (art. 156), não suspende.',
    tags: ['Direito Tributário', 'Fiscal', 'FGV'],
  },
  {
    id: 'vm-cp-312',
    diploma: 'Código Penal (CP)',
    numberStr: 'Art. 312',
    title: 'Crime de Peculato (Apropriação, Desvio e Culposo)',
    text: 'Apropriar-se o funcionário público de dinheiro, valor ou qualquer outro bem móvel, público ou particular, de que tem a posse em razão do cargo, ou desviá-lo, em proveito próprio ou alheio: Pena - reclusão, de dois a doze anos, e multa. § 3º No peculato culposo, a reparação do dano, se precede à sentença irrecorrível, extingue a punibilidade.',
    incidence: 'Alta',
    trapKeywords: ['público ou particular', 'extingue a punibilidade'],
    bancaTrapNote:
      'A reparação do dano SÓ extingue a punibilidade no peculato CULPOSO antes da sentença irrecorrível.',
    tags: ['Direito Penal', 'Policial', 'Cebraspe'],
  },
  ...PRF_BACEN_VADE_MECUM,
];

export const TRAP_CHALLENGES: TrapChallenge[] = [
  {
    id: 'trap-1',
    diploma: 'CF/88',
    numberStr: 'Art. 5º, XLII',
    topic: 'Direitos Fundamentais',
    banca: 'Cebraspe',
    adulteratedText:
      'A prática do racismo constitui crime inafiançável e PRESCRITÍVEL, sujeito à pena de reclusão, nos termos da lei.',
    trapWord: 'PRESCRITÍVEL',
    originalWord: 'imprescritível',
    explanation:
      'O racismo é INAFIANÇÁVEL e IMPRESCRITÍVEL (Art. 5º, XLII, CF/88). A banca removeu o prefixo "im".',
    frequency: '92% de incidência',
  },
  {
    id: 'trap-2',
    diploma: 'Lei 8.112/90',
    numberStr: 'Art. 13, § 1º',
    topic: 'Regime Jurídico dos Servidores',
    banca: 'FGV',
    adulteratedText:
      'A posse ocorrerá no prazo de QUINZE dias contados da publicação do ato de provimento no Diário Oficial.',
    trapWord: 'QUINZE',
    originalWord: 'trinta (30)',
    explanation:
      'A posse ocorre em até 30 dias da publicação. O exercício é que ocorre em 15 dias após a posse.',
    frequency: '88% de incidência',
  },
  {
    id: 'trap-3',
    diploma: 'Lei 14.230/21 (LIA)',
    numberStr: 'Art. 1º, § 1º',
    topic: 'Improbidade Administrativa',
    banca: 'FCC',
    adulteratedText:
      'Consideram-se atos de improbidade administrativa as condutas dolosas ou CULPOSAS tipificadas nos artigos 9º, 10 e 11 desta Lei.',
    trapWord: 'CULPOSAS',
    originalWord: 'exclusivamente dolosas',
    explanation:
      'A Nova LIA (Lei 14.230/21) extinguiu a modalidade culposa em todos os atos de improbidade.',
    frequency: '95% de incidência',
  },
  {
    id: 'trap-4',
    diploma: 'Lei 14.133/21',
    numberStr: 'Art. 28',
    topic: 'Nova Lei de Licitações',
    banca: 'Vunesp / FGV',
    adulteratedText:
      'São modalidades de licitação: pregão, concorrência, concurso, leilão, diálogo competitivo e TOMADA de preços.',
    trapWord: 'TOMADA',
    originalWord: 'extinta na nova lei',
    explanation:
      'A Lei 14.133/21 extinguiu Tomada de Preços e Convite, inserindo o Diálogo Competitivo.',
    frequency: '91% de incidência',
  },
  ...PRF_BACEN_TRAP_CHALLENGES,
];

export const INITIAL_DAILY_MISSIONS: DailyMission[] = [
  {
    id: 'mis-1',
    title: 'Resolver 10 questões no Simulador por banca',
    category: 'Simulador',
    current: 0,
    target: 10,
    completed: false,
    xpReward: 120,
    actionTab: 'simulator',
  },
  {
    id: 'mis-2',
    title: 'Revisar 5 flashcards no deck SM-2',
    category: 'Memória SRS',
    current: 0,
    target: 5,
    completed: false,
    xpReward: 90,
    actionTab: 'flashcards',
  },
  {
    id: 'mis-3',
    title: 'Concluir 1 bloco do Plano Diário Meirelles',
    category: 'Ciclo de Estudos',
    current: 0,
    target: 1,
    completed: false,
    xpReward: 80,
    actionTab: 'study',
  },
  {
    id: 'mis-4',
    title: 'Treinar 1 redação discursiva com correção IA',
    category: 'Discursivas',
    current: 0,
    target: 1,
    completed: false,
    xpReward: 250,
    actionTab: 'discursive',
  },
];
