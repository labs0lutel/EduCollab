FROM node:20-alpine AS base
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@8.10.0 --activate

COPY package.json pnpm-workspace.yaml turbo.json .npmrc ./
COPY apps/worker/package.json apps/worker/
COPY packages/config/package.json packages/config/

RUN pnpm install --recursive --shared-workspace-lockfile=false

FROM base AS build
COPY . .
RUN pnpm --filter @educollab/worker build

FROM node:20-alpine AS runner
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@8.10.0 --activate

COPY package.json pnpm-workspace.yaml .npmrc ./
COPY apps/worker/package.json apps/worker/
RUN pnpm install --prod --filter @educollab/worker...

COPY --from=build /app/apps/worker/dist ./apps/worker/dist

ENV NODE_ENV=production

CMD ["pnpm", "--dir", "apps/worker", "start"]

