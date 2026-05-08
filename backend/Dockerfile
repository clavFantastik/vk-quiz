FROM node:20 AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install --no-audit
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache openssl
COPY package*.json ./
RUN npm install --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY prisma ./prisma
COPY prisma.config.ts ./prisma.config.ts
RUN mkdir -p uploads/images
EXPOSE 3001
CMD ["sh", "-c", "npx prisma db push && node dist/main"]
