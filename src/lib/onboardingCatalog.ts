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
    subtitle: 'TJ-SP, TRT, TRF, TSE, STJ',
    defaultRole: 'Analista / Técnico Judiciário',
  },
  {
    id: 'juridica',
    label: 'Carreiras Jurídicas & OAB',
    emoji: '⚖️',
    subtitle: 'Magistratura, MP, Defensoria, OAB',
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
    subtitle: 'INSS, CNU, Caixa, Banco do Brasil',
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
  // TRIBUNAIS (6)
  {
    title: 'TJ-SP - Escrevente Técnico Judiciário',
    career: 'tribunais',
    banca: 'Vunesp',
    icon: '🏛️',
    recommendedGuardian: 'raposa',
    tag: 'Editais Contínuos SP • Capital & Interior',
    description: 'Lei Seca literal, CPC, Processo Penal e Normas da Corregedoria.',
    matchedExamId: 'exam-tjsp-2026',
    keywords: ['tj-sp', 'tjsp', 'escrevente', 'vunesp'],
  },
  {
    title: 'TRT - Analista e Técnico Judiciário (Regional do Trabalho)',
    career: 'tribunais',
    banca: 'FCC',
    icon: '⚖️',
    recommendedGuardian: 'coruja',
    tag: 'Ondas Regionais FCC • TRT-2 / TRT-15',
    description: 'Direito do Trabalho, Processo do Trabalho e Súmulas TST.',
    matchedExamId: 'exam-trt-2026',
    keywords: ['trt', 'trabalho', 'fcc'],
  },
  {
    title: 'TRF - Tribunais Regionais Federais (1ª a 6ª Região)',
    career: 'tribunais',
    banca: 'FCC',
    icon: '🏛️',
    recommendedGuardian: 'coruja',
    tag: 'Justiça Federal • Nível Superior',
    description: 'Constitucional, Administrativo, CPC e Processo Penal Federal.',
    matchedExamId: 'exam-trt-2026',
    keywords: ['trf', 'tribunal regional federal'],
  },
  {
    title: 'TSE Unificado & TREs - Técnico e Analista Eleitoral',
    career: 'tribunais',
    banca: 'Cebraspe',
    icon: '🗳️',
    recommendedGuardian: 'gaviao',
    tag: 'Justiça Eleitoral • Nacional',
    description: 'Código Eleitoral, Lei das Eleições e Administração Pública.',
    matchedExamId: 'exam-trt-2026',
    keywords: ['tse', 'tre', 'eleitoral'],
  },
  {
    title: 'STJ & TST - Tribunais Superiores (Brasília)',
    career: 'tribunais',
    banca: 'Cebraspe',
    icon: '🏛️',
    recommendedGuardian: 'coruja',
    tag: 'Remuneração Elite Judiciária',
    description: 'Regimento Interno, Jurisprudência dos Tribunais Superiores.',
    matchedExamId: 'exam-trt-2026',
    keywords: ['stj', 'tst', 'superior', 'stf'],
  },
  {
    title: 'TJ-RJ / TJ-MG / TJ-PR - Tribunais Estaduais',
    career: 'tribunais',
    banca: 'FGV',
    icon: '📜',
    recommendedGuardian: 'fenix',
    tag: 'Forte tendência FGV nos TJs',
    description: 'Casos práticos de Processo Civil, Penal e Organização Judiciária.',
    matchedExamId: 'exam-tjsp-2026',
    keywords: ['tj-rj', 'tjrj', 'tj-mg', 'tjmg', 'tj-pr', 'tjpr'],
  },

  // ÁREA FISCAL (4)
  {
    title: 'SEFAZ-SP & Fiscos Estaduais - Auditor Fiscal',
    career: 'fiscal',
    banca: 'FGV',
    icon: '📊',
    recommendedGuardian: 'gaviao',
    tag: 'Edital Quente • R$ 31.850,00',
    description: 'Direito Tributário, ICMS/IBS, Contabilidade Avançada e TI.',
    matchedExamId: 'exam-sefaz-sp-2026',
    keywords: ['sefaz', 'icms', 'auditor fiscal'],
  },
  {
    title: 'Receita Federal - Auditor-Fiscal e Analista-Tributário',
    career: 'fiscal',
    banca: 'FGV',
    icon: '🦅',
    recommendedGuardian: 'gaviao',
    tag: 'Concurso Nacional Estratégico',
    description: 'Contabilidade Avançada, Auditoria e Legislação Aduaneira.',
    matchedExamId: 'exam-sefaz-sp-2026',
    keywords: ['receita federal', 'auditor-fiscal', 'rfb'],
  },
  {
    title: 'ISS Capitais (SP / RJ / BH / Curitiba) - Auditor Fiscal',
    career: 'fiscal',
    banca: 'FGV',
    icon: '🏙️',
    recommendedGuardian: 'onca',
    tag: 'Fiscos Municipais > R$ 28 mil',
    description: 'CTN, ISSQN, Reforma Tributária e Auditoria Fiscal.',
    matchedExamId: 'exam-sefaz-sp-2026',
    keywords: ['iss', 'municipal', 'fazenda municipal'],
  },
  {
    title: 'SEFAZ-RJ / SEFAZ-PR / SEFAZ-GO - Auditor de Rendas',
    career: 'fiscal',
    banca: 'FCC',
    icon: '💼',
    recommendedGuardian: 'gaviao',
    tag: 'Editais Autorizados & Previstos',
    description: 'Legislação Tributária Estadual, DFC, CPCs e TI Fiscal.',
    matchedExamId: 'exam-sefaz-sp-2026',
    keywords: ['sefaz-rj', 'sefaz-pr', 'sefaz-go'],
  },

  // CARREIRAS POLICIAIS (4)
  {
    title: 'Polícia Federal - Agente & Escrivão',
    career: 'policial',
    banca: 'Cebraspe',
    icon: '🚔',
    recommendedGuardian: 'lobo',
    tag: 'Método 1 Errada Anula 1 Certa',
    description: 'Penal, CPP, TI, RLM e Contabilidade sob pressão Cebraspe.',
    matchedExamId: 'exam-pf-2026',
    keywords: ['policia federal', 'agente', 'escrivao', 'pf'],
  },
  {
    title: 'PRF 2027 — Policial Rodoviário Federal (Projetado)',
    career: 'policial',
    banca: 'Cebraspe',
    icon: '⚡',
    recommendedGuardian: 'lobo',
    tag: 'Base 2021 • CTB + TAF',
    description: '120 itens C/E (Blocos I, II e III), Física Aplicada e TAF completo.',
    matchedExamId: 'exam-prf-2027',
    keywords: ['prf', 'rodoviaria', 'prf 2027'],
  },
  {
    title: 'Polícia Civil (PC-SP / PC-RJ / PC-MG) - Investigador & Escrivão',
    career: 'policial',
    banca: 'Vunesp',
    icon: '🕵️',
    recommendedGuardian: 'onca',
    tag: 'Editais Estaduais Recorrentes',
    description: 'Direito Penal, Processual Penal, Criminologia e Medicina Legal.',
    matchedExamId: 'exam-pf-2026',
    keywords: ['policia civil', 'pc-sp', 'investigador', 'delegado'],
  },
  {
    title: 'Polícia Penal (Federal SENAPPEN & Estaduais)',
    career: 'policial',
    banca: 'Cebraspe',
    icon: '🛡️',
    recommendedGuardian: 'leao',
    tag: 'Execução Penal (LEP) & Direitos Humanos',
    description: 'Lei 7.210/84, Penal e Direito Constitucional Policial.',
    matchedExamId: 'exam-pf-2026',
    keywords: ['policia penal', 'senappen', 'depen', 'lep'],
  },

  // CARREIRAS JURÍDICAS & OAB (4)
  {
    title: 'OAB - Exame de Ordem Unificado (1ª Fase)',
    career: 'juridica',
    banca: 'FGV',
    icon: '⚖️',
    recommendedGuardian: 'coruja',
    tag: '3 Exames Anuais • 80 Questões',
    description: 'Ética Profissional, Constitucional, Civil, Penal e Trabalho.',
    matchedExamId: 'exam-oab-43',
    keywords: ['oab', 'exame de ordem', 'advocacia'],
  },
  {
    title: 'Magistratura Estadual & Federal (ENAM / TRFs / TJs)',
    career: 'juridica',
    banca: 'FGV',
    icon: '⚖️',
    recommendedGuardian: 'coruja',
    tag: 'Exame Nacional da Magistratura',
    description: 'Civil, Processo Civil, Penal, Constitucional e Humanística.',
    matchedExamId: 'exam-oab-43',
    keywords: ['magistratura', 'juiz', 'enam'],
  },
  {
    title: 'Ministério Público & Defensoria Pública (MP / DPE / DPU)',
    career: 'juridica',
    banca: 'Cebraspe',
    icon: '📜',
    recommendedGuardian: 'fenix',
    tag: 'Carreiras Essenciais à Justiça',
    description: 'Tutela Coletiva, Penal, Processo Penal e Direitos Humanos.',
    matchedExamId: 'exam-oab-43',
    keywords: ['ministerio publico', 'promotor', 'defensoria', 'dpu'],
  },
  {
    title: 'Advocacia Pública (AGU / PGEs / PGMs)',
    career: 'juridica',
    banca: 'Cebraspe',
    icon: '🏛️',
    recommendedGuardian: 'coruja',
    tag: 'Procuradorias • Direito Público Puro',
    description: 'Constitucional, Administrativo, Tributário, Financeiro e CPC.',
    matchedExamId: 'exam-oab-43',
    keywords: ['agu', 'pge', 'pgm', 'procurador'],
  },

  // CONTROLE & GESTÃO (3)
  {
    title: 'TCU & CGU - Auditor Federal de Controle Externo',
    career: 'controle',
    banca: 'FGV',
    icon: '🔍',
    recommendedGuardian: 'gaviao',
    tag: 'AFO, Controle Externo & Auditoria',
    description: 'Administração Financeira e Orçamentária, Licitações e Análise de Dados.',
    matchedExamId: 'exam-sefaz-sp-2026',
    keywords: ['tcu', 'cgu', 'controle externo'],
  },
  {
    title: 'TCEs Estaduais (TCE-SP / TCE-RJ / TCE-MG) - Auditor',
    career: 'controle',
    banca: 'FCC',
    icon: '📈',
    recommendedGuardian: 'gaviao',
    tag: 'Tribunais de Contas Estaduais',
    description: 'Contabilidade Pública (MCASP), LRF e Direito Administrativo.',
    matchedExamId: 'exam-sefaz-sp-2026',
    keywords: ['tce', 'tribunal de contas'],
  },
  {
    title: 'BACEN 2027 — Auditor (Perfil 1: Supervisão do SFN)',
    career: 'controle',
    banca: 'FGV',
    icon: '🏦',
    recommendedGuardian: 'coruja',
    tag: 'Edital Oficial • 11/04/2027',
    description: '37 vagas (BSB/SP) • COSIF, SFN/SPB, Pix, Direito e Finanças.',
    matchedExamId: 'exam-bacen-auditor-p1-2027',
    keywords: ['bacen', 'banco central', 'auditor', 'supervisao', 'sfn', 'perfil 1'],
  },
  {
    title: 'BACEN 2027 — Auditor (Perfil 2: Política Econômica)',
    career: 'controle',
    banca: 'FGV',
    icon: '📉',
    recommendedGuardian: 'gaviao',
    tag: 'Edital Oficial • 11/04/2027',
    description: '10 vagas (BSB) • Macro, Micro, Finanças, Estatística e Econometria.',
    matchedExamId: 'exam-bacen-auditor-p2-2027',
    keywords: ['bacen', 'banco central', 'auditor', 'politica economica', 'economia', 'perfil 2'],
  },
  {
    title: 'BACEN 2027 — Auditor (Perfil 3: Inteligência de Dados)',
    career: 'controle',
    banca: 'FGV',
    icon: '🧠',
    recommendedGuardian: 'gaviao',
    tag: 'Edital Oficial • 11/04/2027',
    description: '38 vagas (BSB/SP/RJ) • Dados, SQL, ETL, ML/IA, Estatística e LGPD.',
    matchedExamId: 'exam-bacen-auditor-p3-2027',
    keywords: ['bacen', 'banco central', 'auditor', 'dados', 'ia', 'ml', 'perfil 3'],
  },
  {
    title: 'BACEN 2027 — Auditor (Perfil 4: Segurança Cibernética)',
    career: 'controle',
    banca: 'FGV',
    icon: '🛡️',
    recommendedGuardian: 'lobo',
    tag: 'Edital Oficial • 11/04/2027',
    description: '15 vagas (BSB) • Threat Intel, Cloud/K8s, AppSec, Zero Trust e Res. 4.893.',
    matchedExamId: 'exam-bacen-auditor-p4-2027',
    keywords: ['bacen', 'banco central', 'auditor', 'seguranca cibernetica', 'cyber', 'perfil 4'],
  },
  {
    title: 'BACEN 2027 — Técnico (Suporte Técnico-Administrativo)',
    career: 'administrativa',
    banca: 'FGV',
    icon: '📋',
    recommendedGuardian: 'coruja',
    tag: 'Edital Oficial • Nível Médio',
    description: '50 vagas • 80q (peso 1,2 Espec.) + Redação 60 pts • Prova 11/04/2027.',
    matchedExamId: 'exam-bacen-tecnico-2027',
    keywords: ['bacen', 'banco central', 'tecnico', 'nivel medio'],
  },
  {
    title: 'BACEN 2027 — Procurador (Projetado • AGU/Cebraspe)',
    career: 'juridica',
    banca: 'Cebraspe',
    icon: '⚖️',
    recommendedGuardian: 'leao',
    tag: 'Autorizado • 20 Vagas',
    description: 'Certame AGU/Cebraspe • LC 179/21, PAS-BC, Lei 6.024/74 e Fazenda Pública.',
    matchedExamId: 'exam-bacen-procurador-2027',
    keywords: ['bacen', 'banco central', 'procurador', 'agu', 'cebraspe'],
  },

  // ADMINISTRATIVA & BANCÁRIA (3)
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
    title: 'Caixa Econômica Federal - Técnico Bancário Novo',
    career: 'administrativa',
    banca: 'Cesgranrio',
    icon: '💳',
    recommendedGuardian: 'raposa',
    tag: 'Edital Bancário Nacional',
    description: 'Conhecimentos Bancários, Pix, SFN, Atendimento e TI.',
    matchedExamId: 'exam-caixa-2026',
    keywords: ['caixa', 'cef', 'tecnico bancario'],
  },
  {
    title: 'Banco do Brasil - Escriturário (Agente Comercial & TI)',
    career: 'administrativa',
    banca: 'Cesgranrio',
    icon: '💛',
    recommendedGuardian: 'raposa',
    tag: 'Nível Médio • Chamadas Rápidas',
    description: 'Mercado Bancário, Vendas e Negociação, Informática e Matemática Financeira.',
    matchedExamId: 'exam-caixa-2026',
    keywords: ['banco do brasil', 'bb', 'escriturario'],
  },
];

