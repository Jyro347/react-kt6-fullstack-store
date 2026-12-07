import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useProductStore } from '../store/useProductStore';

export function Navbar() {
  const { isAuthenticated, isInitializing, user, logout } = useAuthStore();
  const { favoritesState, resetFavorites } = useProductStore();
  const navigate = useNavigate();

  const favCount = favoritesState.status === 'success' ? favoritesState.data.length : 0;

  const handleLogout = () => {
    logout();
    resetFavorites();
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? 'flex items-center gap-3 rounded-xl bg-[#252730] px-3.5 py-2.5 text-sm font-semibold text-white transition'
      : 'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#7D8291] transition hover:bg-white/[0.04] hover:text-white';

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-b border-white/[0.07] bg-[#111217] p-4 md:sticky md:top-0 md:h-screen md:w-60 md:border-b-0 md:border-r md:p-5">
      <div>
        <NavLink
          to="/"
          className="mb-6 flex items-center gap-2 px-2.5 py-1 text-base font-bold tracking-[0.22em] text-white"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M6 20V11a6 6 0 1 1 12 0v9"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
          <span>NEXORA</span>
        </NavLink>

        <nav className="flex flex-col gap-1.5">
          <NavLink to="/" end className={navLinkClass}>
            <span>⌂</span>
            <span>Главная</span>
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            <span>◫</span>
            <span>Каталог</span>
          </NavLink>
          <NavLink to="/favorites" className={navLinkClass}>
            <span>♥</span>
            <span>
              Избранное {isAuthenticated && favCount > 0 ? `(${favCount})` : ''}
            </span>
          </NavLink>
          <NavLink to="/profile" className={navLinkClass}>
            <span>◎</span>
            <span>Профиль</span>
          </NavLink>
        </nav>
      </div>

      <div className="mt-6 flex flex-col gap-2.5">
        <div className="flex items-center gap-2.5 rounded-2xl border border-white/[0.07] bg-[#16181F] p-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.05] text-sm text-white">
            {isAuthenticated ? '★' : '⚡'}
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-white">
              {isAuthenticated ? user?.name : 'FastAPI + React'}
            </div>
            <div className="text-[11px] font-medium text-emerald-400">
              {isAuthenticated ? '✦ Авторизован' : '✦ Рекомендуем'}
            </div>
          </div>
        </div>

        {isInitializing ? (
          <div className="w-full rounded-2xl border border-white/[0.07] bg-[#16181F] px-4 py-2.5 text-center text-xs font-medium text-[#7D8291]">
            Проверка сессии...
          </div>
        ) : isAuthenticated ? (
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-2xl bg-[#38A7F0] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(56,167,240,0.28)] transition hover:bg-[#4DB4F5]"
          >
            Выйти из аккаунта
          </button>
        ) : (
          <NavLink
            to="/login"
            className="block w-full rounded-2xl bg-[#38A7F0] px-4 py-2.5 text-center text-sm font-semibold text-white shadow-[0_8px_28px_rgba(56,167,240,0.28)] transition hover:bg-[#4DB4F5]"
          >
            Войти в кабинет →
          </NavLink>
        )}

        <p className="text-center text-[11px] text-[#5C6170]">КТ6 · Fullstack Tailwind</p>
      </div>
    </aside>
  );
}
