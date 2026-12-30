FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS builder
WORKDIR /app
COPY . .
RUN npm run build

FROM deps AS migrator
WORKDIR /app
ENV NODE_ENV=production
COPY package.json ./
COPY drizzle ./drizzle
COPY scripts/migrate.mjs scripts/seed.mjs scripts/seed-cms.mjs ./scripts/
COPY src/lib/bootstrap-data.json src/lib/permissions.json src/lib/cms-seed-data.json ./src/lib/
CMD ["npm", "run", "db:setup"]

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup -S nodejs && adduser -S nextjs -G nodejs \
    && mkdir -p /app/.data/uploads && chown -R nextjs:nodejs /app

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
