import type {
  DailyMission,
  DiscursivePrompt,
  ExamNotice,
  Flashcard,
  UserMetrics,
  VadeMecumArticle,
} from '../types';
import {
  EBSERH_2027_EXAMS,
  EBSERH_DISCURSIVE_PROMPTS,
  EBSERH_FLASHCARDS,
  EBSERH_TRAP_CHALLENGES,
  EBSERH_VADE_MECUM,
} from './ebserhData.ts';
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

/**
 * Foco estratégico do Argus Beta: 3 concursos principais (PRF, BACEN e EBSERH).
 * Todas as questões históricas de outras bancas/órgãos continuam preservadas em src/lib/questions/.
 */
export const INITIAL_EXAMS: ExamNotice[] = [
  ...PRF_BACEN_2027_EXAMS,
  ...EBSERH_2027_EXAMS,
];

/**
 * Métricas honestas de primeiro uso: 0% de probabilidade até o usuário responder
 * questões ou realizar simulados reais; proficiência inicial zerada.
 */
export const INITIAL_METRICS: UserMetrics = {
  totalAnswered: 0,
  totalCorrect: 0,
  globalAccuracy: 0,
  streakDays: 0,
  lastActiveDate: null,
  activeDates: [],
  totalStudyMinutes: 0,
  flashcardsReviewed: 0,
  articlesRead: 0,
  mockExamsCompleted: 0,
  estimatedCutoffScore: 75,
  probabilityOfPassing: 0,
  errorDistribution: {
    pegadinha_banca: 0,
    lacuna_teorica: 0,
    leitura_apressada: 0,
    curva_esquecimento: 0,
  },
  bancaAlignment: [
    { banca: 'Cebraspe', userProficiency: 0, bancaRequirement: 75 },
    { banca: 'FGV', userProficiency: 0, bancaRequirement: 72 },
  ],
};

export const INITIAL_FLASHCARDS: Flashcard[] = [
  ...PRF_BACEN_FLASHCARDS,
  ...EBSERH_FLASHCARDS,
];

export const MOCK_DISCURSIVE_PROMPTS: DiscursivePrompt[] = [
  ...PRF_BACEN_DISCURSIVE_PROMPTS,
  ...EBSERH_DISCURSIVE_PROMPTS,
];

export const INITIAL_VADE_MECUM: VadeMecumArticle[] = [
  ...PRF_BACEN_VADE_MECUM,
  ...EBSERH_VADE_MECUM,
  {
    id: 'vm-cf-37-caput',
    diploma: 'CF/88',
    numberStr: 'Art. 37, caput',
    title: 'Princípios Expressos da Administração Pública (LIMPE)',
    text: 'A administração pública direta e indireta de qualquer dos Poderes da União, dos Estados, do Distrito Federal e dos Municípios obedecerá aos princípios de legalidade, impessoalidade, moralidade, publicidade e eficiência.',
    incidence: 'Alta',
    trapKeywords: ['razoabilidade', 'proporcionalidade', 'autotutela', 'economicidade'],
    bancaTrapNote:
      'Princípios como razoabilidade, proporcionalidade e autotutela são implícitos/infraconstitucionais, NÃO estão expressos no caput do art. 37.',
    tags: ['PRF', 'BACEN', 'EBSERH', 'Administrativo'],
  },
  {
    id: 'vm-cf-5-xi',
    diploma: 'CF/88',
    numberStr: 'Art. 5º, XI',
    title: 'Inviolabilidade do Domicílio e Exceções Constitucionais',
    text: 'A casa é asilo inviolável do indivíduo, ninguém nela podendo penetrar sem consentimento do morador, salvo em caso de flagrante delito ou desastre, ou para prestar socorro, ou, durante o dia, por determinação judicial.',
    incidence: 'Alta',
    trapKeywords: ['qualquer hora por ordem judicial', 'durante a noite com mandado'],
    bancaTrapNote:
      'Determinação judicial SOMENTE durante o dia; flagrante delito (com fundadas razões), desastre e socorro a qualquer hora.',
    tags: ['PRF', 'Constitucional', 'Cebraspe'],
  },
  {
    id: 'vm-lia-1',
    diploma: 'Lei 14.230/21 (LIA)',
    numberStr: 'Art. 1º, §§ 1º e 2º',
    title: 'Exigência Universal de Dolo Específico (Reforma LIA)',
    text: 'Consideram-se atos de improbidade administrativa as condutas dolosas tipificadas nos arts. 9º, 10 e 11 desta Lei. Considera-se dolo a vontade livre e consciente de alcançar o resultado ilícito tipificado, não bastando a voluntariedade do agente.',
    incidence: 'Alta',
    trapKeywords: ['culpa grave', 'modalidade culposa', 'mera ilegalidade'],
    bancaTrapNote:
      'A reforma da Lei 14.230/21 extinguiu a improbidade culposa em todos os artigos, inclusive prejuízo ao erário (Art. 10).',
    tags: ['BACEN', 'FGV', 'Legislação e Ética'],
  },
  {
    id: 'vm-8112-136',
    diploma: 'Lei 8.112/90',
    numberStr: 'Art. 132',
    title: 'Hipóteses de Demissão do Servidor Público Federal',
    text: 'A demissão será aplicada nos casos de crime contra a administração pública, abandono de cargo, inassiduidade habitual, improbidade administrativa, incontinência pública e conduta escandalosa, insubordinação grave em serviço e ofensa física em serviço.',
    incidence: 'Alta',
    trapKeywords: ['suspensão de 90 dias', 'advertência'],
    bancaTrapNote:
      'Abandono de cargo (>30 dias consecutivos) e inassiduidade habitual (60 dias interpolados em 12 meses) geram DEMISSÃO.',
    tags: ['BACEN', 'FGV', 'Legislação e Ética'],
  },
];

export const TRAP_CHALLENGES: TrapChallenge[] = [
  ...PRF_BACEN_TRAP_CHALLENGES,
  ...EBSERH_TRAP_CHALLENGES,
];

export const INITIAL_DAILY_MISSIONS: DailyMission[] = [
  {
    id: 'mis-1',
    title: 'Resolver 5 questões do seu edital no Simulador',
    category: 'Prática Ativa',
    current: 0,
    target: 5,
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
