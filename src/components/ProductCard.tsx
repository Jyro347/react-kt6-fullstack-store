import { Link } from 'react-router-dom';
import type { Product } from '../types/models';

interface ProductCardProps {
  product: Product;
  featured?: boolean;
  isFavorite: boolean;
  canFavorite: boolean;
  onToggleFavorite: (id: number) => void;
}

export function ProductCard({
  product,
  featured = false,
  isFavorite,
  canFavorite,
  onToggleFavorite,
}: ProductCardProps) {
  return (
    <article
      className={
        featured
          ? 'flex flex-col justify-between rounded-[20px] border border-white bg-white p-5 text-[#0D0E12] shadow-xl'
          : 'flex flex-col justify-between rounded-[20px] border border-white/[0.07] bg-[#16181F] p-5 text-[#F5F7FA] transition hover:border-white/[0.15]'
      }
    >
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={
              featured
                ? 'rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-[#0D0E12]'
                : 'rounded-full bg-white/[0.07] px-2.5 py-1 text-[11px] font-semibold text-slate-300'
            }
          >
            {featured ? 'Популярно' : product.category}
          </span>
          {featured ? (
            <span className="grid h-5 w-5 place-items-center rounded-full bg-[#0D0E12] text-[11px] font-bold text-white">
              ✓
            </span>
          ) : (
            <span className="text-xs font-medium text-amber-400">★ {product.rating.toFixed(1)}</span>
          )}
        </div>

        <p
          className={
            featured
              ? 'text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500'
              : 'text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D8291]'
          }
        >
          {product.category}
        </p>

        <h3 className="mt-1.5 text-base font-bold leading-snug">{product.title}</h3>
        <p className="mt-2 text-2xl font-extrabold tracking-tight">
          {product.price.toLocaleString('ru-RU')} ₽
        </p>
        <p
          className={
            featured
              ? 'mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600'
              : 'mt-2 line-clamp-2 text-xs leading-relaxed text-[#7D8291]'
          }
        >
          {product.description}
        </p>
      </div>

      <div className="mt-5">
        <p
          className={
            product.in_stock
              ? featured
                ? 'mb-3 text-xs font-semibold text-emerald-600'
                : 'mb-3 text-xs font-semibold text-emerald-400'
              : 'mb-3 text-xs font-semibold text-rose-400'
          }
        >
          {product.in_stock ? '● В наличии' : '● Нет в наличии'}
        </p>

        <div className="flex items-center gap-2">
          <Link
            to={`/products/${product.id}`}
            className={
              featured
                ? 'flex-1 rounded-xl bg-[#38A7F0] px-3 py-2.5 text-center text-xs font-semibold text-white shadow-[0_8px_24px_rgba(56,167,240,0.3)] hover:bg-[#4DB4F5]'
                : 'flex-1 rounded-xl bg-white px-3 py-2.5 text-center text-xs font-semibold text-[#0D0E12] hover:bg-slate-200'
            }
          >
            Подробнее →
          </Link>
          {canFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(product.id)}
              className={
                isFavorite
                  ? 'rounded-xl border border-rose-500/40 bg-rose-500/20 px-3 py-2.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/30'
                  : featured
                    ? 'rounded-xl border border-slate-200 bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200'
                    : 'rounded-xl border border-white/[0.08] bg-white/[0.05] px-3 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.1]'
              }
              title={isFavorite ? 'Убрать из избранного' : 'В избранное'}
            >
              {isFavorite ? '♥' : '♡'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
