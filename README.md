# КТ 6 — Финальный проект: TechStore (React + TypeScript + FastAPI)

## Функциональность
- **Роутинг (React Router):** 7 маршрутов (`/`, `/products`, `/products/:id`, `/favorites`, `/profile`, `/login`, `*` — 404), защищённые маршруты `PrivateRoute` с возвратом после входа.
- **API и состояние:** типизированный Axios-клиент + FastAPI-бэкенд (CORS, Pydantic v2), паттерн `loading / error / data` (discriminated union), два Zustand-хранилища (`useAuthStore` и `useProductStore`).
- **Авторизация:** JWT `access` + `refresh` токены, Axios request/response interceptors (автообновление токена при 401), восстановление сессии после F5, корректный выход.
- **Стилизация:** единый стиль на Tailwind CSS.

## Демо-учётные данные
- Email: `student@example.com`
- Пароль: `password123`

## Запуск бэкенда (FastAPI)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Запуск фронтенда (Vite + React)
```bash
npm install
npm run dev
```
Откройте `http://localhost:5173`.
