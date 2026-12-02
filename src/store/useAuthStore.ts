import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  DEFAULT_STUDENT_PROFILE,
  normalizeGuardianId,
} from '@/lib/guardians';
import type {
  AuthUser,
  StudentProfile,
  SubscriptionPlan,
} from '@/lib/types';
import { authApi } from '@/services/api';
import { notificationsService } from '@/services/notifications';
import { secureStorage } from '@/services/secureStorage';
import { useStudyStore } from '@/store/useStudyStore';

export type AuthMethod = 'apple' | 'google' | 'email';

export interface OnboardingDraft {
  step: number;
  fullName: string;
  warName: string;
  targetCareer: StudentProfile['targetCareer'];
  targetExamTitle: string;
  targetBanca: string;
  dailyHoursGoal: number;
  weakSubject: string;
  focusSubjects?: string[];
  guardianAnimalId: StudentProfile['guardianAnimalId'];
  mainPainPoint?: StudentProfile['mainPainPoint'];
  commitmentSigned?: boolean;
}

interface AuthState {
  isHydrated: boolean;
  hasRehydrated: boolean;
  isRefreshingSession: boolean;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  user: AuthUser | null;
  subscriptionTier: SubscriptionPlan;
  subscriptionStatus: 'active' | 'inactive' | 'cancelled';
  hasActivePlan: boolean;
  onboardingCompleted: boolean;
  studentProfile: StudentProfile;
  onboardingDraft: OnboardingDraft | null;
  lastLoginMethod: AuthMethod | null;

  hydrateSession: () => Promise<void>;
  refreshSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    targetExam?: string;
    birthDate: string;
    parentalConsent?: boolean;
    guardianName?: string;
    guardianContact?: string;
  }) => Promise<void>;
  handleOAuthToken: (
    token: string,
    provider?: Exclude<AuthMethod, 'email'>
  ) => Promise<void>;
  setLastLoginMethod: (method: AuthMethod | null) => void;
  enterDemoMode: () => void;
  logout: () => Promise<void>;
  deleteAccount: (reason?: string) => Promise<{
    deletedImmediately: boolean;
    requestedViaSupport: boolean;
    message: string;
  }>;
  completeOnboarding: (profile: StudentProfile) => void;
  updateProfile: (partial: Partial<StudentProfile>) => void;
  saveOnboardingDraft: (draft: OnboardingDraft | null) => void;
}

const DEMO_USER: AuthUser = {
  id: 'demo-student',
  email: 'visitante@argus.app.br',
  name: 'Concurseiro Visitante',
  role: 'student',
};

const PAID_TIERS: SubscriptionPlan[] = ['lancamento', 'pro', 'elite', 'black'];

