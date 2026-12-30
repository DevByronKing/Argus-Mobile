import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  INITIAL_DAILY_MISSIONS,
  INITIAL_EXAMS,
  INITIAL_FLASHCARDS,
  INITIAL_METRICS,
} from '@/lib/data/initialData';
import { INITIAL_MISTAKES } from '@/lib/data/mockExams';
import {
  INITIAL_FREE_QUOTA_USAGE,
  type FreeQuotaFeature,
  type FreeQuotaUsage,
} from '@/lib/freeQuota';
import { calculateNextReview, type SM2Quality } from '@/lib/sm2';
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
  addCopilotMessage: (msg: CopilotMessage) => void;
  clearCopilotMessages: () => void;

  cachedQuestions: Question[];
  setCachedQuestions: (questions: Question[]) => void;

  dailyMissions: DailyMission[];
  advanceMission: (id: string, delta?: number) => void;

  dailyReminderEnabled: boolean;
  dailyReminderHour: number;
  setDailyReminder: (enabled: boolean, hour?: number) => void;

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
        if (res.editais.length === 0) {
          return { count: 0, source: 'offline' as const };
        }
        const now = new Date().toISOString();
        set((state) => {
          const stats = state.topicStats || {};
          const syncedEditais = res.editais.map((e) =>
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
          count: res.editais.length,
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

      mistakes: INITIAL_MISTAKES,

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
          return {
            flashcards: nextFlashcards,
            dailyMissions: nextMissions,
            metrics: {
              ...state.metrics,
              flashcardsReviewed: (state.metrics.flashcardsReviewed || 0) + 1,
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

      recordQuestionResult: (isCorrect, banca, errorType) =>
        set((state) => {
          const totalAnswered = state.metrics.totalAnswered + 1;
          const totalCorrect =
            state.metrics.totalCorrect + (isCorrect ? 1 : 0);
          const globalAccuracy = Math.round(
            (totalCorrect / totalAnswered) * 100
          );
          const errDist = { ...state.metrics.errorDistribution };
          if (!isCorrect && errorType) {
            errDist[errorType] = (errDist[errorType] || 0) + 1;
          }
          const bancaAlignment = state.metrics.bancaAlignment.map((item) => {
            if (!banca || item.banca.toLowerCase() !== banca.toLowerCase()) {
              return item;
            }
            const delta = isCorrect ? 2 : -1;
            return {
              ...item,
              userProficiency: Math.min(
                100,
                Math.max(15, item.userProficiency + delta)
              ),
            };
          });
          const nextMissions = state.dailyMissions.map((m) => {
            if (m.id !== 'mis-1') return m;
            const current = Math.min(m.target, m.current + 1);
            return { ...m, current, completed: current >= m.target };
          });
          return {
            metrics: {
              ...state.metrics,
              totalAnswered,
              totalCorrect,
              globalAccuracy,
              probabilityOfPassing: Math.min(
                98,
                Math.max(25, Math.round(globalAccuracy * 0.88 + 12))
              ),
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
        set((state) => ({
          metrics: {
            ...state.metrics,
            articlesRead: (state.metrics.articlesRead || 0) + 1,
          },
          dailyMissions: state.dailyMissions.map((m) => {
            if (m.id !== 'mis-3') return m;
            const current = Math.min(m.target, m.current + 1);
            return { ...m, current, completed: current >= m.target };
          }),
        })),

      mockExamHistory: [],

      recordMockExamResult: (result) =>
        set((state) => {
          const addedAnswered = result.answeredCount;
          const addedCorrect = result.correctCount;
          const totalAnswered = state.metrics.totalAnswered + addedAnswered;
          const totalCorrect = state.metrics.totalCorrect + addedCorrect;
          const globalAccuracy =
            totalAnswered > 0
              ? Math.round((totalCorrect / totalAnswered) * 100)
              : state.metrics.globalAccuracy;
          const spentMin = Math.max(
            1,
            Math.round(result.timeSpentSeconds / 60)
          );

          return {
            mockExamHistory: [result, ...state.mockExamHistory].slice(0, 20),
            metrics: {
              ...state.metrics,
              totalAnswered,
              totalCorrect,
              globalAccuracy,
              mockExamsCompleted: (state.metrics.mockExamsCompleted || 0) + 1,
              totalStudyMinutes:
                (state.metrics.totalStudyMinutes || 0) + spentMin,
              probabilityOfPassing: Math.min(
                98,
                Math.max(25, Math.round(globalAccuracy * 0.88 + 12))
              ),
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
          return {
            completedBlockIds,
            dailyMissions: nextMissions,
            metrics: {
              ...state.metrics,
              totalStudyMinutes: Math.max(
                0,
                (state.metrics.totalStudyMinutes || 0) +
                  (already ? -durationMinutes : durationMinutes)
              ),
            },
          };
        }),

      discursiveHistory: [],

      addDiscursiveSubmission: (sub) =>
        set((state) => ({
          discursiveHistory: [sub, ...state.discursiveHistory].slice(0, 20),
          dailyMissions: state.dailyMissions.map((m) =>
            m.id === 'mis-4' ? { ...m, current: 1, completed: true } : m
          ),
        })),

      copilotMessages: [],

      addCopilotMessage: (msg) =>
        set((state) => ({
          copilotMessages: [...state.copilotMessages, msg].slice(-40),
        })),

      clearCopilotMessages: () => set({ copilotMessages: [] }),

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
        set((state) => ({
          dailyReminderEnabled: enabled,
          dailyReminderHour:
            typeof hour === 'number' ? hour : state.dailyReminderHour,
        })),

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
          mistakes: INITIAL_MISTAKES,
          flashcards: INITIAL_FLASHCARDS,
          metrics: INITIAL_METRICS,
          mockExamHistory: [],
          customSummaries: [],
          completedBlockIds: [],
          discursiveHistory: [],
          copilotMessages: [],
          cachedQuestions: [],
          dailyMissions: INITIAL_DAILY_MISSIONS,
          dailyReminderEnabled: false,
          dailyReminderHour: 19,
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
        if (state && Array.isArray(state.flashcards)) {
          const existingIds = new Set(state.flashcards.map((c) => c.id));
          const missing = INITIAL_FLASHCARDS.filter((c) => !existingIds.has(c.id));
          if (missing.length > 0) {
            useStudyStore.setState({
              flashcards: [...state.flashcards, ...missing],
            });
          }
        }
      },
    }
  )
);
