import { isAxiosError } from 'axios';
import { create } from 'zustand';
import { apiClient, setUnauthorizedHandler } from '../api/client';
import type { TokenPairResponse, User } from '../types/models';
import { tokenStorage } from '../utils/tokenStorage';

interface FastApiErrorBody {
  detail?: string | Array<{ msg?: string }>;
}

function extractAuthError(err: unknown): string {
  if (isAxiosError<FastApiErrorBody>(err)) {
    const detail = err.response?.data?.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      return detail.map((item) => item.msg ?? 'Ошибка валидации').join('; ');
    }
    return err.message;
  }
  return err instanceof Error ? err.message : 'Не удалось выполнить вход';
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: false,
  isInitializing: true,
  error: null,

  login: async (email: string, password: string) => {
    set({ error: null });
    try {
      const response = await apiClient.post<TokenPairResponse>('/auth/login', {
        email: email.trim(),
        password,
      });
      tokenStorage.setTokens(response.data.access_token, response.data.refresh_token);
      set({
        user: response.data.user,
        isAuthenticated: true,
        error: null,
      });
      return true;
    } catch (err) {
      set({ error: extractAuthError(err), user: null, isAuthenticated: false });
      return false;
    }
  },

  logout: () => {
    tokenStorage.clearTokens();
    set({ user: null, isAuthenticated: false, error: null });
  },

  restoreSession: async () => {
    const hasTokens = Boolean(tokenStorage.getAccessToken() || tokenStorage.getRefreshToken());
    if (!hasTokens) {
      set({ user: null, isAuthenticated: false, isInitializing: false });
      return;
    }

    try {
      const response = await apiClient.get<User>('/auth/me');
      set({ user: response.data, isAuthenticated: true, isInitializing: false });
    } catch {
      tokenStorage.clearTokens();
      set({ user: null, isAuthenticated: false, isInitializing: false });
    }
  },
}));

setUnauthorizedHandler(() => {
  useAuthStore.getState().logout();
});
