FROM oven/bun:1.3.1 AS bun

FROM node:22-bookworm-slim AS base
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates tini \
  && rm -rf /var/lib/apt/lists/*
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app
ENV TZ=Asia/Vientiane \
    NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package.json bun.lock ./
COPY prisma ./prisma
RUN bun install --frozen-lockfile

FROM deps AS build
ARG NEXT_PUBLIC_APP_NAME="HRMS Enterprise"
ARG NEXT_PUBLIC_APP_URL="http://localhost:3022"
ARG NEXT_PUBLIC_TIME_ZONE="Asia/Vientiane"
ENV NEXT_PUBLIC_APP_NAME=$NEXT_PUBLIC_APP_NAME \
    NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL \
    NEXT_PUBLIC_TIME_ZONE=$NEXT_PUBLIC_TIME_ZONE
COPY . .
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" AUTH_SECRET="build-only" bun run build

FROM base AS runner
ENV NODE_ENV=production
COPY --from=build /app /app
EXPOSE 3000
ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["node_modules/.bin/next", "start", "-p", "3000"]
