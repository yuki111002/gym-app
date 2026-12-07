FROM node:22-slim AS frontend
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json vite.config.ts ./
COPY resources ./resources
COPY public ./public
RUN npm run build

FROM rust:1-bookworm AS backend
WORKDIR /app

COPY Cargo.toml Cargo.lock ./
# Pre-compile external dependencies in a cached layer before copying app source.
RUN mkdir -p src \
    && printf 'pub fn _stub() {}\n' > src/lib.rs \
    && printf 'fn main() {}\n' > src/main.rs \
    && cargo build --release --locked \
    && rm -rf src target/release/gym-app

COPY build.rs ./
COPY src ./src
COPY database ./database
RUN touch src/lib.rs src/main.rs && cargo build --release --locked

FROM debian:bookworm-slim AS runtime
WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY --from=backend /app/target/release/gym-app /app/gym-app
COPY --from=frontend /app/public /app/public
COPY --from=frontend /app/resources/views /app/resources/views

RUN mkdir -p /app/storage/app /app/storage/logs

ENV APP_ENV=production \
    HOST=0.0.0.0

EXPOSE 8000

CMD ["/app/gym-app"]
