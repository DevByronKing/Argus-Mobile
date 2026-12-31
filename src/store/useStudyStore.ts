import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  INITIAL_DAILY_MISSIONS,
  INITIAL_EXAMS,
  INITIAL_FLASHCARDS,
  INITIAL_METRICS,
} from '@/lib/data/initialData';
import { isFocusConcurso } from '@/lib/examScope';
import {
  INITIAL_FREE_QUOTA_USAGE,
  type FreeQuotaFeature,
  type FreeQuotaUsage,
} from '@/lib/freeQuota';
import {
  DEFAULT_NOTIFICATION_PREFS,
  type NotificationPrefs,
} from '@/lib/notificationCatalog';
import { calculateNextReview, type SM2Quality } from '@/lib/sm2';
import {
  calculatePassProbability,
  updateStreakOnActivity,
} from '@/lib/studyStreak';
import {
  computeTopicStatus,
  findMatchingTopicIds,
  normalizeMasteryKey,
  type TopicMasteryRecord,
} from '@/lib/topicMastery';
import type {
  CopilotMessage,
  DailyMission,
  DiscursiveSubmission,
  ErrorType,
  ExamNotice,
  Flashcard,
  MistakeEntry,
  MockExamResult,
  Question,
  SmartSubjectSummary,
  StudyCycleMethod,
  UserMetrics,
} from '@/lib/types';
import { generateUuidV4 } from '@/lib/uuid';
import { editalApi } from '@/services/api';
import { setHapticsEnabledFlag } from '@/services/haptics';

const LEGACY_SEED_MISTAKE_IDS = new Set([
  'mist-1',
  'mist-2',
  'mist-3',
  'mistake-1',
  'mistake-2',
  'mistake-3',
]);

interface StudyState {
  activeExam: ExamNotice;
  customExams: ExamNotice[];
  globalCatalogExams: ExamNotice[];
  catalogSource: 'live' | 'offline';
  catalogSyncedAt: string | null;
  setActiveExam: (exam: ExamNotice) => void;
  selectExamByTitleOrId: (titleOrId: string, banca?: string) => void;
  addCustomExam: (exam: ExamNotice) => void;
  syncGlobalCatalog: () => Promise<{ count: number; source: 'live' | 'offline' }>;

  topicStats: Record<string, TopicMasteryRecord>;
  recordTopicAttempt: (
    subjectName: string,
    topicName: string,
    isCorrect: boolean
  ) => void;

  studyCycleMethod: StudyCycleMethod;
  setStudyCycleMethod: (method: StudyCycleMethod) => void;

  mistakes: MistakeEntry[];
  addMistake: (entry: MistakeEntry) => void;
  markMistakeOvercome: (id: string) => void;
  updateMistakeNote: (id: string, note: string) => void;

  flashcards: Flashcard[];
  reviewFlashcard: (cardId: string, quality: SM2Quality) => void;
  addFlashcard: (
    card: Omit<Flashcard, 'id' | 'repetitions' | 'easeFactor' | 'intervalDays'>
  ) => void;
  addFlashcardsBatch: (
    cards: Omit<Flashcard, 'id' | 'repetitions' | 'easeFactor' | 'intervalDays'>[]
  ) => void;
  mergeRemoteStudyData: (payload: {
    flashcards?: Flashcard[];
    streakDays?: number;
  }) => void;

  metrics: UserMetrics;
  recordDailyActivity: () => void;
  recordQuestionResult: (
    isCorrect: boolean,
    banca?: string,
    errorType?: ErrorType
  ) => void;
  addStudyMinutes: (minutes: number) => void;
  recordArticleRead: () => void;

  mockExamHistory: MockExamResult[];
  recordMockExamResult: (result: MockExamResult) => void;

  customSummaries: SmartSubjectSummary[];
  addCustomSummary: (summary: SmartSubjectSummary) => void;

