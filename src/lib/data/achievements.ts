import type {
  Achievement,
  DailyMission,
  DiscursiveSubmission,
  ExamNotice,
  MistakeEntry,
  UserMetrics,
} from '../types';

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach-1',
    title: 'Primeiro Voo na Arena',
    description: 'Resolva pelo menos 5 questões comentadas no Simulador ou Banco.',
    category: 'bancas',
    icon: '🎯',
    tier: 'bronze',
    unlocked: false,
    progress: 0,
    currentValue: 0,
    targetValue: 5,
    unit: 'questões',
    xpReward: 150,
  },
  {
    id: 'ach-2',
    title: 'Sniper do 80/20',
    description: 'Marque 3 tópicos estratégicos do seu Edital Verticalizado como Dominado.',
    category: 'bancas',
    icon: '🔭',
    tier: 'gold',
    unlocked: false,
    progress: 0,
    currentValue: 0,
    targetValue: 3,
    unit: 'tópicos dominados',
    xpReward: 600,
  },
  {
    id: 'ach-3',
    title: 'Veterano de Provas Oficiais',
    description: 'Conclua 1 Simulado Oficial Cronometrado completo com folha de respostas.',
    category: 'bancas',
    icon: '🛡️',
    tier: 'gold',
    unlocked: false,
    progress: 0,
    currentValue: 0,
    targetValue: 1,
    unit: 'simulado oficial',
    xpReward: 750,
  },
  {
    id: 'ach-4',
    title: 'Muralha da Lei Seca',
    description: 'Alcance 50 questões acumuladas com precisão global mínima de 70%.',
    category: 'lei_seca',
    icon: '⚖️',
    tier: 'silver',
    unlocked: false,
    progress: 0,
    currentValue: 0,
    targetValue: 50,
    unit: 'questões resolvidas',
    xpReward: 400,
  },
  {
    id: 'ach-5',
    title: 'Chama de Ferro (7 Dias)',
    description: 'Mantenha 7 dias consecutivos de estudo ativo sem quebrar a ofensiva.',
    category: 'disciplina',
    icon: '🔥',
    tier: 'silver',
    unlocked: false,
    progress: 0,
    currentValue: 0,
    targetValue: 7,
    unit: 'dias seguidos',
    xpReward: 350,
  },
  {
    id: 'ach-6',
    title: 'Guerreiro Implacável (30 Dias)',
    description: 'Conquiste um mês completo de constância inabalável de estudos.',
    category: 'disciplina',
    icon: '⚡',
    tier: 'diamond',
    unlocked: false,
    progress: 0,
    currentValue: 0,
    targetValue: 30,
    unit: 'dias seguidos',
    xpReward: 1500,
  },
  {
    id: 'ach-7',
    title: 'Caneta de Ouro no Tribunal',
    description: 'Conclua uma redação ou peça jurídica com nota igual ou superior a 85/100.',
    category: 'elite',
    icon: '✒️',
    tier: 'gold',
    unlocked: false,
    progress: 0,
    currentValue: 0,
    targetValue: 85,
    unit: 'pontos na régua',
    xpReward: 800,
  },
  {
    id: 'ach-8',
    title: 'Memória Fotográfica (SM-2)',
    description: 'Revise 15 flashcards no deck inteligente de repetição espaçada.',
    category: 'disciplina',
    icon: '🧠',
    tier: 'bronze',
    unlocked: false,
    progress: 0,
    currentValue: 0,
    targetValue: 15,
    unit: 'flashcards revisados',
    xpReward: 250,
  },
  {
    id: 'ach-9',
    title: 'Revanche Cirúrgica',
    description: 'Supere 3 pontos cegos no Caderno de Erros (Modo Revanche).',
    category: 'bancas',
    icon: '⚔️',
    tier: 'silver',
    unlocked: false,
    progress: 0,
    currentValue: 0,
    targetValue: 3,
    unit: 'erros superados',
    xpReward: 500,
  },
  {
    id: 'ach-10',
    title: 'Vade Mecum Vivo',
    description: 'Estude 10 artigos ou resumos estratégicos com alerta de pegadinha.',
    category: 'lei_seca',
    icon: '📜',
    tier: 'bronze',
    unlocked: false,
    progress: 0,
    currentValue: 0,
    targetValue: 10,
    unit: 'leituras táticas',
    xpReward: 300,
  },
  {
    id: 'ach-12',
    title: 'Portas da Nomeação',
    description: 'Alcance probabilidade estimada igual ou superior a 80% na nota de corte.',
    category: 'elite',
    icon: '👑',
    tier: 'diamond',
    unlocked: false,
    progress: 0,
    currentValue: 0,
    targetValue: 80,
    unit: '% probabilidade',
    xpReward: 2000,
  },
];

