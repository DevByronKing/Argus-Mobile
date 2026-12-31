export type ConcursoStatus = 'publicado' | 'confirmado' | 'previsto' | 'rumor';

export type ConcursoCategory =
  | 'juridica'
  | 'policial'
  | 'fiscal'
  | 'tribunais'
  | 'administrativa'
  | 'saude'
  | 'oab'
  | 'enem';

export type BrazilRegion =
  | 'Nacional'
  | 'Sudeste'
  | 'Sul'
  | 'Centro-Oeste'
  | 'Nordeste'
  | 'Norte';

export type ExamTopic = {
  id: string;
  name: string;
  frequencyInBanca: 'Alta' | 'Média' | 'Baixa';
  accuracyRate?: number;
  status: 'Ponto Cego' | 'Instável' | 'Dominado' | 'Não Estudado';
  articlesOrLaws?: string[];
};

export type ExamSubject = {
  id: string;
  name: string;
  weight: number;
  relevancePercentage: number;
  totalTopics: number;
  topics: ExamTopic[];
};

export type ExamNotice = {
  id: string;
  title: string;
  institution: string;
  banca: 'FGV' | 'Cebraspe' | 'FCC' | 'Vunesp' | 'Cesgranrio' | 'Outra' | string;
  role: string;
  salary: string;
  vacancies: number;
  examDate: string;
  daysRemaining: number;
  status?: ConcursoStatus;
  pdfFileName?: string;
  uploadedAt: string;
  subjects: ExamSubject[];
};

export type DailyScheduleBlock = {
  id: string;
  subjectId: string;
  subjectName: string;
  topicName: string;
  durationMinutes: number;
  method: string;
  status: 'pendente' | 'concluido' | 'atrasado';
  questionsTarget: number;
  completedQuestions: number;
};

export type DailyScheduleItem = {
  id: string;
  dayOfWeek: string;
  dateStr: string;
  blocks: DailyScheduleBlock[];
};

export type ErrorType =
  | 'pegadinha_banca'
  | 'lacuna_teorica'
  | 'leitura_apressada'
  | 'curva_esquecimento';

export type QuestionDifficulty = 'Fácil' | 'Média' | 'Difícil';
export type QuestionFormat = 'multipla_escolha' | 'certo_errado';

export type PsychometricDistractorType =
  | 'generalizacao_indevida'
  | 'conceito_correto_contexto_errado'
  | 'meia_verdade'
  | 'senso_comum'
  | 'armadilha_semantica'
  | 'distrator_temporal'
  | 'inversao_competencia'
  | 'lei_revogada';

export type QuestionOption = {
  id: string;
  text: string;
  isCorrect: boolean;
  distractorReason?: string;
  distractorType?: PsychometricDistractorType;
  distractorExplanation?: string;
};

export type Question = {
  id: string;
  subjectId: string;
  subjectName: string;
  topicId: string;
  topicName: string;
  banca: string;
  year: number;
  institution: string;
  role?: string;
  difficulty?: QuestionDifficulty;
  format?: QuestionFormat;
  statement: string;
  codeCitation?: string;
  options: QuestionOption[];
  explanation: string;
  lawArticles: string[];
  cognitiveAnalysis: {
    commonTrap: string;
    keyConcept: string;
    bancaTendency: string;
  };
  isOfficialAudited?: boolean;
  auditSource?: string;
  legalStatus?: 'atualizada' | 'alterada_pela_lei' | 'anulada_oficial';
};

export type QuestionAttempt = {
  id: string;
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
  answeredAt: string;
  timeSpentSeconds: number;
  diagnostic?: {
    errorType?: ErrorType;
    confidenceLevel: 'alta' | 'media' | 'chute';
    feedback: string;
    actionableAdvice: string;
    suggestedReviewTopic: string;
    flashcardFront: string;
    flashcardBack: string;
  };
};

export type Flashcard = {
  id: string;
  subjectName: string;
  topicName: string;
  front: string;
  back: string;
  errorOriginQuestionId?: string;
  nextReviewDate: string;
  intervalDays: number;
  repetitions: number;
  easeFactor: number;
  tags?: string[];
};

export type UserMetrics = {
  totalAnswered: number;
  totalCorrect: number;
  globalAccuracy: number;
  streakDays: number;
  lastActiveDate?: string | null;
  activeDates?: string[];
  totalStudyMinutes?: number;
  flashcardsReviewed?: number;
  articlesRead?: number;
  mockExamsCompleted?: number;
  estimatedCutoffScore: number;
  probabilityOfPassing: number;
  errorDistribution: {
    pegadinha_banca: number;
    lacuna_teorica: number;
    leitura_apressada: number;
    curva_esquecimento: number;
  };
  bancaAlignment: {
    banca: string;
    userProficiency: number;
    bancaRequirement: number;
  }[];
};

