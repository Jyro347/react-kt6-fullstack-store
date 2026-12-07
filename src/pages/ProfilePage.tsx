import { useState, type FormEvent } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useProductStore } from '../store/useProductStore';

export function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const createProduct = useProductStore((s) => s.createProduct);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Периферия');
  const [price, setPrice] = useState('7990');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    setIsError(false);

    const trimmedTitle = title.trim();
    const trimmedCategory = category.trim();
    const trimmedDesc = description.trim();
    const numericPrice = Number(price);

    if (trimmedTitle.length < 2 || trimmedCategory.length < 2 || trimmedDesc.length < 5) {
      setIsError(true);
      setMessage('Заполните название (от 2 симв.), категорию и описание (от 5 симв.).');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setIsError(true);
      setMessage('Цена должна быть больше 0.');
      return;
    }

    setSubmitting(true);
    const result = await createProduct({
      title: trimmedTitle,
      category: trimmedCategory,
      price: numericPrice,
      rating: 4.9,
      in_stock: true,
      description: trimmedDesc,
    });

    setSubmitting(false);
    if (result.ok) {
      setTitle('');
      setDescription('');
      setIsError(false);
      setMessage('Товар успешно добавлен в каталог через защищённый POST /api/products.');
    } else {
      setIsError(true);
      setMessage(result.error ?? 'Ошибка при создании товара.');
    }
  };

  return (
    <section className="space-y-6">
      <div className="rounded-[20px] border border-white/[0.07] bg-[#16181F] p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7D8291]">
          PRIVATE ROUTE · ПРОФИЛЬ
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-white">Личный кабинет</h1>
        <div className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-xl border border-white/[0.06] bg-[#0D0E12] p-3.5">
            <span className="block text-[11px] uppercase tracking-wider text-[#7D8291]">Имя</span>
            <strong className="mt-1 block text-white">{user?.name}</strong>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#0D0E12] p-3.5">
            <span className="block text-[11px] uppercase tracking-wider text-[#7D8291]">Email</span>
            <strong className="mt-1 block text-white">{user?.email}</strong>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#0D0E12] p-3.5">
            <span className="block text-[11px] uppercase tracking-wider text-[#7D8291]">Роль</span>
            <strong className="mt-1 block text-[#38A7F0]">{user?.role}</strong>
          </div>
        </div>
      </div>

      <div className="rounded-[20px] border border-white/[0.07] bg-[#16181F] p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7D8291]">
          POST /API/PRODUCTS
        </p>
        <h2 className="mt-1 text-lg font-bold text-white">Добавить новый товар</h2>
        <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Название товара"
            required
            minLength={2}
            className="rounded-xl border border-white/[0.08] bg-[#0D0E12] px-4 py-2.5 text-sm text-white placeholder-[#7D8291] focus:border-[#38A7F0] focus:outline-none"
          />
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Категория"
            required
            className="rounded-xl border border-white/[0.08] bg-[#0D0E12] px-4 py-2.5 text-sm text-white placeholder-[#7D8291] focus:border-[#38A7F0] focus:outline-none"
          />
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Цена (₽)"
            required
            min={1}
            className="rounded-xl border border-white/[0.08] bg-[#0D0E12] px-4 py-2.5 text-sm text-white placeholder-[#7D8291] focus:border-[#38A7F0] focus:outline-none"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Описание товара (от 5 символов)"
            required
            minLength={5}
            className="rounded-xl border border-white/[0.08] bg-[#0D0E12] px-4 py-2.5 text-sm text-white placeholder-[#7D8291] focus:border-[#38A7F0] focus:outline-none"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-[#0D0E12] hover:bg-slate-200 disabled:opacity-60"
            >
              {submitting ? 'Сохранение...' : 'Добавить товар →'}
            </button>
          </div>
        </form>
        {message && (
          <p className={isError ? 'mt-3 text-sm text-rose-400' : 'mt-3 text-sm text-[#38A7F0]'}>
            {message}
          </p>
        )}
      </div>
    </section>
  );
}
