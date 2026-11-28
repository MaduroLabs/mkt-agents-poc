# MKT Agents PoC

This private repository is the disposable, evidence-first validation workspace for MKT Agents. The current local branch is the approved bootstrap scope only. It is not the production application and it does not select a production architecture or technology stack.

## Approved baseline

- Project Knowledge v1.2 / PRD v0.3.
- G1 v1.0, Checkpoint Approved.
- P0 v1.0, Planning Checkpoint Approved; SHA-256 is recorded in `docs/poc/environment.md` and checked by `check:knowledge`.
- Hard Budget Validation Gate remains OPEN; UB-01–08 remain unresolved.
- EXP-01 is held until Bootstrap Review and an explicit checkpoint release. No experiment is run by the default commands.
- The eight `docs/knowledge/00–07` files and the approved P0 plan are immutable inputs.

## Reproducible local setup

The verified host uses the existing version-manager installation at the absolute path below. It is selected explicitly for each shell; it does not replace the global/system Node installation. On another host, resolve the same exact Node patch through an existing safe version manager and verify the resulting executable before running commands.

```sh
export NODE24_BIN="/Users/maduro/.nvm/versions/node/v24.22.3/bin"
export PNPM_BIN="/Users/maduro/.nvm/versions/node/v22.23.2/bin/pnpm"
export PATH="$NODE24_BIN:/Users/maduro/.nvm/versions/node/v22.23.2/bin:$PATH"

test "$(node --version)" = "v24.22.3"
test "$(cd /private/tmp && "$NODE24_BIN/node" "$PNPM_BIN" --version)" = "12.16.1"
```

The `PNPM_BIN` path is the existing pnpm shim; with `NODE24_BIN` first in `PATH`, its runtime is Node 24. Do not use Node 22 as the project runtime. If the observed paths differ, stop and replace them only after verifying the exact patch, architecture and executable checksum.

## Safe bootstrap checks

These commands are deterministic and local. They do not start OpenClaw, access credentials, call providers, use AI, or access the network.

```sh
node --test
node scripts/check-knowledge.mjs
```

These zero-write commands use only Node's built-in `node:test`; `check-knowledge` verifies the approved plan hash and all eight knowledge-file hashes. The equivalent package scripts are available as `test` and `check:knowledge`; pnpm 12.16.1 may materialize manager-only metadata in a lockfile even with no project dependencies, so bootstrap does not track that generated file. There is intentionally no `test:exp01` command yet. EXP-01 requires its own released checkpoint and explicit integration command.

The explicit pnpm runtime check above executes the existing shim with the selected Node 24 executable; it does not resolve packages or start a service.

## Boundaries

Bootstrap may maintain documentation, metadata, deterministic checks and this local toolchain record. It must not edit the eight knowledge files or approved plan, install OpenClaw/SDK packages, start a Gateway or Ollama, run inference, access profiles or credentials, call providers, publish to Facebook, create production code, choose architecture, or create a database/UI/auth/sync/installer/CI system.

Keep local toolchains, raw logs, temporary files, credentials and unreviewed evidence under ignored paths such as `.poc-local/`. Do not commit tokens, device keys, raw logs, user profiles or generated runtime state. Bootstrap changes are reviewable on `poc/bootstrap`; do not merge or begin EXP-01 before Bootstrap PR Review and explicit checkpoint release.

## Workflow

Work is scoped to `poc/bootstrap` and later explicitly released experiment branches. Do not commit, push, create a PR or merge unless separately authorized. Stop at Pending Bootstrap Review; do not begin EXP-01 Checkpoint A automatically.
