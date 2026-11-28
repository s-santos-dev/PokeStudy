import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserProfile } from '@/types/domain';
import { authApi, AuthSessionResponse } from '@/services/api/authApi';
import { hydrateStudyState, resetStudyState } from '@/services/api/studyStateSync';

interface AuthState {
  user: UserProfile | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  sessionCheckStarted: boolean;
  initializeSession: () => Promise<void>;
  refreshCurrentSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    course?: string;
    institution?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<UserProfile, 'name' | 'course' | 'institution'>>) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  acceptSession: (session: AuthSessionResponse, keepInitializing?: boolean) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => {
      const activateSession = async (
        session: AuthSessionResponse,
        keepInitializing = false
      ) => {
        get().acceptSession(session, keepInitializing);
        try {
          await hydrateStudyState(session.access_token, () => get().accessToken);
          set({ isInitializing: false });
        } catch (error) {
          get().clearSession();
          throw error;
        }
      };

      return {
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isInitializing: true,
      sessionCheckStarted: false,

      acceptSession: (session, keepInitializing = false) => set({
        user: session.user,
        accessToken: session.access_token,
        isAuthenticated: true,
        isInitializing: keepInitializing,
        sessionCheckStarted: true,
      }),

      clearSession: () => {
        resetStudyState();
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isInitializing: false,
          sessionCheckStarted: true,
        });
      },

      initializeSession: async () => {
        if (get().sessionCheckStarted) return;
        set({ sessionCheckStarted: true });
        if (!get().isAuthenticated) {
          get().clearSession();
          return;
        }
        try {
          await activateSession(await authApi.refresh(), true);
        } catch {
          get().clearSession();
        }
      },

      refreshCurrentSession: async () => {
        if (!get().isAuthenticated) return;
        try {
          get().acceptSession(await authApi.refresh());
        } catch {
          get().clearSession();
        }
      },

      login: async (email, password) => {
        try {
          await activateSession(await authApi.login(email, password));
          return { success: true };
        } catch (error) {
          return { success: false, error: error instanceof Error ? error.message : 'Falha na autenticação.' };
        }
      },

      register: async (data) => {
        try {
          await activateSession(await authApi.register({
            name: data.name,
            email: data.email,
            password: data.password,
            course: data.course || '',
            institution: data.institution || '',
          }));
          return { success: true };
        } catch (error) {
          return { success: false, error: error instanceof Error ? error.message : 'Não foi possível concluir o cadastro.' };
        }
      },

      logout: async () => {
        if (get().isAuthenticated) {
          try {
            await authApi.logout();
          } catch {
            // Always clear the local session even if the API is unreachable.
          }
        }
        get().clearSession();
      },

      updateProfile: async (updates) => {
        const { accessToken } = get();
        if (!accessToken) throw new Error('Sua sessão expirou. Entre novamente.');
        const user = await authApi.updateProfile(accessToken, updates);
        set({ user });
      },

      changePassword: async (currentPassword, newPassword) => {
        const { accessToken } = get();
        if (!accessToken) throw new Error('Sua sessão expirou. Entre novamente.');
        await authApi.changePassword(accessToken, currentPassword, newPassword);
        get().clearSession();
      },
      };
    },
    {
      name: 'pokestudy-auth-storage',
      version: 3,
      migrate: () => ({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isInitializing: true,
      }) as AuthState,
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }) as AuthState,
    }
  )
);
