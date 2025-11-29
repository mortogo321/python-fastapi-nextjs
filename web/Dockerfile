# syntax=docker/dockerfile:1

ARG IMAGE=node:lts-alpine
ARG ENV_FILE=development
ARG PORT=3000

# ================================
# Base - dependency layer
# ================================
FROM ${IMAGE} AS base

RUN apk add --no-cache curl libc6-compat openssl

WORKDIR /app

# Copy ONLY dependency files first for better caching
COPY web/package.json web/yarn.lock* ./

# Configure yarn and install dependencies with BuildKit cache mount
RUN --mount=type=cache,target=/root/.yarn \
    yarn config set registry https://registry.npmjs.org/ && \
    yarn config set network-timeout 600000 && \
    yarn install --frozen-lockfile --prefer-offline || yarn install --prefer-offline

# Copy source code (separate layer - changes frequently)
COPY web/ .

COPY docker/entrypoint-web.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

# ================================
# Build
# ================================
FROM base AS build

ARG ENV_FILE

WORKDIR /app

COPY web/.env.${ENV_FILE} .env

# Build with Next.js cache mount for faster rebuilds
RUN --mount=type=cache,target=/app/.next/cache \
    yarn build

# ================================
# Runner - minimal production image
# ================================
FROM ${IMAGE} AS runner

WORKDIR /app

# Copy built artifacts from build stage
COPY --from=build /app/.env .
COPY --from=build /app/.next ./.next
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json .
COPY --from=build /app/public ./public
COPY --from=build /usr/local/bin/entrypoint.sh /usr/local/bin/entrypoint.sh

# ================================
# Development
# ================================
FROM base AS development

ARG PORT
ENV PORT=$PORT
ENV NODE_ENV=development
ENV NEXT_TELEMETRY_DISABLED=1

EXPOSE ${PORT}

CMD ["/usr/local/bin/entrypoint.sh"]

# ================================
# Production
# ================================
FROM runner AS production

ARG PORT
ENV PORT=$PORT
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

EXPOSE ${PORT}

CMD ["/usr/local/bin/entrypoint.sh"]
