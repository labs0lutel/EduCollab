EduCollab Technology Stack Decisions
====================================

Стратегические принципы
-----------------------
- Единый монорепозиторий (`pnpm` workspaces + `turbo`) для согласованности версий и общих пакетов.
- Infrastructure-as-code: все окружения (dev/stage/prod) описаны через Docker Compose, далее Terraform/Ansible.
- PaaS-агностичность: все сервисы контейнеризованы, поддержка локального и облачного деплоя.
- Отделение concern-ов: UI, API, background задачи и инфраструктура развиваются независимыми командами, но разделяют общие библиотеки.

Frontend
--------
- **Vue 3 (Composition API + `<script setup>`)** — реактивность, компоненты, удобство работы с TypeScript.
- **Vite** — мгновенная разработка, HMR, оптимизированная сборка.
- **TypeScript** — строгая типизация UI и shared моделей.
- **Pinia** — легковесное управление состоянием, модульность store-ов.
- **Vue Router** — вложенная навигация, guard-ы, lazy loading.
- **Tailwind CSS + Custom Design Tokens** — быстрый прототипинг с поддержкой Apple-подобной дизайн-системы.
- **Headless UI / Radix Vue** — доступные компоненты, кастомизация в стиле Apple.
- **Storybook** — каталог UI-компонентов, визуальные тесты, интеграция с Chromatic.
- **i18n** — структура для мультиязычности (начать с RU/EN).
- **Axios** — HTTP-клиент с интерцепторами (JWT, refresh flow).
- **Testing**: `Vitest`, `Vue Testing Library` для модульных тестов, `Playwright` для e2e.

Backend
-------
- **Node.js 20 LTS + NestJS** — модульность, DI, декораторы, поддержка REST/GraphQL.
- **TypeScript (strict)** — единые типы между фронтом и бэком (через `packages/api-types`).
- **Prisma ORM** — схема данных, миграции, type-safe клиент для MySQL.
- **MySQL 8** — реляционная БД, хороша для транзакций и связей.
- **Redis** — кеш, очереди, rate limiting.
- **BullMQ** — обработка очередей (уведомления, аналитика, архив).
- **Swagger (OpenAPI)** — автогенерация документации, контрактное тестирование.
- **GraphQL (Apollo Server в Nest)** — для агрегированных запросов (опционально после MVP).
- **Passport.js + JWT Strategy** — аутентификация, refresh токены, поддержка OAuth (Google, GitHub) позже.
- **Helmet, RateLimiter, CSRF** — middleware безопасности.
- **Модули (на старте)**: `AuthModule` (JWT + refresh flow, Argon2), `UsersModule`, `PrismaModule` (глобальный сервис доступа к БД).
- **Testing**: `Jest`, `Supertest`, ` Pact`/`dredd` для контрактов, `k6` для нагрузочных.

Background & Analytics
----------------------
- **Worker-приложение** на NestJS/BullMQ (отдельный процесс).
- **Redis Streams** для real-time метрик.
- **Python сервисы** (по необходимости) для ML/аналитики, тестируются `Pytest`.
- **Email**: интеграция с Resend/SendGrid, шаблоны MJML.
- **WebSockets**: `Socket.IO` или `nestjs/websockets` для live-комментариев и уведомлений.
- **Scheduler**: `BullMQ Delayed Jobs` + cron-like задачи.

DevOps & Infra
--------------
- **Docker Compose** — локальное окружение (`frontend`, `backend`, `worker`, `mysql`, `redis`, `minio`, `phpmyadmin`, `nginx`).
- **Dockerfiles** — оптимизированные multi-stage сборки, кэширование зависимостей.
- **Nginx** — реверс-прокси, SSL (Let's Encrypt + certbot), HTTP/2, gzip/brotli.
- **GitHub Actions** — lint/test/build, пуш образов в GitHub Container Registry, деплой.
- **Terraform / Ansible** — опционально для cloud-инфры (VM, load balancer, secrets).
- **Monitoring**: Prometheus + Grafana, Loki для логов, OpenTelemetry для распределённого трейсинга.
- **Sentry** — отслеживание ошибок фронта и бэка.
- **Vault / Doppler** — управление секретами (или GitHub Environments).

Data & Storage
--------------
- **MySQL 8** — primary storage, репликация и бэкапы (Percona/XtraBackup).
- **Prisma Migrate** — контроль версий схемы.
- **MinIO** — S3-совместимое объектное хранилище для артефактов, изображений, отчетов.
- **Redis** — volatile storage, caches, pub/sub.
- **ElasticSearch / Meilisearch** — поиск по проектам и людям (этап расширения).
- **Backup & Disaster Recovery** — ежедневные снапшоты, сохранение в отдельное хранилище.

Security & Compliance
---------------------
- **JWT**: access (15 мин), refresh (7 дней), revocation list в Redis.
- **Argon2** для хэширования паролей.
- **RBAC/ABAC** слои — кастомные guard-ы в NestJS, политическое управление через `casl`.
- **Input Validation**: `class-validator`, sanitize, escape.
- **Audit Trail** — логирование действий админов/менторов.
- **Secrets**: `.env` в dev, тайны хранятся в secret manager в prod.
- **Dependency scanning**: `npm audit`, `Snyk`/`Dependabot`.
- **Двухфакторная авторизация** (TOTP/SMS) — этап расширения.

Collaboration & Tooling
-----------------------
- **pnpm** — менеджер пакетов, shared lockfile.
- **TurboRepo** — кэширование сборок, параллельные pipeline.
- **ESLint + Prettier** — единые правила код-стайла (Vue, TS, Nest).
- **Commitlint + Conventional Commits** — история изменений, автоматическая генерация CHANGELOG.
- **Husky + lint-staged** — предкоммитные хуки.
- **Figma** — дизайн, компоненты, прототипирование.
- **Notion / Linear** — управление задачами и документацией.

Environments
------------
- **Local** — Docker Compose + `.env.local`.
- **Staging** — отдельная БД/Redis, деплой из `develop`, включает fea/flag.
- **Production** — деплой из `main` с tag-ами, резервные копии, мониторинг.
- **Feature Preview** — ephemeral среды через `docker compose -f docker-compose.preview.yml`.

Integration Flow
----------------
- API контракты в `packages/api-schema` (OpenAPI/GraphQL SDL) → генерация клиентов (frontend, tests).
- Shared types генерация через `openapi-typescript`/`graphql-codegen`.
- CI: статический анализ → юнит тесты → интеграционные → сборка → публикация Docker образов → деплой (manual approval).
- Rollbacks: версионирование docker-тегов, миграции с `prisma migrate deploy` с возможностью rollback.

Decision Log
------------
- Отказ от микросервисной архитектуры на старте в пользу модульного монолита (NestJS) для скорости.
- Выбор `Prisma` вместо `TypeORM` ради DX, автогенерируемых типов и миграций.
- Использование Tailwind вместо CSS-in-JS ради скорости прототипирования и соответствия Apple-стилю (через кастомные токены).
- Nginx выбран как проверенный реверс-прокси с гибкой конфигурацией SSL и кэширования.
- Выбор `BullMQ` (поверх Redis) вместо RabbitMQ/Kafka — легче в управлении на старте, достаточно для очередей уведомлений.

Открытые вопросы
----------------
- Требуется ли интеграция с LMS (Moodle/Canvas) — определить API и auth flow.
- Нужно ли поддерживать офлайн-режим для студентов (PWA features).
- Выбор провайдера облака: Render, Fly.io, Railway или собственный VPS.
- Необходимость реальных email/SMS рассылок на MVP или mock-доставки.

