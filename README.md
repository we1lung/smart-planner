# Smart Task Planner

AI-планировщик целей: пользователь вводит цель в свободной форме, а AI (Google Gemini) автоматически разбивает её на конкретные подзадачи с датами выполнения.

🔗 **Live-демо:** https://smart-planner-fawn.vercel.app
🔗 **Backend API (Swagger):** https://smart-planner-api-r8bs.onrender.com/docs

> Backend на бесплатном тарифе Render засыпает после простоя — первый запрос может занять 30–60 секунд.

## Стек

**Backend**
- Python 3.12 + FastAPI
- SQLAlchemy 2.0 + PostgreSQL (в проде) / SQLite (локально)
- JWT-авторизация (python-jose) + bcrypt (passlib) для хеширования паролей
- Google Gemini API (google-genai) — декомпозиция целей на подзадачи

**Frontend**
- Next.js 16 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- UI сгенерирован через v0.dev, подключён к собственному API

**Инфраструктура**
- Backend → Render.com (Web Service + managed PostgreSQL)
- Frontend → Vercel

## Архитектура

```
Пользователь → Frontend (Next.js, Vercel)
                    ↓ REST + JWT
              Backend (FastAPI, Render)
                    ↓                    ↓
              PostgreSQL           Gemini API
              (цели, задачи,       (декомпозиция
               пользователи)        целей на подзадачи)
```

## Функциональность

- Регистрация и вход (JWT)
- Создание цели → автоматическая генерация 4–8 подзадач с датами через Gemini
- Список целей с прогрессом выполнения
- Отметка подзадач выполненными
- Удаление целей и подзадач

## Запуск локально

### Backend

```bash
cd smart-planner
python -m venv venv
venv\Scripts\Activate.ps1      # Windows
pip install -r requirements.txt
```

Создать `.env` в корне проекта:
```
SECRET_KEY=случайная_строка_32+_символа
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
GEMINI_API_KEY=твой_ключ_gemini
```

Запуск:
```bash
uvicorn app.main:app --reload
```
API будет доступен на `http://127.0.0.1:8000`, документация — на `/docs`.

### Frontend

```bash
cd frontend
pnpm install
```

Создать `frontend/.env.local`:
```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Запуск:
```bash
pnpm dev
```
Приложение будет доступно на `http://localhost:3000`.

## Известные ограничения MVP

- Бесплатный tier Render "засыпает" при простое — первый запрос после паузы медленный
- Нет восстановления пароля
- Нет пагинации списка целей (не критично при малом количестве данных)

## Структура репозитория

```
smart-planner/
├── app/                 # FastAPI backend
│   ├── main.py          # роуты
│   ├── models.py        # SQLAlchemy модели
│   ├── schemas.py       # Pydantic схемы
│   ├── database.py      # подключение к БД
│   ├── auth.py          # JWT + хеширование паролей
│   └── ai.py            # интеграция с Gemini API
├── frontend/             # Next.js frontend
│   ├── app/
│   ├── components/
│   └── lib/              # api.ts — слой работы с backend
├── requirements.txt
├── runtime.txt
├── PROMPTS.md
└── README.md
```
