import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserProfile } from '@/types/domain';
import { DEMO_USER } from '@/services/mocks/seedData';
import { generateId } from '@/utils/cn';

interface RegisteredAccount {
  user: UserProfile;
  passwordHash: string;
}

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  accounts: RegisteredAccount[];
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginWithDemo: () => Promise<void>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    course?: string;
    institution?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  updateProfile: (updates: Partial<Pick<UserProfile, 'name' | 'course' | 'institution'>>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      accounts: [
        {
          user: DEMO_USER,
          passwordHash: 'demo123',
        },
      ],

      login: async (email, password) => {
        await new Promise((resolve) => setTimeout(resolve, 250));
        const normalizedEmail = email.trim().toLowerCase();
        const found = get().accounts.find(
          (acc) => acc.user.email.toLowerCase() === normalizedEmail
        );

        if (!found) {
          return {
            success: false,
            error: 'Conta não encontrada. Verifique o e-mail ou utilize a conta de demonstração.',
          };
        }

        if (found.passwordHash !== password) {
          return {
            success: false,
            error: 'Senha incorreta. Para a conta demo, utilize "demo123".',
          };
        }

        set({ user: found.user, isAuthenticated: true });
        return { success: true };
      },

      loginWithDemo: async () => {
        await new Promise((resolve) => setTimeout(resolve, 200));
        set({ user: DEMO_USER, isAuthenticated: true });
      },

      register: async ({ name, email, password, course, institution }) => {
        await new Promise((resolve) => setTimeout(resolve, 300));
        const normalizedEmail = email.trim().toLowerCase();
        const exists = get().accounts.some(
          (acc) => acc.user.email.toLowerCase() === normalizedEmail
        );

        if (exists) {
          return {
            success: false,
            error: 'Este e-mail já está cadastrado na plataforma.',
          };
        }

        const newUser: UserProfile = {
          id: generateId('usr'),
          name: name.trim(),
          email: normalizedEmail,
          course: course?.trim() || 'Graduação Universitária',
          institution: institution?.trim() || 'Campus Acadêmico PokéStudy',
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          accounts: [...state.accounts, { user: newUser, passwordHash: password }],
          user: newUser,
          isAuthenticated: true,
        }));

        return { success: true };
      },

      updateProfile: (updates) => {
        set((state) => {
          if (!state.user) return state;
          const updatedUser = { ...state.user, ...updates };
          return {
            user: updatedUser,
            accounts: state.accounts.map((acc) =>
              acc.user.id === updatedUser.id ? { ...acc, user: updatedUser } : acc
            ),
          };
        });
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },
    }),
    {
      name: 'pokestudy-auth-storage',
    }
  )
);
