import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useAuthStore } from '../store/useAuthStore';
import { useProductStore } from '../store/useProductStore';

const CATEGORIES = ['Все', 'Периферия', 'Мониторы', 'Аудио', 'Ноутбуки', 'Комплектующие'];

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') ?? 'Все';
  const urlSearch = searchParams.get('search') ?? '';
  const [search, setSearch] = useState(urlSearch);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { productsState, favoritesState, fetchProducts, toggleFavorite } = useProductStore();

  useEffect(() => {
    setSearch(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchProducts(category, search);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [category, search, fetchProducts]);

  const favoriteIds = new Set(
    favoritesState.status === 'success' ? favoritesState.data.map((p) => p.id) : []
  );

  const handleCategoryChange = (next: string) => {
    const params: Record<string, string> = {};
    if (next !== 'Все') params.category = next;
    if (search.trim()) params.search = search.trim();
    setSearchParams(params);
  };

  return (
    <section>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7D8291]">
            01 · КАТАЛОГ УСТРОЙСТВ
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-white">Все товары</h1>
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по названию..."
          className="w-full rounded-xl border border-white/[0.08] bg-[#16181F] px-4 py-2.5 text-sm text-white placeholder-[#7D8291] focus:border-[#38A7F0] focus:outline-none sm:w-72"
        />
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => handleCategoryChange(item)}
            className={
              item === category
                ? 'rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#0D0E12]'
                : 'rounded-full border border-white/[0.07] bg-[#16181F] px-4 py-1.5 text-xs font-medium text-[#7D8291] hover:text-white'
            }
          >
            {item}
          </button>
        ))}
      </div>

      {productsState.status === 'loading' && (
        <div className="rounded-[20px] border border-white/[0.07] bg-[#16181F] p-12 text-center text-sm text-[#7D8291]">
          Загрузка каталога с FastAPI...
        </div>
      )}

      {productsState.status === 'error' && (
        <div className="rounded-[20px] border border-rose-500/30 bg-rose-950/20 p-8 text-center">
          <p className="text-sm text-rose-300">Ошибка загрузки: {productsState.error}</p>
          <button
            type="button"
            onClick={() => void fetchProducts(category, search)}
            className="mt-4 rounded-xl bg-white px-5 py-2 text-xs font-semibold text-[#0D0E12]"
          >
            Повторить →
          </button>
        </div>
      )}

      {productsState.status === 'success' && productsState.data.length === 0 && (
        <div className="rounded-[20px] border border-white/[0.07] bg-[#16181F] p-12 text-center text-sm text-[#7D8291]">
          Товары по заданному фильтру не найдены.
        </div>
      )}

      {productsState.status === 'success' && productsState.data.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {productsState.data.map((product, idx) => (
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
  );
}
