FROM node:22-bookworm-slim@sha256:e9f565d32859f0cbfb52125eafe8be39390f24dac302dc3cdf566e8ba3ab21ee AS test
WORKDIR /work
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN --network=none npm run build

FROM test AS prod-deps
RUN --network=none npm prune --omit=dev --offline --no-audit --no-fund

FROM node:22-bookworm-slim@sha256:e9f565d32859f0cbfb52125eafe8be39390f24dac302dc3cdf566e8ba3ab21ee
WORKDIR /app
COPY --from=prod-deps /work/package.json ./
COPY --from=prod-deps /work/node_modules ./node_modules
COPY --from=test /work/dist ./dist
USER node
ENTRYPOINT ["node", "/app/dist/cli.js"]
CMD ["--help"]