export type SubscriptionPlan =
  | 'aspirante'
  | 'pro'
  | 'elite'
  | 'black'
  | 'lancamento';

export type DiscursivePrompt = {
  id: string;
  title: string;
  banca: 'Cebraspe' | 'FGV' | 'FCC' | 'Vunesp' | 'OAB';
  institution: string;
  role: string;
  year: number;
  area: 'Policial' | 'Fiscal' | 'Tribunais' | 'Jurídica' | 'Administrativa';
  motivatingText: string;
  mandatoryTopics: {
    id: string;
    description: string;
    maxPoints: number;
  }[];
  minLines: number;
  maxLines: number;
  officialAnswerModel: string;
  suggestedDraft?: string;
};

export type DiscursiveCriterionGrade = {
  name: string;
  description: string;
  score: number;
  maxScore: number;
  status: 'excelente' | 'adequado' | 'insuficiente';
  feedback: string;
};

export type DiscursiveLineError = {
  lineNumber: number;
  originalText: string;
  suggestedCorrection: string;
  errorType: 'gramatical' | 'regência/crase' | 'clareza' | 'vocabulário_jurídico';
  explanation: string;
};

export type DiscursiveEvaluation = {
  finalScore: number;
  passed: boolean;
  cutOffScore: number;
  criteriaGrades: DiscursiveCriterionGrade[];
  grammaticalDiscounts: number;
  totalLinesUsed: number;
  lineErrors: DiscursiveLineError[];
  overallFeedback: string;
  strengths: string[];
  improvements: string[];
  improvedVersion: string;
  evaluatedAt: string;
};

export type DiscursiveSubmission = {
  id: string;
  promptId: string;
  text: string;
  submittedAt: string;
  timeSpentSeconds: number;
  evaluation: DiscursiveEvaluation;
};

export type MistakeEntry = {
  id: string;
  question: Question;
  attemptDate: string;
  userSelectedOptionId: string;
  errorType: ErrorType;
  confidenceLevel: 'alta' | 'media' | 'chute';
  feedback: string;
  actionableAdvice: string;
  userPersonalNote?: string;
  isOvercome: boolean;
  overcomeAt?: string;
  revancheAttemptsCount: number;
};

export type VadeMecumDiploma =
  | 'CF/88'
  | 'Lei 8.112/90'
  | 'Lei 14.230/21 (LIA)'
  | 'Lei 14.133/21 (Licitações)'
  | 'Lei 8.213/91 (Previdência)'
  | 'Código Penal'
  | 'Lei 8.906/94 (Estatuto OAB)'
  | 'Código Penal (CP)'
  | 'Código Tributário Nacional (CTN)'
  | 'Código de Processo Civil (CPC)'
  | string;

export type VadeMecumArticle = {
  id: string;
  diploma: VadeMecumDiploma;
  numberStr: string;
  title: string;
  text: string;
  incidence: 'Alta' | 'Média' | 'Normal';
  trapKeywords: string[];
  bancaTrapNote: string;
  relatedQuestionId?: string;
  tags: string[];
};

export type CopilotMessage = {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  quickAction?: {
    label: string;
    actionTab: string;
  };
  toolResult?: Record<string, any> | null;
};

export type DailyMission = {
  id: string;
  title: string;
  category: string;
  current: number;
  target: number;
  completed: boolean;
  xpReward: number;
  actionTab?: string;
};

export type GuardianAnimalId =
  | 'coruja'
  | 'lobo'
  | 'gaviao'
  | 'leao'
  | 'raposa'
  | 'onca'
  | 'fenix';

export interface GuardianAnimal {
  id: GuardianAnimalId;
  name: string;
  title: string;
  emoji: string;
  archetype: string;
  superpower: string;
  cognitiveStyle: string;
  motto: string;
  bonus: string;
  idealBancas: string[];
  bestForCareers: string[];
  accentColor: string;
  stats: {
    foco: number;
    velocidade: number;
    resiliencia: number;
    estrategia: number;
  };
  image: number;
}

export type StudyPainPointId =
  | 'pegadinhas'
  | 'tempo'
  | 'estagnado'
  | 'esquecimento';

export type StudentGender =
  | 'masculino'
  | 'feminino'
  | 'outro'
  | 'prefiro_nao_informar';

