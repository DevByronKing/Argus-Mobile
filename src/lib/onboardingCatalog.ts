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
    id: 'policial',
    label: 'PRF 2027',
    emoji: '🚔',
    subtitle: 'Policial Rodoviário Federal (Cebraspe • Projetado)',
    defaultRole: 'Policial Rodoviário Federal',
  },
  {
    id: 'controle',
    label: 'BACEN 2027',
    emoji: '🏦',
    subtitle: 'Auditor (4 perfis), Técnico e Procurador',
    defaultRole: 'Auditor / Técnico / Procurador',
  },
  {
    id: 'saude',
    label: 'EBSERH',
    emoji: '🏥',
    subtitle: 'Administrativa, Assistencial e Médica (FGV)',
    defaultRole: 'Rede de Hospitais Universitários',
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
    title: 'PRF 2027 — Policial Rodoviário Federal (Projetado)',
    career: 'policial',
    banca: 'Cebraspe',
    icon: '⚡',
    recommendedGuardian: 'lobo',
    tag: 'Base 2021 • CTB + TAF',
    description: '120 itens C/E (Blocos I, II e III), Física Aplicada e TAF completo.',
    matchedExamId: 'exam-prf-2027',
    keywords: ['prf', 'rodoviaria', 'policial rodoviario'],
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
    keywords: ['bacen', 'banco central', 'politica economica', 'economia', 'perfil 2'],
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
    keywords: ['bacen', 'banco central', 'dados', 'ia', 'ml', 'perfil 3'],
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
    keywords: ['bacen', 'banco central', 'seguranca cibernetica', 'cyber', 'perfil 4'],
  },
  {
    title: 'BACEN 2027 — Técnico (Suporte Técnico-Administrativo)',
    career: 'controle',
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
    career: 'controle',
    banca: 'Cebraspe',
    icon: '⚖️',
    recommendedGuardian: 'leao',
    tag: 'Autorizado • 20 Vagas',
    description: 'Certame AGU/Cebraspe • LC 179/21, PAS-BC, Lei 6.024/74 e Fazenda Pública.',
    matchedExamId: 'exam-bacen-procurador-2027',
    keywords: ['bacen', 'banco central', 'procurador', 'agu'],
  },
  {
    title: 'EBSERH — Área Administrativa (Projetado • FGV)',
    career: 'saude',
    banca: 'FGV',
    icon: '📋',
    recommendedGuardian: 'coruja',
    tag: 'Rede HU • CLT • 60q FGV',
    description: 'Português, Legislação EBSERH, SUS, Lei 13.303/16 e Gestão Hospitalar.',
    matchedExamId: 'exam-ebserh-adm-2027',
    keywords: ['ebserh', 'administrativa', 'assistente administrativo', 'analista administrativo'],
  },
  {
    title: 'EBSERH — Área Assistencial (Projetado • FGV)',
    career: 'saude',
    banca: 'FGV',
    icon: '🩺',
    recommendedGuardian: 'raposa',
    tag: 'Rede HU • Enfermagem / Multi',
    description: 'SUS, Legislação EBSERH, NR-32, RDC 36/2013 e Assistência Segura.',
    matchedExamId: 'exam-ebserh-assist-2027',
    keywords: ['ebserh', 'assistencial', 'enfermeiro', 'enfermagem', 'tecnico de enfermagem'],
  },
  {
    title: 'EBSERH — Área Médica (Projetado • FGV)',
    career: 'saude',
    banca: 'FGV',
    icon: '⚕️',
    recommendedGuardian: 'leao',
    tag: 'Rede HU • 24h • CLT',
    description: 'SUS, Legislação EBSERH, Sepse/ACLS, SINAN e Ética Médica.',
    matchedExamId: 'exam-ebserh-med-2027',
    keywords: ['ebserh', 'medica', 'medico', 'hospital'],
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
  'Legislação de Trânsito',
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
  const tokens = new Set(normalized.split(/[^a-z0-9]+/).filter(Boolean));
  let bestTarget: PopularTarget | null = null;
  let bestScore = 0;

  for (const target of POPULAR_TARGETS) {
    let score = 0;
    for (const k of target.keywords) {
      const nk = normalizeText(k);
      const matched =
        nk.length <= 3 && !nk.includes(' ')
          ? tokens.has(nk)
          : normalized.includes(nk);
      if (matched) {
        score += nk.length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestTarget = target;
    }
  }

  return bestTarget;
}
