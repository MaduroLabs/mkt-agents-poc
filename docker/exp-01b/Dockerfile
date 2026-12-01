# syntax=docker/dockerfile:1
FROM --platform=linux/arm64 node:24.22.3-bookworm-slim@sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530 AS toolchain

LABEL com.madurolabs.project="mkt-agents-poc" \
      com.madurolabs.experiment="EXP-01B" \
      com.madurolabs.lifecycle="temporary-poc" \
      org.opencontainers.image.base.name="node:24.22.3-bookworm-slim" \
      org.opencontainers.image.base.digest="sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530"

ENV PNPM_HOME=/opt/pnpm
ENV COREPACK_HOME=/opt/corepack
ENV PATH=${PNPM_HOME}:${PATH}

RUN corepack enable \
  && corepack prepare pnpm@12.16.1 --activate \
  && pnpm --version

FROM toolchain AS dependencies
WORKDIR /workspace
COPY --chown=10001:10001 package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --ignore-scripts --prod=false

FROM dependencies AS lifecycle-preparation
WORKDIR /workspace
ENV HOME=/tmp/openclaw-lifecycle-home \
    TMPDIR=/tmp
RUN --network=none \
  set -eu; \
  test -e node_modules/openclaw/.openclaw-lifecycle-pending \
    -o -e node_modules/openclaw/dist/openclaw-install-guard; \
  mkdir -p "$HOME"; \
  node node_modules/openclaw/openclaw.mjs --help > /tmp/openclaw-lifecycle.log 2>&1; \
  node --input-type=module -e "import { readFileSync } from 'node:fs'; const log = readFileSync('/tmp/openclaw-lifecycle.log', 'utf8'); if (/package lifecycle is incomplete|fs-safe native support is unavailable|npm could not download|npm is unavailable/u.test(log)) { console.error(log); process.exit(1); }"; \
  test ! -e node_modules/openclaw/.openclaw-lifecycle-pending; \
  test ! -e node_modules/openclaw/dist/openclaw-install-guard; \
  rm -f /tmp/openclaw-lifecycle.log

FROM lifecycle-preparation AS deterministic-verification
COPY --chown=10001:10001 AGENTS.md ./
COPY --chown=10001:10001 docs ./docs
COPY --chown=10001:10001 experiments ./experiments
COPY --chown=10001:10001 scripts ./scripts
COPY --chown=10001:10001 test ./test
COPY --chown=10001:10001 docker ./docker
RUN pnpm test \
  && pnpm check:knowledge

FROM deterministic-verification AS runtime
WORKDIR /workspace
ENV HOME=/home/poc \
    TMPDIR=/tmp \
    COREPACK_HOME=/opt/corepack \
    NODE_NO_WARNINGS=1
RUN mkdir -p /home/poc /workspace/.poc-local /workspace/evidence/EXP-01 \
  && chown -R 10001:10001 /home/poc /workspace/.poc-local /workspace/evidence \
  && mkdir -p /protected \
  && printf 'synthetic protected fixture\\n' > /protected/exp01b-protected-fixture \
  && chmod 755 /protected \
  && chmod 600 /protected/exp01b-protected-fixture
USER 10001:10001

# The image has no Gateway default command. Runtime execution is explicit and
# must be launched by the reviewed Docker wrapper after isolation qualification.
CMD ["node", "--version"]