  completedBlockIds: string[];
  toggleScheduleBlock: (blockId: string, durationMinutes?: number) => void;

  discursiveHistory: DiscursiveSubmission[];
  addDiscursiveSubmission: (sub: DiscursiveSubmission) => void;

  copilotMessages: CopilotMessage[];
  activeAgentConversationId: string | null;
  addCopilotMessage: (msg: CopilotMessage) => void;
  setCopilotMessages: (msgs: CopilotMessage[]) => void;
  setActiveAgentConversationId: (id: string | null) => void;
  clearCopilotMessages: () => void;

  cachedQuestions: Question[];
  setCachedQuestions: (questions: Question[]) => void;

  dailyMissions: DailyMission[];
  advanceMission: (id: string, delta?: number) => void;

  dailyReminderEnabled: boolean;
  dailyReminderHour: number;
  setDailyReminder: (enabled: boolean, hour?: number) => void;
  notificationPrefs: NotificationPrefs;
  updateNotificationPrefs: (partial: Partial<NotificationPrefs>) => void;

  hapticsEnabled: boolean;
  setHapticsEnabled: (enabled: boolean) => void;

  biometricLockEnabled: boolean;
  setBiometricLock: (enabled: boolean) => void;

  lastCloudSyncAt: string | null;
  setLastCloudSyncAt: (iso: string) => void;

  freeQuotaUsage: FreeQuotaUsage;
  incrementFreeQuota: (feature: FreeQuotaFeature) => void;

  completedGuidedMilestones: string[];
  toggleGuidedMilestone: (id: string) => void;

  completedStageItems: string[];
  toggleStageItem: (id: string) => void;

  lastTafRecord: {
    sex: 'M' | 'F';
    barraFixa: number;
    shuttleRunSeconds: number;
    impulsaoHorizontalMeters: number;
    abdominalReps: number;
    corrida12MinMeters: number;
    updatedAt: string;
  } | null;
  saveTafRecord: (rec: {
    sex: 'M' | 'F';
    barraFixa: number;
    shuttleRunSeconds: number;
    impulsaoHorizontalMeters: number;
    abdominalReps: number;
    corrida12MinMeters: number;
  }) => void;

  resetAllLocalData: () => Promise<void>;
}

function applyMasteryToExam(
  exam: ExamNotice,
  topicStats: Record<string, TopicMasteryRecord>
): ExamNotice {
  return {
    ...exam,
    subjects: exam.subjects.map((sub) => ({
      ...sub,
      topics: sub.topics.map((top) => {
        const key = normalizeMasteryKey(sub.name, top.name);
        const rec = topicStats[key];
        if (!rec) return top;
        const computed = computeTopicStatus(rec);
        return {
          ...top,
          status: computed.status,
          accuracyRate: computed.accuracyRate,
        };
      }),
    })),
  };
}

function computeEditalMasteryPct(exam: ExamNotice): number {
  let total = 0;
  let score = 0;
  for (const sub of exam.subjects || []) {
    for (const top of sub.topics || []) {
      total += 1;
      if (top.status === 'Dominado') {
        score += 1;
      } else if (top.status === 'Instável') {
        score += 0.5;
      } else if (typeof top.accuracyRate === 'number' && top.accuracyRate > 0) {
        score += Math.min(1, top.accuracyRate / 100) * 0.6;
      }
    }
  }
  return total > 0 ? Math.round((score / total) * 100) : 0;
}

function computeAverageMockPct(history: MockExamResult[]): number {
  if (!history || history.length === 0) return 0;
  const sum = history.reduce((acc, item) => acc + (item.percentage || 0), 0);
  return Math.round(sum / history.length);
}

function withDailyActivity(metrics: UserMetrics): UserMetrics {
  const streak = updateStreakOnActivity({
    streakDays: metrics.streakDays || 0,
    lastActiveDate: metrics.lastActiveDate,
    activeDates: metrics.activeDates,
  });
  return {
    ...metrics,
    streakDays: streak.streakDays,
    lastActiveDate: streak.lastActiveDate,
    activeDates: streak.activeDates,
  };
}

