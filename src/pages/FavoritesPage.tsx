import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useProductStore } from '../store/useProductStore';

export function FavoritesPage() {
  const { favoritesState, fetchFavorites, toggleFavorite } = useProductStore();

  useEffect(() => {
    void fetchFavorites();
  }, [fetchFavorites]);

  return (
    <section>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7D8291]">
            PRIVATE ROUTE · ИЗБРАННОЕ
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-white">Сохранённые товары</h1>
        </div>
        <Link to="/products" className="text-sm font-semibold text-white hover:text-[#38A7F0]">
          В каталог →
        </Link>
      </div>

      {favoritesState.status === 'loading' && (
        <div className="rounded-[20px] border border-white/[0.07] bg-[#16181F] p-12 text-center text-sm text-[#7D8291]">
          Загрузка избранного...
        </div>
      )}

      {favoritesState.status === 'error' && (
        <div className="rounded-[20px] border border-rose-500/30 bg-rose-950/20 p-8 text-center">
          <p className="text-sm text-rose-300">{favoritesState.error}</p>
          <button
            type="button"
            onClick={() => void fetchFavorites()}
            className="mt-4 rounded-xl bg-white px-5 py-2 text-xs font-semibold text-[#0D0E12]"
          >
            Повторить →
          </button>
        </div>
      )}

      {favoritesState.status === 'success' && favoritesState.data.length === 0 && (
        <div className="rounded-[20px] border border-white/[0.07] bg-[#16181F] p-12 text-center">
          <p className="text-sm text-[#7D8291]">Список избранного пока пуст.</p>
          <Link
            to="/products"
            className="mt-4 inline-block rounded-2xl bg-white px-5 py-2.5 text-sm font-semibold text-[#0D0E12]"
          >
            Выбрать товары →
          </Link>
        </div>
      )}

      {favoritesState.status === 'success' && favoritesState.data.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favoritesState.data.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              featured={idx === 0}
              isFavorite={true}
              canFavorite={true}
              onToggleFavorite={(id) => void toggleFavorite(id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
