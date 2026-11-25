import type { GuardianAnimalId, StudentProfile } from './types';

export type TargetCareer = StudentProfile['targetCareer'];

export interface CareerOption {
  id: TargetCareer;
  label: string;
  emoji: string;
  subtitle: string;
  defaultRole: string;
}

export const CAREER_OPTIONS: CareerOption[] = [
  {
    id: 'fiscal',
    label: 'Área Fiscal',
    emoji: '📊',
    subtitle: 'Receita Federal, SEFAZ, ISS',
    defaultRole: 'Auditor Fiscal',
  },
  {
    id: 'policial',
    label: 'Carreiras Policiais',
    emoji: '🚔',
    subtitle: 'PF, PRF, Delegado, PC',
    defaultRole: 'Agente / Delegado',
  },
  {
    id: 'tribunais',
    label: 'Tribunais',
    emoji: '🏛️',
    subtitle: 'TRT, TRF, TSE, TJ',
    defaultRole: 'Analista / Técnico Judiciário',
  },
  {
    id: 'juridica',
    label: 'Carreiras Jurídicas & OAB',
    emoji: '⚖️',
    subtitle: 'Magistratura, MP, OAB, Procuradorias',
    defaultRole: 'Juiz / Promotor / Advogado',
  },
  {
    id: 'controle',
    label: 'Controle & Gestão',
    emoji: '🔍',
    subtitle: 'TCU, TCE, CGU, BACEN',
    defaultRole: 'Auditor de Controle Externo',
  },
  {
    id: 'administrativa',
    label: 'Administrativa & Bancária',
    emoji: '🛡️',
    subtitle: 'INSS, CNU, Banco do Brasil, Caixa',
    defaultRole: 'Técnico / Analista Administrativo',
  },
];

export interface PopularTarget {
  title: string;
  career: TargetCareer;
  banca: string;
  icon: string;
  recommendedGuardian: GuardianAnimalId;
  tag: string;
  description: string;
  matchedExamId?: string;
  keywords: string[];
}

export const POPULAR_TARGETS: PopularTarget[] = [
  {
    title: 'SEFAZ-SP & Fiscos Estaduais - Auditor Fiscal',
    career: 'fiscal',
    banca: 'FGV',
    icon: '📊',
    recommendedGuardian: 'gaviao',
    tag: 'Edital Quente • R$ 31.850,00',
    description: 'Direito Tributário, ICMS/IBS, Contabilidade Avançada e TI.',
    keywords: ['sefaz', 'icms', 'auditor fiscal', 'sefa2'],
  },
  {
    title: 'OAB - Exame de Ordem Unificado (1ª Fase)',
    career: 'juridica',
    banca: 'FGV',
    icon: '⚖️',
    recommendedGuardian: 'coruja',
    tag: '3 Exames Anuais',
    description: 'Ética Profissional, Constitucional e Civil com foco FGV.',
    matchedExamId: 'exam-oab-43',
    keywords: ['oab', 'exame de ordem', 'advocacia'],
  },
  {
    title: 'Polícia Federal - Agente & Escrivão',
    career: 'policial',
    banca: 'Cebraspe',
    icon: '🚔',
    recommendedGuardian: 'lobo',
    tag: '2.000 Vagas Autorizadas',
    description: 'Penal, TI, RLM e Contabilidade com pontuação líquida C/E.',
    matchedExamId: 'exam-pf-2026',
    keywords: ['policia federal', 'agente', 'escrivao', 'pf'],
  },
  {
    title: 'Receita Federal - Auditor & Analista',
    career: 'fiscal',
    banca: 'FGV',
    icon: '🦅',
    recommendedGuardian: 'gaviao',
    tag: 'Concurso Previsto',
    description: 'Contabilidade Avançada, Auditoria e Legislação Aduaneira.',
    keywords: ['receita federal', 'auditor-fiscal', 'rfb'],
  },
  {
    title: 'INSS - Técnico do Seguro Social',
    career: 'administrativa',
    banca: 'Cebraspe',
    icon: '🛡️',
    recommendedGuardian: 'leao',
    tag: 'Déficit Crítico Nacional',
    description: 'Seguridade Social (60% da prova) e Lei 8.112/90.',
    matchedExamId: 'exam-inss-2026',
    keywords: ['inss', 'seguro social', 'previdenciario'],
  },
  {
    title: 'TJ-SP - Escrevente Técnico Judiciário',
    career: 'tribunais',
    banca: 'Vunesp',
    icon: '🏛️',
    recommendedGuardian: 'raposa',
    tag: 'Editais Contínuos SP',
    description: 'Lei Seca literal, CPC, Processo Penal e Português Vunesp.',
    keywords: ['tj-sp', 'tjsp', 'escrevente', 'vunesp'],
  },
  {
    title: 'TRF & TRT (Tribunais Federais e do Trabalho)',
    career: 'tribunais',
    banca: 'FCC',
    icon: '⚖️',
    recommendedGuardian: 'coruja',
    tag: 'Ondas Regionais FCC',
    description: 'Trabalho, Processo do Trabalho e Constitucional clássico.',
    keywords: ['trf', 'trt', 'tribunal', 'fcc'],
  },
  {
    title: 'PRF - Policial Rodoviário Federal',
    career: 'policial',
    banca: 'Cebraspe',
    icon: '⚡',
    recommendedGuardian: 'lobo',
    tag: '1.500 Vagas Previstas',
    description: 'CTB, Física Aplicada e Direitos Humanos sob pressão.',
    keywords: ['prf', 'rodoviaria'],
  },
  {
    title: 'Banco do Brasil & Caixa Econômica',
    career: 'administrativa',
    banca: 'Cesgranrio',
    icon: '💳',
    recommendedGuardian: 'raposa',
    tag: '7.200 Vagas TI & Comercial',
    description: 'Conhecimentos Bancários, Vendas e Tecnologia.',
    keywords: ['caixa', 'banco do brasil', 'bb', 'cesgranrio'],
  },
];

export const BANCAS_LIST = ['FGV', 'Cebraspe', 'FCC', 'Vunesp', 'Cesgranrio'] as const;

export const FOCUS_AREA_OPTIONS = [
  'Direito Administrativo',
  'Direito Constitucional',
  'Direito Tributário',
  'Direito Penal & Processual',
  'Direito Previdenciário',
  'Língua Portuguesa',
  'Contabilidade Geral',
  'Raciocínio Lógico',
] as const;

export const HOURS_OPTIONS = [1, 2, 3, 4, 5, 6, 8, 10] as const;

export function normalizeText(value: string): string {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeWarName(value: string): string {
  return (value || '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trimStart()
    .slice(0, 40);
}

export function matchPopularTarget(title?: string | null): PopularTarget | null {
  if (!title) return null;
  const exact = POPULAR_TARGETS.find((t) => t.title === title);
  if (exact) return exact;
  const normalized = normalizeText(title);
  return (
    POPULAR_TARGETS.find((t) =>
      t.keywords.some((k) => normalized.includes(k))
    ) || null
  );
}