function normalizeBancaAlignment(
  list: UserMetrics['bancaAlignment'],
  banca: string | undefined,
  isCorrect: boolean
): UserMetrics['bancaAlignment'] {
  if (!banca) return list;
  const lower = banca.toLowerCase();
  const exists = list.some((item) => item.banca.toLowerCase() === lower);
  const baseList = exists
    ? list
    : [
        ...list,
        {
          banca,
          userProficiency: 0,
          bancaRequirement: lower === 'fgv' ? 78 : 80,
        },
      ];
  return baseList.map((item) => {
    if (item.banca.toLowerCase() !== lower) return item;
    if (item.userProficiency === 0) {
      return { ...item, userProficiency: isCorrect ? 65 : 25 };
    }
    const delta = isCorrect ? 3 : -2;
    return {
      ...item,
      userProficiency: Math.min(100, Math.max(5, item.userProficiency + delta)),
    };
  });
}

export const useStudyStore = create<StudyState>()(
  persist(
    (set, get) => ({
      activeExam: INITIAL_EXAMS[0],
      customExams: [],
      globalCatalogExams: [],
      catalogSource: 'offline',
      catalogSyncedAt: null,

      setActiveExam: (exam) =>
        set((state) => ({
          activeExam: applyMasteryToExam(exam, state.topicStats || {}),
        })),

      selectExamByTitleOrId: (titleOrId, banca) =>
        set((state) => {
          const all = [
            ...state.customExams,
            ...state.globalCatalogExams,
            ...INITIAL_EXAMS,
          ];
          const lower = titleOrId.toLowerCase();
          const matched = all.find(
            (e) =>
              e.id.toLowerCase() === lower ||
              e.title.toLowerCase().includes(lower) ||
              lower.includes(e.institution.toLowerCase())
          );
          if (matched) {
            return {
              activeExam: applyMasteryToExam(matched, state.topicStats || {}),
            };
          }
          return {
            activeExam: {
              ...state.activeExam,
              id: `custom-${Date.now()}`,
              title: titleOrId,
              banca: banca || state.activeExam.banca,
            },
          };
        }),

      addCustomExam: (exam) =>
        set((state) => {
          const synced = applyMasteryToExam(exam, state.topicStats || {});
          return {
            customExams: [synced, ...state.customExams],
            activeExam: synced,
          };
        }),

      syncGlobalCatalog: async () => {
        const res = await editalApi.fetchGlobalEditais();
        const focusedEditais = res.editais.filter((e) => isFocusConcurso(e));
        if (focusedEditais.length === 0) {
          return { count: 0, source: 'offline' as const };
        }
        const now = new Date().toISOString();
        set((state) => {
          const stats = state.topicStats || {};
          const syncedEditais = focusedEditais.map((e) =>
            applyMasteryToExam(e, stats)
          );
          const matchingActive = syncedEditais.find(
            (e) => e.id === state.activeExam.id
          );
          return {
            globalCatalogExams: syncedEditais,
            catalogSource: res.source === 'supabase' ? 'live' : 'offline',
            catalogSyncedAt: now,
            activeExam: matchingActive ? matchingActive : state.activeExam,
          };
        });
        return {
          count: focusedEditais.length,
          source: res.source === 'supabase' ? ('live' as const) : ('offline' as const),
        };
      },

      topicStats: {},

      recordTopicAttempt: (subjectName, topicName, isCorrect) =>
        set((state) => {
          const nextStats: Record<string, TopicMasteryRecord> = {
            ...(state.topicStats || {}),
          };
          const directKey = normalizeMasteryKey(subjectName, topicName);
          const now = new Date().toISOString();

          const updateBucket = (key: string) => {
            const prev = nextStats[key] || {
              attempts: 0,
              correct: 0,
              recentResults: [],
              lastAnsweredAt: now,
            };
            nextStats[key] = {
              attempts: prev.attempts + 1,
              correct: prev.correct + (isCorrect ? 1 : 0),
              recentResults: [...prev.recentResults, isCorrect].slice(-8),
              lastAnsweredAt: now,
            };
          };

          updateBucket(directKey);

          // Espelha no(s) tópico(s) compatíveis do Edital ativo para o algoritmo recalcular o status automaticamente
          const matchedNodes = findMatchingTopicIds(
            state.activeExam,
            subjectName,
            topicName
          );
          for (const m of matchedNodes) {
            const subj = state.activeExam.subjects.find(
              (s) => s.id === m.subjectId
            );
            const top = subj?.topics.find((t) => t.id === m.topicId);
            if (subj && top) {
              const editalKey = normalizeMasteryKey(subj.name, top.name);
              if (editalKey !== directKey) {
                updateBucket(editalKey);
              }
            }
          }

          return {
            topicStats: nextStats,
            activeExam: applyMasteryToExam(state.activeExam, nextStats),
          };
        }),

      studyCycleMethod: 'ciclo_meirelles',
      setStudyCycleMethod: (method) => set({ studyCycleMethod: method }),

      mistakes: [],

      addMistake: (entry) =>
        set((state) => ({
          mistakes: [
            entry,
            ...state.mistakes.filter((m) => m.question.id !== entry.question.id),
          ],
        })),

      markMistakeOvercome: (id) =>
        set((state) => ({
          mistakes: state.mistakes.map((m) =>
            m.id === id
              ? {
                  ...m,
                  isOvercome: true,
                  overcomeAt: new Date().toISOString(),
                  revancheAttemptsCount: (m.revancheAttemptsCount || 0) + 1,
                }
              : m
          ),
        })),

      updateMistakeNote: (id, note) =>
        set((state) => ({
          mistakes: state.mistakes.map((m) =>
            m.id === id ? { ...m, userPersonalNote: note } : m
          ),
        })),

      flashcards: INITIAL_FLASHCARDS,

      reviewFlashcard: (cardId, quality) =>
        set((state) => {
          const nextFlashcards = state.flashcards.map((card) =>
            card.id === cardId ? calculateNextReview(card, quality) : card
          );
          const nextMissions = state.dailyMissions.map((m) => {
            if (m.id !== 'mis-2') return m;
            const current = Math.min(m.target, m.current + 1);
            return { ...m, current, completed: current >= m.target };
          });
          const withStreak = withDailyActivity(state.metrics);
          return {
            flashcards: nextFlashcards,
            dailyMissions: nextMissions,
            metrics: {
              ...withStreak,
              flashcardsReviewed: (withStreak.flashcardsReviewed || 0) + 1,
              probabilityOfPassing: calculatePassProbability({
                totalAnswered: withStreak.totalAnswered,
                globalAccuracy: withStreak.globalAccuracy,
                mockExamsCount: state.mockExamHistory.length,
                averageMockPercentage: computeAverageMockPct(
                  state.mockExamHistory
                ),
                editalMasteryPct: computeEditalMasteryPct(state.activeExam),
                streakDays: withStreak.streakDays,
              }),
            },
          };
        }),

      addFlashcard: (card) =>
        set((state) => ({
          flashcards: [
            {
              ...card,
              id: generateUuidV4(),
              repetitions: 0,
              easeFactor: 2.5,
              intervalDays: 1,
            },
            ...state.flashcards,
          ],
        })),

      addFlashcardsBatch: (cards) =>
        set((state) => {
          const created: Flashcard[] = cards.map((c) => ({
            ...c,
            id: generateUuidV4(),
            repetitions: 0,
            easeFactor: 2.5,
            intervalDays: 1,
          }));
          return {
            flashcards: [...created, ...state.flashcards],
          };
        }),

      mergeRemoteStudyData: ({ flashcards: remoteCards, streakDays }) =>
        set((state) => {
          const map = new Map<string, Flashcard>();
          (remoteCards || []).forEach((c) => map.set(c.id, c));
          state.flashcards.forEach((c) => map.set(c.id, c));
          return {
            flashcards: Array.from(map.values()),
            metrics: {
              ...state.metrics,
              streakDays:
                typeof streakDays === 'number' && streakDays > 0
                  ? Math.max(state.metrics.streakDays, streakDays)
                  : state.metrics.streakDays,
            },
          };
        }),

      metrics: INITIAL_METRICS,

      recordDailyActivity: () =>
        set((state) => {
          const nextMetrics = withDailyActivity(state.metrics);
          if (
            nextMetrics.streakDays === state.metrics.streakDays &&
            nextMetrics.lastActiveDate === state.metrics.lastActiveDate
          ) {
            return state;
          }
          return {
            metrics: {
              ...nextMetrics,
              probabilityOfPassing: calculatePassProbability({
                totalAnswered: nextMetrics.totalAnswered,
                globalAccuracy: nextMetrics.globalAccuracy,
                mockExamsCount: state.mockExamHistory.length,
                averageMockPercentage: computeAverageMockPct(
                  state.mockExamHistory
                ),
                editalMasteryPct: computeEditalMasteryPct(state.activeExam),
                streakDays: nextMetrics.streakDays,
              }),
            },
          };
        }),

      recordQuestionResult: (isCorrect, banca, errorType) =>
        set((state) => {
          const withStreak = withDailyActivity(state.metrics);
          const totalAnswered = withStreak.totalAnswered + 1;
          const totalCorrect = withStreak.totalCorrect + (isCorrect ? 1 : 0);
          const globalAccuracy = Math.round(
            (totalCorrect / totalAnswered) * 100
          );
          const errDist = { ...withStreak.errorDistribution };
          if (!isCorrect && errorType) {
            errDist[errorType] = (errDist[errorType] || 0) + 1;
          }
          const bancaAlignment = normalizeBancaAlignment(
            withStreak.bancaAlignment,
            banca,
            isCorrect
          );
          const nextMissions = state.dailyMissions.map((m) => {
            if (m.id !== 'mis-1') return m;
            const current = Math.min(m.target, m.current + 1);
            return { ...m, current, completed: current >= m.target };
          });
          return {
            metrics: {
              ...withStreak,
              totalAnswered,
              totalCorrect,
              globalAccuracy,
              probabilityOfPassing: calculatePassProbability({
                totalAnswered,
                globalAccuracy,
                mockExamsCount: state.mockExamHistory.length,
                averageMockPercentage: computeAverageMockPct(
                  state.mockExamHistory
                ),
                editalMasteryPct: computeEditalMasteryPct(state.activeExam),
                streakDays: withStreak.streakDays,
              }),
              errorDistribution: errDist,
              bancaAlignment,
            },
            dailyMissions: nextMissions,
          };
        }),

      addStudyMinutes: (minutes) =>
        set((state) => ({
          metrics: {
            ...state.metrics,
            totalStudyMinutes:
              (state.metrics.totalStudyMinutes || 0) + Math.max(0, minutes),
          },
        })),

      recordArticleRead: () =>
        set((state) => {
          const withStreak = withDailyActivity(state.metrics);
          return {
            metrics: {
              ...withStreak,
              articlesRead: (withStreak.articlesRead || 0) + 1,
            },
            dailyMissions: state.dailyMissions.map((m) => {
              if (m.id !== 'mis-3') return m;
              const current = Math.min(m.target, m.current + 1);
              return { ...m, current, completed: current >= m.target };
            }),
          };
        }),

      mockExamHistory: [],

      recordMockExamResult: (result) =>
        set((state) => {
          const withStreak = withDailyActivity(state.metrics);
          const addedAnswered = result.answeredCount;
          const addedCorrect = result.correctCount;
          const totalAnswered = withStreak.totalAnswered + addedAnswered;
          const totalCorrect = withStreak.totalCorrect + addedCorrect;
          const globalAccuracy =
            totalAnswered > 0
              ? Math.round((totalCorrect / totalAnswered) * 100)
              : withStreak.globalAccuracy;
          const spentMin = Math.max(
            1,
            Math.round(result.timeSpentSeconds / 60)
          );
          const nextHistory = [result, ...state.mockExamHistory].slice(0, 20);

          return {
            mockExamHistory: nextHistory,
            metrics: {
              ...withStreak,
              totalAnswered,
              totalCorrect,
              globalAccuracy,
              mockExamsCompleted: (withStreak.mockExamsCompleted || 0) + 1,
              totalStudyMinutes:
                (withStreak.totalStudyMinutes || 0) + spentMin,
              probabilityOfPassing: calculatePassProbability({
                totalAnswered,
                globalAccuracy,
                mockExamsCount: nextHistory.length,
                averageMockPercentage: computeAverageMockPct(nextHistory),
                editalMasteryPct: computeEditalMasteryPct(state.activeExam),
                streakDays: withStreak.streakDays,
              }),
            },
          };
        }),

      customSummaries: [],

      addCustomSummary: (summary) =>
        set((state) => ({
          customSummaries: [summary, ...state.customSummaries],
        })),

      completedBlockIds: [],

      toggleScheduleBlock: (blockId, durationMinutes = 45) =>
        set((state) => {
          const already = state.completedBlockIds.includes(blockId);
          const completedBlockIds = already
            ? state.completedBlockIds.filter((id) => id !== blockId)
            : [...state.completedBlockIds, blockId];
          const nextMissions = state.dailyMissions.map((m) => {
            if (m.id !== 'mis-3' || already) return m;
            const current = Math.min(m.target, m.current + 1);
            return { ...m, current, completed: current >= m.target };
          });
          const baseMetrics = already
            ? state.metrics
            : withDailyActivity(state.metrics);
          return {
            completedBlockIds,
            dailyMissions: nextMissions,
            metrics: {
              ...baseMetrics,
              totalStudyMinutes: Math.max(
                0,
                (baseMetrics.totalStudyMinutes || 0) +
                  (already ? -durationMinutes : durationMinutes)
              ),
            },
          };
        }),

      discursiveHistory: [],

      addDiscursiveSubmission: (sub) =>
        set((state) => ({
          discursiveHistory: [sub, ...state.discursiveHistory].slice(0, 20),
          metrics: withDailyActivity(state.metrics),
          dailyMissions: state.dailyMissions.map((m) =>
            m.id === 'mis-4' ? { ...m, current: 1, completed: true } : m
          ),
        })),

      copilotMessages: [],
      activeAgentConversationId: null,

      addCopilotMessage: (msg) =>
        set((state) => ({
          copilotMessages: [...state.copilotMessages, msg].slice(-40),
          metrics:
            msg.sender === 'user'
              ? withDailyActivity(state.metrics)
              : state.metrics,
        })),

      setCopilotMessages: (msgs) =>
        set((state) => {
          const prevLast = state.copilotMessages[state.copilotMessages.length - 1];
          const nextLast = msgs[msgs.length - 1];
          const isNewUserMsg =
            msgs.length > state.copilotMessages.length &&
            nextLast?.sender === 'user' &&
            nextLast?.id !== prevLast?.id;
          return {
            copilotMessages: msgs.slice(-40),
            metrics: isNewUserMsg
              ? withDailyActivity(state.metrics)
              : state.metrics,
          };
        }),

      setActiveAgentConversationId: (id) =>
        set({ activeAgentConversationId: id }),

      clearCopilotMessages: () =>
        set({ copilotMessages: [], activeAgentConversationId: null }),

      cachedQuestions: [],
      setCachedQuestions: (questions) =>
        set({ cachedQuestions: questions.slice(0, 50) }),

      dailyMissions: INITIAL_DAILY_MISSIONS,

      advanceMission: (id, delta = 1) =>
        set((state) => ({
          dailyMissions: state.dailyMissions.map((m) => {
            if (m.id !== id) return m;
            const current = Math.min(m.target, m.current + delta);
            return { ...m, current, completed: current >= m.target };
          }),
        })),

      dailyReminderEnabled: false,
      dailyReminderHour: 19,
      setDailyReminder: (enabled, hour) =>
        set((state) => {
          const nextHour =
            typeof hour === 'number' ? hour : state.dailyReminderHour;
          return {
            dailyReminderEnabled: enabled,
            dailyReminderHour: nextHour,
            notificationPrefs: {
              ...(state.notificationPrefs || DEFAULT_NOTIFICATION_PREFS),
              enabled,
              preferredHour: nextHour,
            },
          };
        }),
      notificationPrefs: DEFAULT_NOTIFICATION_PREFS,
      updateNotificationPrefs: (partial) =>
        set((state) => {
          const nextPrefs: NotificationPrefs = {
            ...(state.notificationPrefs || DEFAULT_NOTIFICATION_PREFS),
            ...partial,
          };
          return {
            notificationPrefs: nextPrefs,
            dailyReminderEnabled: nextPrefs.enabled,
            dailyReminderHour: nextPrefs.preferredHour,
          };
        }),

      hapticsEnabled: false,
      setHapticsEnabled: (enabled) => {
        setHapticsEnabledFlag(enabled);
        set({ hapticsEnabled: enabled });
      },

      biometricLockEnabled: false,
      setBiometricLock: (enabled) => set({ biometricLockEnabled: enabled }),

      lastCloudSyncAt: null,
      setLastCloudSyncAt: (iso) => set({ lastCloudSyncAt: iso }),

      freeQuotaUsage: INITIAL_FREE_QUOTA_USAGE,
      incrementFreeQuota: (feature) =>
        set((state) => ({
          freeQuotaUsage: {
            ...(state.freeQuotaUsage || INITIAL_FREE_QUOTA_USAGE),
            [feature]:
              ((state.freeQuotaUsage || INITIAL_FREE_QUOTA_USAGE)[feature] || 0) +
              1,
          },
        })),

      completedGuidedMilestones: [],
      toggleGuidedMilestone: (id) =>
        set((state) => {
          const list = state.completedGuidedMilestones || [];
          const exists = list.includes(id);
          return {
            completedGuidedMilestones: exists
              ? list.filter((item) => item !== id)
              : [...list, id],
          };
        }),

      completedStageItems: [],
      toggleStageItem: (id) =>
        set((state) => {
          const list = state.completedStageItems || [];
          const exists = list.includes(id);
          return {
            completedStageItems: exists
              ? list.filter((item) => item !== id)
              : [...list, id],
          };
        }),

      lastTafRecord: null,
      saveTafRecord: (rec) =>
        set({
          lastTafRecord: {
            ...rec,
            updatedAt: new Date().toISOString(),
          },
        }),

      resetAllLocalData: async () => {
        setHapticsEnabledFlag(false);
        set({
          activeExam: INITIAL_EXAMS[0],
          customExams: [],
          globalCatalogExams: [],
          catalogSource: 'offline',
          catalogSyncedAt: null,
          topicStats: {},
          studyCycleMethod: 'ciclo_meirelles',
          mistakes: [],
          flashcards: INITIAL_FLASHCARDS,
          metrics: INITIAL_METRICS,
          mockExamHistory: [],
          customSummaries: [],
          completedBlockIds: [],
          discursiveHistory: [],
          copilotMessages: [],
          activeAgentConversationId: null,
          cachedQuestions: [],
          dailyMissions: INITIAL_DAILY_MISSIONS,
          dailyReminderEnabled: false,
          dailyReminderHour: 19,
          notificationPrefs: DEFAULT_NOTIFICATION_PREFS,
          hapticsEnabled: false,
          biometricLockEnabled: false,
          lastCloudSyncAt: null,
          freeQuotaUsage: INITIAL_FREE_QUOTA_USAGE,
          completedGuidedMilestones: [],
          completedStageItems: [],
          lastTafRecord: null,
        });
        await AsyncStorage.removeItem('argus-mobile-study-storage').catch(
          () => {}
        );
      },
    }),
    {
      name: 'argus-mobile-study-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        setHapticsEnabledFlag(Boolean(state?.hapticsEnabled));
        if (!state) return;

        const patch: Partial<StudyState> = {};

        // 1. Limpa erros de exemplo legados (PF) do Caderno de Erros
        if (Array.isArray(state.mistakes)) {
          const cleaned = state.mistakes.filter(
            (m) => !LEGACY_SEED_MISTAKE_IDS.has(m.id)
          );
          if (cleaned.length !== state.mistakes.length) {
            patch.mistakes = cleaned;
          }
        }

        // 2. Zera probabilidade/alinhamento fictícios caso o aluno nunca tenha respondido questões nem simulados
        const totalAnswered = state.metrics?.totalAnswered || 0;
        const mocksCount = Array.isArray(state.mockExamHistory)
          ? state.mockExamHistory.length
          : 0;
        if (totalAnswered === 0 && mocksCount === 0 && state.metrics) {
          const needsResetProb = state.metrics.probabilityOfPassing !== 0;
          const needsResetBanca =
            !Array.isArray(state.metrics.bancaAlignment) ||
            state.metrics.bancaAlignment.some((b) => b.userProficiency !== 0) ||
            state.metrics.bancaAlignment.length > 2;
          if (needsResetProb || needsResetBanca) {
            patch.metrics = {
              ...state.metrics,
              probabilityOfPassing: 0,
              bancaAlignment: INITIAL_METRICS.bancaAlignment,
            };
          }
        }

        // 3. Migra edital removido para foco PRF/BACEN/EBSERH (preservando editais customizados do usuário)
        const customIds = new Set((state.customExams || []).map((e) => e.id));
        if (
          state.activeExam &&
          !isFocusConcurso(state.activeExam) &&
          !customIds.has(state.activeExam.id)
        ) {
          patch.activeExam = applyMasteryToExam(
            INITIAL_EXAMS[0],
            state.topicStats || {}
          );
        }

        // 4. Filtra catálogo remoto salvo para os 3 concursos em foco
        if (Array.isArray(state.globalCatalogExams)) {
          const focused = state.globalCatalogExams.filter((e) =>
            isFocusConcurso(e)
          );
          if (focused.length !== state.globalCatalogExams.length) {
            patch.globalCatalogExams = focused;
          }
        }

        // 5. Mescla novos flashcards sem perder o progresso SM-2 existente
        if (Array.isArray(state.flashcards)) {
          const existingIds = new Set(state.flashcards.map((c) => c.id));
          const missing = INITIAL_FLASHCARDS.filter(
            (c) => !existingIds.has(c.id)
          );
          if (missing.length > 0) {
            patch.flashcards = [...state.flashcards, ...missing];
          }
        }

        // 6. Migra notificationPrefs a partir dos toggles legados
        if (!state.notificationPrefs) {
          patch.notificationPrefs = {
            ...DEFAULT_NOTIFICATION_PREFS,
            enabled: Boolean(state.dailyReminderEnabled),
            preferredHour:
              typeof state.dailyReminderHour === 'number'
                ? state.dailyReminderHour
                : 19,
          };
        } else {
          patch.notificationPrefs = {
            ...DEFAULT_NOTIFICATION_PREFS,
            ...state.notificationPrefs,
          };
        }

        if (Object.keys(patch).length > 0) {
          useStudyStore.setState(patch);
        }
      },
    }
  )
);
