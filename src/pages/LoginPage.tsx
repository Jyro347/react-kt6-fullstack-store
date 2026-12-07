import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate, type Location } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

interface LocationState {
  from?: Location;
}

export function LoginPage() {
  const [email, setEmail] = useState('student@example.com');
  const [password, setPassword] = useState('password123');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { login, error, isAuthenticated, isInitializing } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as LocationState | null;
  const redirectTo = state?.from?.pathname ?? '/favorites';

  if (!isInitializing && isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    if (!email.includes('@')) {
      setValidationError('Введите корректный email.');
      return;
    }
    if (password.length < 6) {
      setValidationError('Пароль должен содержать минимум 6 символов.');
      return;
    }

    setSubmitting(true);
    const ok = await login(email, password);
    setSubmitting(false);
    if (ok) {
      navigate(redirectTo, { replace: true });
    }
  };

  return (
    <section className="mx-auto max-w-md py-6">
      <div className="rounded-[20px] border border-white/[0.07] bg-[#16181F] p-7">
        <div className="mx-auto mb-3 grid h-14 w-14 place-items-center drop-shadow-[0_0_16px_rgba(147,197,253,0.55)]">
          <svg width="48" height="48" viewBox="0 0 64 64" fill="none">
            <path
              d="M18 52V28a14 14 0 1 1 28 0v24"
              stroke="#E2EEFF"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7D8291]">
            NEXORA · АВТОРИЗАЦИЯ
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-white">Вход в аккаунт</h1>
          <p className="mt-1.5 text-xs text-[#7D8291]">
            Демо: <code className="text-[#38A7F0]">student@example.com</code> /{' '}
            <code className="text-[#38A7F0]">password123</code>
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/[0.08] bg-[#0D0E12] px-4 py-2.5 text-sm text-white focus:border-[#38A7F0] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/[0.08] bg-[#0D0E12] px-4 py-2.5 text-sm text-white focus:border-[#38A7F0] focus:outline-none"
              required
            />
          </div>

          {(validationError || error) && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-300">
              {validationError ?? error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl bg-white py-3 text-sm font-semibold text-[#0D0E12] hover:bg-slate-200 disabled:opacity-60"
          >
            {submitting ? 'Выполняется вход...' : 'Войти →'}
          </button>
        </form>
      </div>
    </section>
  );
}