export interface StudentProfile {
  name: string;
  email?: string;
  warName?: string;
  age?: number;
  gender?: StudentGender;
  targetCareer:
    | 'policial'
    | 'fiscal'
    | 'tribunais'
    | 'administrativa'
    | 'juridica'
    | 'controle'
    | 'saude'
    | 'outra';
  targetExamTitle?: string;
  targetBanca?: string;
  weakSubject?: string;
  focusSubjects?: string[];
  dailyHoursGoal: number;
  experienceLevel: 'iniciante' | 'intermediario' | 'veterano';
  guardianAnimalId: GuardianAnimalId;
  mainPainPoint?: StudyPainPointId;
  commitmentSignedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConcursoRadarItem {
  id: string;
  title: string;
  institution: string;
  banca: string;
  role: string;
  salary: string;
  vacancies: string | number;
  educationLevel: 'Superior' | 'Médio' | 'Pós/Específico';
  status: ConcursoStatus;
  category: ConcursoCategory;
  registrationPeriod?: string;
  examDate?: string;
  officialNoticeUrl?: string;
  keyHighlights: string[];
  matchedEditalId?: string;
  location: string;
  scope: 'Nacional' | 'Estadual' | 'Municipal';
  region?: BrazilRegion;
  stateCode?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  role: 'student' | 'admin';
  isAdmin?: boolean;
  plan?: SubscriptionPlan;
  profile?: {
    id?: string;
    email?: string;
    full_name?: string;
    war_name?: string;
    target_exam?: string;
    subscription_tier?: string;
    subscription_status?: string;
    avatar_animal?: string;
  } | null;
}

export interface SessionResponse {
  authenticated: boolean;
  isAdmin: boolean;
  user?: AuthUser;
  mode?: string;
  error?: string;
}

export type MockExamScoringRule =
  | 'cebraspe_uma_anula_uma'
  | 'multipla_escolha_ponderada';

export type MockExam = {
  id: string;
  title: string;
  banca: 'Cebraspe' | 'FGV' | 'FCC' | 'Vunesp' | 'Cesgranrio' | string;
  institution: string;
  role: string;
  durationMinutes: number;
  totalQuestions: number;
  scoringRule: MockExamScoringRule;
  estimatedCutoffScore: number;
  description: string;
  questions: Question[];
  isOfficialPastExam?: boolean;
  examYear?: number;
  careerCategory?:
    | 'policial'
    | 'fiscal'
    | 'tribunais'
    | 'juridica'
    | 'administrativa'
    | 'bancaria';
  historicalCutoffScore?: number;
  historicalCutoffDescription?: string;
  isFreeDemo?: boolean;
  requiredPlan?: SubscriptionPlan;
};

export type MockExamAnswer = {
  questionId: string;
  selectedOptionId: string | null;
  isFlaggedForReview: boolean;
};

export type MockExamSubjectBreakdown = {
  subjectName: string;
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  grossScore: number;
  penaltyDeductions: number;
  netScore: number;
};

export type MockExamResult = {
  mockExamId: string;
  mockExamTitle: string;
  banca: string;
  scoringRule: MockExamScoringRule;
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  blankCount: number;
  grossScore: number;
  penaltyDeductions: number;
  netScore: number;
  percentage: number;
  simulatedRank: number;
  totalCandidates: number;
  isAboveCutoff: boolean;
  cutoffScore: number;
  timeSpentSeconds: number;
  completedAt: string;
  subjectBreakdown: MockExamSubjectBreakdown[];
};

export type SmartSubjectSummary = {
  id: string;
  subjectName: string;
  topicName: string;
  banca: string;
  title: string;
  incidence?: 'Alta (80/20)' | 'Média' | 'Ponto Crítico';
  coreConcept?: string;
  keyPoints: string[];
  bancaTrapAlert: string;
  mnemonic?: string;
  hotArticles?: string[];
  relatedQuestionIds?: string[];
  tags?: string[];
  isCustomAiGenerated?: boolean;
};

export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'diamond';
export type AchievementCategory =
  | 'todas'
  | 'bancas'
  | 'lei_seca'
  | 'disciplina'
  | 'elite';

export type Achievement = {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  icon: string;
  tier: AchievementTier;
  unlocked: boolean;
  unlockedAt?: string;
  progress: number;
  currentValue: number;
  targetValue: number;
  unit: string;
  xpReward: number;
};

export interface PsychometricDistractorDef {
  id: PsychometricDistractorType;
  name: string;
  shortName: string;
  icon: string;
  bancaSpecialty: string;
  severity: 'Crítica' | 'Alta' | 'Moderada';
  description: string;
  examinerLogic: string;
  antidoteStrategy: string;
  exampleSnippet: string;
}

export interface BancaPsychometricProfile {
  banca: 'Cebraspe' | 'FGV' | 'FCC' | 'Vunesp';
  title: string;
  tagline: string;
  totalQuestionsMapped: number;
  discriminationEfficiency: number;
  primaryDistractor: PsychometricDistractorType;
  secondaryDistractor: PsychometricDistractorType;
  distractorDistribution: {
    type: PsychometricDistractorType;
    name: string;
    percentage: number;
    color: string;
  }[];
  examinerPsychologicalProfile: string;
  antidoteGoldenRule: string;
  studentVulnerabilityRate: number;
}

export type StudyCycleMethod =
  | 'ciclo_meirelles'
  | 'pareto_80_20'
  | 'blocos_fixos'
  | 'sprint_reta_final';
