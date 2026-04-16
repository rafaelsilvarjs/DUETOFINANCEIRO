import { create } from 'zustand';
import type { AuthState, User } from '@/types';
import { authService } from '@/services/api';

const AUTH_STORAGE_KEY = 'duetoFinanceiroUser';

const getStoredUser = (): User | null => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
};

const setStoredUser = (user: User) => {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // ignore storage errors
  }
};

const removeStoredUser = () => {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
};

interface AuthStore extends AuthState {
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set) => {
  const storedUser = typeof window !== 'undefined' ? getStoredUser() : null;

  return {
    user: storedUser,
    isAuthenticated: Boolean(storedUser),
    isLoading: false,
    error: null,

    login: async (username: string, password: string) => {
      set({ isLoading: true, error: null });
      try {
        const response = await authService.login({ username, password });
        if (response.success && response.username) {
          const user: User = { username: response.username };
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
          setStoredUser(user);
        } else {
          set({
            error: response.message || 'Erro ao fazer login',
            isLoading: false,
          });
        }
      } catch (error) {
        set({
          error: 'Erro ao conectar ao servidor',
          isLoading: false,
        });
      }
    },

    logout: () => {
      removeStoredUser();
      set({
        user: null,
        isAuthenticated: false,
        error: null,
      });
    },

    clearError: () => {
      set({ error: null });
    },
  };
});