export interface AchievementEvalContext {
  metrics: UserMetrics;
  activeExam: ExamNotice;
  mistakes: MistakeEntry[];
  discursiveHistory: DiscursiveSubmission[];
  dailyMissions?: DailyMission[];
}

export function evaluateAchievements(ctx: AchievementEvalContext): Achievement[] {
  const dominatedCount = ctx.activeExam.subjects
    .flatMap((s) => s.topics)
    .filter((t) => t.status === 'Dominado').length;

  const overcomeCount = ctx.mistakes.filter((m) => m.isOvercome).length;
  const bestDiscursive = ctx.discursiveHistory.reduce(
    (max, sub) => Math.max(max, sub.evaluation?.finalScore || 0),
    0
  );
  const flashcardsReviewed = ctx.metrics.flashcardsReviewed || 0;
  const articlesRead = ctx.metrics.articlesRead || 0;
  const mockExamsCompleted = ctx.metrics.mockExamsCompleted || 0;

  return INITIAL_ACHIEVEMENTS.map((ach) => {
    let current = 0;
    let extraCondition = true;

    switch (ach.id) {
      case 'ach-1':
        current = ctx.metrics.totalAnswered;
        break;
      case 'ach-2':
        current = dominatedCount;
        break;
      case 'ach-3':
        current = mockExamsCompleted;
        break;
      case 'ach-4':
        current = ctx.metrics.totalAnswered;
        extraCondition = ctx.metrics.globalAccuracy >= 70;
        break;
      case 'ach-5':
      case 'ach-6':
        current = ctx.metrics.streakDays;
        break;
      case 'ach-7':
        current = bestDiscursive;
        break;
      case 'ach-8':
        current = flashcardsReviewed;
        break;
      case 'ach-9':
        current = overcomeCount;
        break;
      case 'ach-10':
        current = articlesRead;
        break;
      case 'ach-12':
        current = ctx.metrics.probabilityOfPassing;
        break;
      default:
        current = 0;
    }

    const clamped = Math.min(ach.targetValue, Math.max(0, current));
    const progress = Math.min(
      100,
      Math.round((clamped / Math.max(1, ach.targetValue)) * 100)
    );
    const unlocked = current >= ach.targetValue && extraCondition;

    return {
      ...ach,
      currentValue: Number(current.toFixed(1)),
      progress,
      unlocked,
    };
  });
}

const LEVEL_TITLES = [
  'Aspirante Tático',
  'Analista de Edital',
  'Caçador de Distratores',
  'Especialista de Banca',
  'Mestre da Lei Seca',
  'Estrategista Sênior',
  'Soberano da Posse',
];

export function calculateLevelProgress(
  achievements: Achievement[],
  dailyMissions: DailyMission[] = [],
  totalAnswered: number = 0
): {
  totalXp: number;
  level: number;
  levelTitle: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  const achXp = achievements
    .filter((a) => a.unlocked)
    .reduce((sum, a) => sum + a.xpReward, 0);
  const missionXp = dailyMissions
    .filter((m) => m.completed)
    .reduce((sum, m) => sum + m.xpReward, 0);
  const practiceXp = totalAnswered * 8;

  const totalXp = achXp + missionXp + practiceXp;
  const xpPerLevel = 600;
  const level = Math.floor(totalXp / xpPerLevel) + 1;
  const currentLevelXp = totalXp % xpPerLevel;
  const progressPct = Math.min(
    100,
    Math.round((currentLevelXp / xpPerLevel) * 100)
  );
  const levelTitle =
    LEVEL_TITLES[Math.min(LEVEL_TITLES.length - 1, level - 1)];

  return {
    totalXp,
    level,
    levelTitle,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPct,
  };
}
