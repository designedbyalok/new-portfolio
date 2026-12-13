# Guesswork — single Bun process serving the static client, REST API and WebSockets.
FROM oven/bun:1.3-slim
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY package.json ./
# DialKit is a dev-only tuning panel; production installs skip devDependencies.
RUN bun install --production --no-save
COPY server.ts ./
COPY src ./src
COPY data ./data
COPY public ./public
EXPOSE 8080
CMD ["bun", "run", "server.ts"]
