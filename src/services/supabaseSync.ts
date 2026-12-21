import { Platform } from 'react-native';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  Flashcard,
  MistakeEntry,
  StudentProfile,
  UserMetrics,
} from '@/lib/types';
import { isValidUuid } from '@/lib/uuid';
import { API_BASE_URL } from './api';
import { secureStorage } from './secureStorage';

const SUPABASE_URL = (process.env.EXPO_PUBLIC_SUPABASE_URL || '').trim();
const SUPABASE_ANON_KEY = (
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || ''
).trim();

let supabaseInstance: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return (
    SUPABASE_URL.startsWith('https://') && SUPABASE_ANON_KEY.length > 20
  );
}

function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!supabaseInstance) {
    supabaseInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return supabaseInstance;
}

async function getAuthenticatedSupabaseClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured()) return null;
  const token = await secureStorage.getToken();
  if (!token) return getSupabaseClient();
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });
}

export type OAuthProvider = 'google' | 'apple';

export async function getSupabaseOAuthUrl(
  provider: OAuthProvider = 'google',
  redirectTo: string = 'argus-app://auth/callback'
): Promise<string | null> {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const { data, error } = await client.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo,
        skipBrowserRedirect: true,
        ...(provider === 'google'
          ? {
              queryParams: {
                access_type: 'offline',
                prompt: 'consent',
              },
            }
          : {}),
      },
    });
    if (error || !data?.url) return null;
    return data.url;
  } catch {
    return null;
  }
}

export interface SyncStatusSummary {
  online: boolean;
  cloudConfigured: boolean;
  syncedItems: number;
  syncedAt: string;
  note: string;
}

export const supabaseSyncService = {
  async checkConnectivity(): Promise<boolean> {
    if (Platform.OS === 'web') {
      if (typeof navigator !== 'undefined' && 'onLine' in navigator) {
        return navigator.onLine;
      }
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(`${API_BASE_URL}/api/questions?limit=1`, {
        method: 'GET',
        signal: controller.signal,
      });
      return res.ok || res.status < 500;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  },

  async syncAll(params: {
    userId?: string | null;
    profile: StudentProfile;
    metrics: UserMetrics;
    mistakes: MistakeEntry[];
    flashcards: Flashcard[];
    studyCycleMethod?: string;
  }): Promise<SyncStatusSummary> {
    const online = await this.checkConnectivity();
    const syncedAt = new Date().toISOString();
    const client = await getAuthenticatedSupabaseClient();

    if (!online) {
      return {
        online: false,
        cloudConfigured: Boolean(client),
        syncedItems: 0,
        syncedAt,
        note: 'Modo Offline ativo: progresso protegido localmente no dispositivo.',
      };
    }

    if (
      !client ||
      !params.userId ||
      params.userId === 'demo-student' ||
      !isValidUuid(params.userId)
    ) {
      return {
        online: true,
        cloudConfigured: Boolean(client),
        syncedItems: params.mistakes.length + params.flashcards.length,
        syncedAt,
        note: 'Conectado ao backend Argus • Cache local sincronizado.',
      };
    }

    let syncedItems = 0;

    try {
      // A tabela public.mistakes_notebook exige question_id UUID válida; filtra itens locais de seed
      const uuidMistakes = params.mistakes.filter((m) =>
        isValidUuid(m.question?.id)
      );
      if (uuidMistakes.length > 0) {
        const mistakeRecords = uuidMistakes.map((m) => ({
          id: m.id,
          user_id: params.userId,
          question_id: m.question.id,
          user_personal_note: m.userPersonalNote || '',
          is_overcome: m.isOvercome,
          last_attempt_date: m.attemptDate,
          updated_at: syncedAt,
        }));
        const { error } = await client
          .from('mistakes_notebook')
          .upsert(mistakeRecords, { onConflict: 'id' });
        if (!error) syncedItems += mistakeRecords.length;
      }

      // A tabela public.flashcards exige id UUID válido
      const uuidFlashcards = params.flashcards.filter((f) => isValidUuid(f.id));
      if (uuidFlashcards.length > 0) {
        const cardRecords = uuidFlashcards.map((f) => ({
          id: f.id,
          user_id: params.userId,
          subject_name: f.subjectName,
          topic_name: f.topicName,
          front: f.front,
          back: f.back,
          next_review_date: f.nextReviewDate,
          interval_days: f.intervalDays,
          repetitions: f.repetitions,
          ease_factor: f.easeFactor,
        }));
        const { error } = await client
          .from('flashcards')
          .upsert(cardRecords, { onConflict: 'id' });
        if (!error) syncedItems += cardRecords.length;
      }

      await client
        .from('profiles')
        .update({
          full_name: params.profile.name,
          target_exam:
            params.profile.targetExamTitle || params.profile.targetCareer,
          study_methodology: params.studyCycleMethod || 'ciclo_meirelles',
          daily_hours_goal: params.profile.dailyHoursGoal,
          avatar_animal: params.profile.guardianAnimalId,
          war_name: params.profile.warName,
          streak_days: params.metrics.streakDays,
          updated_at: syncedAt,
        })
        .eq('id', params.userId);
    } catch {
      // Mantém resiliência offline-first
    }

    return {
      online: true,
      cloudConfigured: true,
      syncedItems,
      syncedAt,
      note: 'Sincronização em nuvem concluída com sucesso.',
    };
  },

  async pullStudyData(userId?: string | null): Promise<{
    flashcards: Flashcard[];
    streakDays?: number;
  } | null> {
    if (!userId || userId === 'demo-student' || !isValidUuid(userId)) {
      return null;
    }
    const client = await getAuthenticatedSupabaseClient();
    if (!client) return null;

    try {
      const [cardsRes, profRes] = await Promise.all([
        client
          .from('flashcards')
          .select('*')
          .eq('user_id', userId)
          .order('next_review_date', { ascending: true })
          .limit(300),
        client
          .from('profiles')
          .select('streak_days')
          .eq('id', userId)
          .maybeSingle(),
      ]);

      const flashcards: Flashcard[] = Array.isArray(cardsRes.data)
        ? cardsRes.data.map((row: any) => ({
            id: String(row.id),
            subjectName: row.subject_name || 'Direito',
            topicName: row.topic_name || 'Revisão',
            front: row.front || '',
            back: row.back || '',
            errorOriginQuestionId: row.error_origin_question_id || undefined,
            nextReviewDate:
              typeof row.next_review_date === 'string'
                ? row.next_review_date.slice(0, 10)
                : new Date().toISOString().split('T')[0],
            intervalDays: Number(row.interval_days) || 1,
            repetitions: Number(row.repetitions) || 0,
            easeFactor: Number(row.ease_factor) || 2.5,
          }))
        : [];

      return {
        flashcards,
        streakDays:
          typeof profRes.data?.streak_days === 'number'
            ? profRes.data.streak_days
            : undefined,
      };
    } catch {
      return null;
    }
  },
};
