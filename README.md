EduCollab Monorepo
==================

Современная платформа для учебных коллабораций с акцентом на премиальный UX в стиле Apple.

Структура
---------
- `apps/frontend` — Vue 3 + Vite SPA с Tailwind дизайн-системой.
- `apps/backend` — NestJS API с Prisma и MySQL.
- `apps/worker` — BullMQ воркер для фоновых задач и уведомлений.
- `packages/ui` — общие UI-компоненты.
- `packages/config` — централизованная валидация конфигурации.
- `packages/api-types` — разделяемые типы и DTO для клиент/сервер взаимодействия.
- `docs` — проектная документация.
- `infra` — инфраструктурные конфиги (Nginx и т.д.).

Начало работы
-------------
1. Установить pnpm: `corepack enable && corepack prepare pnpm@8.10.0 --activate`.
2. Установить зависимости: `pnpm install`.
3. Создать `.env.local` на основе документации (см. `docs/project-plan.md` и `docs/tech-stack.md`).
4. Запустить сервисы локально: `pnpm dev` (использует turborepo).

Docker окружение
----------------
- `docker-compose up --build` — поднимает фронтенд, бэкенд, воркер, MySQL, Redis, MinIO, PhpMyAdmin и Nginx.
- Настройки Nginx: `infra/nginx/default.conf`.

Скрипты
-------
- `pnpm dev` — параллельный dev сервер для всех приложений.
- `pnpm build` — сборка всех пакетов.
- `pnpm lint` — ESLint для всего монорепо.
- `pnpm test` — тесты (Vitest/Jest).
- `pnpm --dir apps/backend test:e2e` — e2e-тесты API.

REST API (черновик)
-------------------
- `POST /api/auth/register` — регистрация и выдача access/refresh токенов.
- `POST /api/auth/login` — авторизация по email/паролю.
- `POST /api/auth/refresh` — обновление пары токенов.
- `POST /api/auth/logout` — отзыв refresh токена.
- `GET /api/users/me` — получение профиля текущего пользователя.
- `GET /api/health` — health-check сервиса.

Дальнейшие шаги
---------------
- Подключить фронтенд к auth API (хранение access/refresh, обновление сессии).
- Спроектировать ER диаграмму и миграции Prisma (проекты, команды, прогресс).
- Нарастить UI-компоненты и темизацию.
- Подключить GitHub Actions и мониторинг.

