FROM node:20-alpine AS base
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@8.10.0 --activate

COPY package.json pnpm-workspace.yaml turbo.json .npmrc ./
COPY apps/frontend/package.json apps/frontend/
COPY packages/ui/package.json packages/ui/
COPY packages/config/package.json packages/config/
COPY packages/api-types/package.json packages/api-types/

RUN pnpm install --recursive --shared-workspace-lockfile=false

FROM base AS build
COPY . .
RUN pnpm --filter @educollab/frontend build

FROM node:20-alpine AS runner
WORKDIR /app

RUN npm install -g http-server

COPY --from=build /app/apps/frontend/dist ./dist
COPY apps/frontend/package.json ./

EXPOSE 4173
CMD ["http-server", "dist", "-p", "4173", "-a", "0.0.0.0"]

