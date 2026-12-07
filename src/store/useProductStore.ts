import { isAxiosError } from 'axios';
import { create } from 'zustand';
import { apiClient } from '../api/client';
import type { Product, ProductCreatePayload, RequestState } from '../types/models';

interface FastApiErrorBody {
  detail?: string | Array<{ msg?: string }>;
}

export interface CreateProductResult {
  ok: boolean;
  error?: string;
}

interface ProductStore {
  productsState: RequestState<Product[]>;
  productDetailState: RequestState<Product>;
  favoritesState: RequestState<Product[]>;
  favoriteActionError: string | null;
  fetchProducts: (category?: string, search?: string) => Promise<void>;
  fetchProductById: (id: number) => Promise<void>;
  setProductDetailError: (message: string) => void;
  fetchFavorites: () => Promise<void>;
  toggleFavorite: (productId: number) => Promise<void>;
  createProduct: (payload: ProductCreatePayload) => Promise<CreateProductResult>;
  resetFavorites: () => void;
}

function getErrorMessage(err: unknown): string {
  if (isAxiosError<FastApiErrorBody>(err)) {
    const detail = err.response?.data?.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      return detail.map((item) => item.msg ?? 'Ошибка валидации').join('; ');
    }
    return err.message;
  }
  return err instanceof Error ? err.message : 'Ошибка загрузки данных';
}

export const useProductStore = create<ProductStore>((set, get) => ({
  productsState: { status: 'idle' },
  productDetailState: { status: 'idle' },
  favoritesState: { status: 'idle' },
  favoriteActionError: null,

  fetchProducts: async (category?: string, search?: string) => {
    set({ productsState: { status: 'loading' } });
    try {
      const response = await apiClient.get<Product[]>('/api/products', {
        params: {
          category: category && category !== 'Все' ? category : undefined,
          search: search?.trim() ? search.trim() : undefined,
        },
      });
      set({ productsState: { status: 'success', data: response.data } });
    } catch (err) {
      set({ productsState: { status: 'error', error: getErrorMessage(err) } });
    }
  },

  fetchProductById: async (id: number) => {
    set({ productDetailState: { status: 'loading' } });
    try {
      const response = await apiClient.get<Product>(`/api/products/${id}`);
      set({ productDetailState: { status: 'success', data: response.data } });
    } catch (err) {
      set({ productDetailState: { status: 'error', error: getErrorMessage(err) } });
    }
  },

  setProductDetailError: (message: string) => {
    set({ productDetailState: { status: 'error', error: message } });
  },

  fetchFavorites: async () => {
    set({ favoritesState: { status: 'loading' }, favoriteActionError: null });
    try {
      const response = await apiClient.get<Product[]>('/api/favorites');
      set({ favoritesState: { status: 'success', data: response.data } });
    } catch (err) {
      set({ favoritesState: { status: 'error', error: getErrorMessage(err) } });
    }
  },

  toggleFavorite: async (productId: number) => {
    set({ favoriteActionError: null });
    const current = get().favoritesState;
    const isFav =
      current.status === 'success' && current.data.some((item) => item.id === productId);

    try {
      const response = isFav
        ? await apiClient.delete<Product[]>(`/api/favorites/${productId}`)
        : await apiClient.post<Product[]>(`/api/favorites/${productId}`);
      set({ favoritesState: { status: 'success', data: response.data } });
    } catch (err) {
      set({ favoriteActionError: getErrorMessage(err) });
    }
  },

  createProduct: async (payload: ProductCreatePayload) => {
    try {
      const response = await apiClient.post<Product>('/api/products', payload);
      const current = get().productsState;
      if (current.status === 'success') {
        set({ productsState: { status: 'success', data: [...current.data, response.data] } });
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: getErrorMessage(err) };
    }
  },

  resetFavorites: () => {
    set({ favoritesState: { status: 'idle' }, favoriteActionError: null });
  },
}));
