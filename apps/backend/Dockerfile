FROM node:20-alpine AS base
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@8.10.0 --activate

COPY package.json pnpm-workspace.yaml turbo.json .npmrc ./
COPY apps/backend/package.json apps/backend/
COPY packages/config/package.json packages/config/
COPY packages/api-types/package.json packages/api-types/

RUN pnpm install --recursive --shared-workspace-lockfile=false

FROM base AS build
COPY . .
RUN pnpm --filter @educollab/backend build

FROM node:20-alpine AS runner
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@8.10.0 --activate

COPY package.json pnpm-workspace.yaml .npmrc ./
COPY apps/backend/package.json apps/backend/
COPY packages/config/package.json packages/config/
COPY packages/api-types/package.json packages/api-types/
RUN pnpm install --prod --filter @educollab/backend...

COPY --from=build /app/apps/backend/dist ./apps/backend/dist
COPY --from=build /app/apps/backend/prisma ./apps/backend/prisma

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000
CMD ["pnpm", "--dir", "apps/backend", "start"]

