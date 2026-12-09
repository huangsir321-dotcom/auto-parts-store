# 汽配独立站生产镜像：多阶段构建，最终镜像只带运行所需文件
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
# 只复制运行必需内容；data/ 与 public/uploads/ 运行时用数据卷持久化（见 docker-compose.yml）
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/data ./data
COPY --from=builder /app/next.config.mjs ./next.config.mjs
RUN mkdir -p data public/uploads && chown -R node:node /app
USER node
EXPOSE 3000
CMD ["npm", "start"]
