FROM node:22.18.0-alpine

WORKDIR /app
ENV NODE_ENV=production

COPY package.json ./
COPY package-lock.json ./

RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src

RUN addgroup -S nodeapp && adduser -S nodeapp -G nodeapp && chown -R nodeapp:nodeapp /app
USER nodeapp

EXPOSE 8080

CMD ["node", "src/app.js"]