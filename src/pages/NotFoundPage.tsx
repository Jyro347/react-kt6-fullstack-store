import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="mx-auto max-w-md py-12 text-center">
      <div className="rounded-[20px] border border-white/[0.07] bg-[#16181F] p-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7D8291]">
          ОШИБКА МАРШРУТА
        </p>
        <p className="mt-2 text-5xl font-extrabold text-white">404</p>
        <h1 className="mt-2 text-xl font-bold text-white">Страница не найдена</h1>
        <p className="mt-2 text-sm text-[#7D8291]">
          Проверьте адрес или вернитесь на главную страницу.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block w-full rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#0D0E12] hover:bg-slate-200"
        >
          На главную →
        </Link>
      </div>
    </section>
  );
}