function derivePlanFromUser(
  user?: AuthUser | null,
  isAdminFlag?: boolean
): {
  tier: SubscriptionPlan;
  status: 'active' | 'inactive' | 'cancelled';
  isPaid: boolean;
} {
  if (isAdminFlag || user?.isAdmin || user?.role === 'admin') {
    return { tier: 'black', status: 'active', isPaid: true };
  }

  const tierRaw = (
    user?.profile?.subscription_tier ||
    user?.plan ||
    'aspirante'
  ).toLowerCase() as SubscriptionPlan;
  const statusRaw = (user?.profile?.subscription_status || 'inactive').toLowerCase();
  const isPaidTier = PAID_TIERS.includes(tierRaw);

  if (isPaidTier && (statusRaw === 'active' || !user?.profile)) {
    return { tier: tierRaw, status: 'active', isPaid: true };
  }
  return {
    tier: isPaidTier ? tierRaw : 'aspirante',
    status: statusRaw === 'cancelled' ? 'cancelled' : 'inactive',
    isPaid: false,
  };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isHydrated: false,
      hasRehydrated: false,
      isRefreshingSession: false,
      isAuthenticated: false,
      isDemoMode: false,
      user: null,
      subscriptionTier: 'aspirante',
      subscriptionStatus: 'inactive',
      hasActivePlan: false,
      onboardingCompleted: false,
      studentProfile: DEFAULT_STUDENT_PROFILE,
      onboardingDraft: null,
      lastLoginMethod: null,

      hydrateSession: async () => {
        try {
          const token = await secureStorage.getToken();
          if (!token) {
            const demo = get().isDemoMode;
            set({
              isHydrated: true,
              isAuthenticated: false,
              user: demo ? DEMO_USER : null,
              subscriptionTier: 'aspirante',
              subscriptionStatus: 'inactive',
              hasActivePlan: false,
            });
            return;
          }

          await get().refreshSession();
        } finally {
          set({ isHydrated: true });
        }
      },

      refreshSession: async () => {
        const token = await secureStorage.getToken();
        if (!token) {
          const demo = get().isDemoMode;
          set({
            isAuthenticated: false,
            user: demo ? DEMO_USER : null,
            subscriptionTier: 'aspirante',
            subscriptionStatus: 'inactive',
            hasActivePlan: false,
          });
          return;
        }

        set({ isRefreshingSession: true });
        try {
          const session = await authApi.getSession();
          if (!session.authenticated || !session.user) {
            await secureStorage.deleteToken();
            set({
              isAuthenticated: false,
              user: null,
              subscriptionTier: 'aspirante',
              subscriptionStatus: 'inactive',
              hasActivePlan: false,
              isRefreshingSession: false,
            });
            return;
          }

          const { tier, status, isPaid } = derivePlanFromUser(
            session.user,
            session.isAdmin
          );
          const remoteProfile = session.user.profile;
          const currentProfile = get().studentProfile;

          set({
            isAuthenticated: true,
            isDemoMode: false,
            user: {
              ...session.user,
              isAdmin: session.isAdmin || session.user.isAdmin,
            },
            subscriptionTier: tier,
            subscriptionStatus: status,
            hasActivePlan: isPaid,
            isRefreshingSession: false,
            studentProfile: {
              ...currentProfile,
              name: remoteProfile?.full_name || currentProfile.name,
              email: session.user.email || currentProfile.email,
              warName: remoteProfile?.war_name || currentProfile.warName,
              targetExamTitle:
                remoteProfile?.target_exam || currentProfile.targetExamTitle,
              guardianAnimalId: remoteProfile?.avatar_animal
                ? normalizeGuardianId(remoteProfile.avatar_animal)
                : currentProfile.guardianAnimalId,
            },
          });
        } catch (err: any) {
          if (err?.status === 401) {
            await secureStorage.deleteToken();
            set({
              isAuthenticated: false,
              user: null,
              subscriptionTier: 'aspirante',
              subscriptionStatus: 'inactive',
              hasActivePlan: false,
              isRefreshingSession: false,
            });
            return;
          }

          // Modo offline-first: se existe token seguro no aparelho e a rede falhou,
          // preserva a sessão local sem expulsar o usuário para a tela de login.
          const currentProfile = get().studentProfile;
          const currentUser = get().user;
          set({
            isAuthenticated: true,
            isDemoMode: false,
            user: currentUser || {
              id: 'offline-session',
              email: currentProfile.email || '',
              name: currentProfile.name || 'Aluno Argus',
              role: 'student',
            },
            isRefreshingSession: false,
          });
        }
      },

      login: async (email, password) => {
        const res = await authApi.login(email, password);
        if (!res?.success) {
          throw new Error(res?.error || 'Falha ao entrar.');
        }

        const user = res.user as AuthUser;
        const { tier, status, isPaid } = derivePlanFromUser(user, res.isAdmin);

        set((state) => ({
          isAuthenticated: true,
          isDemoMode: false,
          lastLoginMethod: 'email',
          user: {
            ...user,
            isAdmin: Boolean(res.isAdmin || user?.isAdmin),
          },
          subscriptionTier: tier,
          subscriptionStatus: status,
          hasActivePlan: isPaid,
          studentProfile: {
            ...state.studentProfile,
            email: user?.email || email,
            name: user?.name || state.studentProfile.name,
          },
        }));

        // Sincroniza perfil e status real do plano via /api/auth/session
        await get().refreshSession();
      },

      register: async (payload) => {
        const res = await authApi.register(payload);
        if (!res?.success) {
          throw new Error(res?.error || 'Não foi possível criar sua conta.');
        }

        const hasToken = Boolean(res.token);
        set((state) => ({
          isAuthenticated: hasToken,
          isDemoMode: !hasToken,
          lastLoginMethod: 'email',
          user: res.user || null,
          subscriptionTier: 'aspirante',
          subscriptionStatus: 'inactive',
          hasActivePlan: false,
          studentProfile: {
            ...state.studentProfile,
            name: payload.fullName,
            email: payload.email,
            targetExamTitle:
              payload.targetExam || state.studentProfile.targetExamTitle,
          },
        }));

        if (hasToken) {
          await get().refreshSession();
        }
      },

      handleOAuthToken: async (token, provider) => {
        if (provider) {
          set({ lastLoginMethod: provider });
        }
        await secureStorage.setToken(token);
        await get().refreshSession();
      },

      setLastLoginMethod: (method) => {
        set({ lastLoginMethod: method });
      },

      enterDemoMode: () => {
        set({
          isAuthenticated: false,
          isDemoMode: true,
          user: DEMO_USER,
          subscriptionTier: 'aspirante',
          subscriptionStatus: 'inactive',
          hasActivePlan: false,
        });
      },

      logout: async () => {
        await authApi.logout();
        set({
          isAuthenticated: false,
          isDemoMode: false,
          user: null,
          subscriptionTier: 'aspirante',
          subscriptionStatus: 'inactive',
          hasActivePlan: false,
        });
      },

      deleteAccount: async (reason?: string) => {
        const state = get();
        let result = {
          deletedImmediately: true,
          requestedViaSupport: false,
          message:
            'Todos os seus dados locais do modo visitante foram apagados deste aparelho.',
        };

        if (state.isAuthenticated) {
          result = await authApi.deleteAccount({
            email: state.user?.email || state.studentProfile.email,
            name: state.user?.name || state.studentProfile.name,
            reason,
          });
        } else {
          await secureStorage.deleteToken();
        }

        await notificationsService.cancelReminders().catch(() => {});
        await useStudyStore.getState().resetAllLocalData();

        set({
          isAuthenticated: false,
          isDemoMode: false,
          user: null,
          subscriptionTier: 'aspirante',
          subscriptionStatus: 'inactive',
          hasActivePlan: false,
          onboardingCompleted: false,
          studentProfile: DEFAULT_STUDENT_PROFILE,
          onboardingDraft: null,
          lastLoginMethod: null,
        });

        await AsyncStorage.removeItem('argus-mobile-auth-profile').catch(
          () => {}
        );

        return result;
      },

      completeOnboarding: (profile) => {
        set({
          onboardingCompleted: true,
          onboardingDraft: null,
          studentProfile: {
            ...profile,
            updatedAt: new Date().toISOString(),
          },
        });
      },

      updateProfile: (partial) => {
        set((state) => ({
          studentProfile: {
            ...state.studentProfile,
            ...partial,
            updatedAt: new Date().toISOString(),
          },
        }));
      },

      saveOnboardingDraft: (draft) => {
        set({ onboardingDraft: draft });
      },
    }),
    {
      name: 'argus-mobile-auth-profile',
      storage: createJSONStorage(() => AsyncStorage),
      // NUNCA persistir token nem flags de plano pago no AsyncStorage
      partialize: (state) => ({
        onboardingCompleted: state.onboardingCompleted,
        studentProfile: state.studentProfile,
        onboardingDraft: state.onboardingDraft,
        isDemoMode: state.isDemoMode,
        lastLoginMethod: state.lastLoginMethod,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          useAuthStore.setState({
            hasRehydrated: true,
            ...(state.isDemoMode && !state.user ? { user: DEMO_USER } : {}),
          });
        } else {
          useAuthStore.setState({ hasRehydrated: true });
        }
      },
    }
  )
);
