import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useAuthStore } from '../store/useAuthStore';
import { useProductStore } from '../store/useProductStore';

export function HomePage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { productsState, favoritesState, fetchProducts, toggleFavorite } = useProductStore();

  useEffect(() => {
    if (productsState.status === 'idle') {
      void fetchProducts();
    }
  }, [productsState.status, fetchProducts]);

  const favoriteIds = new Set(
    favoritesState.status === 'success' ? favoritesState.data.map((p) => p.id) : []
  );

  return (
    <div>
      <section className="py-4 text-center md:py-8">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center drop-shadow-[0_0_18px_rgba(147,197,253,0.55)]">
          <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
            <path
              d="M18 52V28a14 14 0 1 1 28 0v24"
              stroke="#E2EEFF"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7D8291]">
          NEXORA · FULLSTACK STORE
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Техника, которая просто работает.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#7D8291]">
          React + TypeScript + Python FastAPI. Быстрый каталог, избранное, JWT-авторизация и
          Zustand.
        </p>

        <div className="mx-auto mt-7 flex max-w-xl flex-col gap-3">
          <Link
            to="/products"
            className="w-full rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold text-[#0D0E12] transition hover:bg-slate-200"
          >
            Выбрать устройство · от 9 490 ₽ →
          </Link>
          <Link
            to="/favorites"
            className="w-full rounded-2xl bg-[#38A7F0] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(56,167,240,0.28)] transition hover:bg-[#4DB4F5]"
          >
            Открыть избранное и кабинет
          </Link>
        </div>

        <div className="mx-auto mt-7 grid max-w-2xl grid-cols-1 divide-y divide-white/[0.07] rounded-[18px] border border-white/[0.07] bg-[#16181F] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-4">
            <div className="text-base text-violet-400">∞</div>
            <div className="mt-1 text-sm font-bold text-white">FastAPI</div>
            <div className="text-xs text-[#7D8291]">Реальный REST API</div>
          </div>
          <div className="p-4">
            <div className="text-base text-[#38A7F0]">⌘</div>
            <div className="mt-1 text-sm font-bold text-white">Zustand</div>
            <div className="text-xs text-[#7D8291]">Типизированные сторы</div>
          </div>
          <div className="p-4">
            <div className="text-base text-emerald-400">◎</div>
            <div className="mt-1 text-sm font-bold text-white">JWT Auth</div>
            <div className="text-xs text-[#7D8291]">Refresh + PrivateRoute</div>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7D8291]">
            01 · КАТАЛОГ
          </span>
          <Link to="/products" className="text-sm font-semibold text-white hover:text-[#38A7F0]">
            Все товары →
          </Link>
        </div>

        {productsState.status === 'loading' && (
          <div className="rounded-[20px] border border-white/[0.07] bg-[#16181F] p-10 text-center text-sm text-[#7D8291]">
            Загрузка популярных товаров...
          </div>
        )}

        {productsState.status === 'error' && (
          <div className="rounded-[20px] border border-rose-500/30 bg-rose-950/20 p-8 text-center">
            <p className="text-sm text-rose-300">Ошибка загрузки: {productsState.error}</p>
            <button
              type="button"
              onClick={() => void fetchProducts()}
              className="mt-4 rounded-xl bg-white px-5 py-2 text-xs font-semibold text-[#0D0E12]"
            >
              Повторить →
            </button>
          </div>
        )}

        {productsState.status === 'success' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {productsState.data.slice(0, 3).map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                featured={idx === 1}
                isFavorite={favoriteIds.has(product.id)}
                canFavorite={isAuthenticated}
                onToggleFavorite={(id) => void toggleFavorite(id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