export const BANCAS_LIST = [
  'FGV',
  'Cebraspe',
  'FCC',
  'Vunesp',
  'Cesgranrio',
  'IBFC',
  'Instituto AOCP',
  'Quadrix',
] as const;

export const FOCUS_AREA_OPTIONS = [
  'Direito Administrativo',
  'Direito Constitucional',
  'Direito Tributário',
  'Direito Penal & Processual',
  'Direito Processual Civil',
  'Direito do Trabalho & CLT',
  'Direito Previdenciário',
  'Conhecimentos Bancários',
  'Língua Portuguesa',
  'Contabilidade Geral',
  'Raciocínio Lógico',
  'Informática & TI',
] as const;

export const HOURS_OPTIONS = [1, 2, 3, 4, 5, 6, 8, 10] as const;

export interface PainPointOption {
  id: 'pegadinhas' | 'esquecimento' | 'tempo' | 'estagnado';
  title: string;
  subtitle: string;
  antidoteLabel: string;
  antidoteDetail: string;
  paywallHeadline: (banca: string) => string;
  paywallSub: (examTitle: string, dailyHours: number) => string;
}

export const PAIN_POINT_OPTIONS: readonly PainPointOption[] = [
  {
    id: 'pegadinhas',
    title: 'Caio em pegadinhas da banca',
    subtitle:
      'Domino a teoria geral, mas perco pontos em exceções literais e trocas sutis de palavras.',
    antidoteLabel: 'Blindagem Anti-Pegadinha IA',
    antidoteDetail:
      'Diagnóstico Jurídico IA aponta o artigo exato e a armadilha semântica após cada erro.',
    paywallHeadline: (banca) =>
      `Pare de perder pontos em pegadinhas da ${banca}.`,
    paywallSub: (examTitle, dailyHours) =>
      `Seu plano de ${dailyHours}h/dia para ${examTitle} já está calibrado com Caça-Pegadinha e Diagnóstico Jurídico IA.`,
  },
  {
    id: 'esquecimento',
    title: 'Esqueço o que estudei semanas depois',
    subtitle:
      'Leio a matéria e faço exercícios, mas na hora do simulado os prazos e artigos somem.',
    antidoteLabel: 'Retenção Científica SM-2',
    antidoteDetail:
      'Cada erro vira flashcard SM-2 agendado automaticamente antes da curva de esquecimento.',
    paywallHeadline: () => 'Retenha lei seca e prazos até o dia da prova.',
    paywallSub: (examTitle, dailyHours) =>
      `Ative revisão espaçada SM-2 e Micro-Resumos 80/20 integrados ao seu ciclo de ${dailyHours}h/dia para ${examTitle}.`,
  },
  {
    id: 'tempo',
    title: 'Pouco tempo e edital gigante',
    subtitle:
      'Rotina apertada e insegurança sobre quais tópicos realmente decidem a nota de corte.',
    antidoteLabel: 'Filtro Cirúrgico 80/20',
    antidoteDetail:
      'Ciclo dinâmico prioriza os 20% do edital que concentram 80% das questões cobradas.',
    paywallHeadline: (banca) =>
      `Estude os 20% que decidem 80% da prova ${banca}.`,
    paywallSub: (examTitle, dailyHours) =>
      `Transforme suas ${dailyHours}h/dia em avanço real no edital verticalizado de ${examTitle} sem desperdiçar horas.`,
  },
  {
    id: 'estagnado',
    title: 'Nota estagnada abaixo do corte',
    subtitle:
      'Já estudo há meses, mas travo entre 65% e 75% sem romper a barreira da aprovação.',
    antidoteLabel: 'Radar de Pontos Cegos',
    antidoteDetail:
      'Psicometria identifica exatamente onde você sangra pontos para romper os 82%+ de acerto.',
    paywallHeadline: (banca) =>
      `Rompa a barreira dos 80%+ na banca ${banca}.`,
    paywallSub: (examTitle, dailyHours) =>
      `Desbloqueie psicometria de pontos cegos, correção discursiva IA e simulados táticos para ${examTitle} (${dailyHours}h/dia).`,
  },
] as const;

export function getPainPointMeta(
  id?: 'pegadinhas' | 'esquecimento' | 'tempo' | 'estagnado'
): PainPointOption {
  return (
    PAIN_POINT_OPTIONS.find((item) => item.id === id) || PAIN_POINT_OPTIONS[0]
  );
}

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
