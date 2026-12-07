import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useProductStore } from '../store/useProductStore';

type ProductParams = {
  id: string;
};

export function ProductDetailPage() {
  const { id } = useParams<ProductParams>();
  const productId = Number(id);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const {
    productDetailState,
    favoritesState,
    fetchProductById,
    setProductDetailError,
    toggleFavorite,
  } = useProductStore();

  useEffect(() => {
    if (Number.isInteger(productId) && productId > 0) {
      void fetchProductById(productId);
    } else {
      setProductDetailError('Некорректный идентификатор товара.');
    }
  }, [productId, fetchProductById, setProductDetailError]);

  const isFavorite =
    favoritesState.status === 'success' &&
    favoritesState.data.some((item) => item.id === productId);

  return (
    <section>
      <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#38A7F0] hover:underline">
        ← Назад в каталог
      </Link>

      {productDetailState.status === 'loading' && (
        <div className="mt-6 rounded-[20px] border border-white/[0.07] bg-[#16181F] p-12 text-center text-sm text-[#7D8291]">
          Загрузка карточки товара...
        </div>
      )}

      {productDetailState.status === 'error' && (
        <div className="mt-6 rounded-[20px] border border-rose-500/30 bg-rose-950/20 p-8 text-center">
          <p className="text-sm text-rose-300">{productDetailState.error}</p>
          <Link
            to="/products"
            className="mt-4 inline-block rounded-xl bg-white px-5 py-2 text-xs font-semibold text-[#0D0E12]"
          >
            К списку товаров →
          </Link>
        </div>
      )}

      {productDetailState.status === 'success' && (
        <article className="mt-6 rounded-[20px] border border-white/[0.07] bg-[#16181F] p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-white/[0.07] px-3 py-1 text-xs font-semibold text-slate-200">
              {productDetailState.data.category}
            </span>
            <span className="text-sm font-semibold text-amber-400">
              ★ {productDetailState.data.rating.toFixed(1)}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold text-white">
            {productDetailState.data.title}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#7D8291]">
            {productDetailState.data.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-6">
            <div>
              <p className="text-3xl font-extrabold text-white">
                {productDetailState.data.price.toLocaleString('ru-RU')} ₽
              </p>
              <p
                className={
                  productDetailState.data.in_stock
                    ? 'mt-1 text-xs font-semibold text-emerald-400'
                    : 'mt-1 text-xs font-semibold text-rose-400'
                }
              >
                {productDetailState.data.in_stock ? '● В наличии на складе' : '● Нет в наличии'}
              </p>
            </div>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => void toggleFavorite(productDetailState.data.id)}
                className={
                  isFavorite
                    ? 'rounded-2xl border border-rose-500/40 bg-rose-500/20 px-6 py-3 text-sm font-semibold text-rose-300 hover:bg-rose-500/30'
                    : 'rounded-2xl bg-[#38A7F0] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(56,167,240,0.28)] hover:bg-[#4DB4F5]'
                }
              >
                {isFavorite ? 'Убрать из избранного ♥' : 'Добавить в избранное ♡'}
              </button>
            ) : (
              <Link
                to="/login"
                className="rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-[#0D0E12] hover:bg-slate-200"
              >
                Войдите, чтобы добавить в избранное →
              </Link>
            )}
          </div>
        </article>
      )}
    </section>
  );
}
