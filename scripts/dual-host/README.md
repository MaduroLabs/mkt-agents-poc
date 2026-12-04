# Dual-host preparation tooling

This directory contains the reusable, dependency-light preparation tooling recovered from the offline bundle work. It supports only the native target roles `mac-arm64` and `ubuntu-x64`; each command derives or checks the actual host rather than accepting an arbitrary platform claim.

The pinned baseline is Node `24.22.3`, pnpm `12.16.1`, and OpenClaw `2026.11.10`. The Python manifest generator intentionally requires PyYAML `5.4.1` and uses `yaml.safe_load_all` for the pnpm lockfile's two YAML documents. Missing parser support is a fail-closed `BLOCKED` result; no replacement parser or network installation is attempted.

The normal preparation flow is:

```sh
python3 scripts/dual-host/generate-offline-dependency-manifest.py \
  --source-commit "$(git rev-parse HEAD)" --branch "$(git branch --show-current)"

node scripts/dual-host/create-offline-dependency-bundle.mjs --stage \
  --source /approved/external/pnpm-store \
  --output /approved/external/new-bundle \
  --manifest .poc-local/offline-dependency-bundle/offline-dependency-bundle-manifest.json \
  --artifact-index /approved/external/artifact-index.json \
  --source-commit "$(git rev-parse HEAD)" --branch "$(git branch --show-current)"

node scripts/dual-host/verify-import-offline-dependency-bundle.mjs \
  --manifest /approved/external/new-bundle/bundle-manifest.json \
  --payload /approved/external/new-bundle/payload \
  --host-role ubuntu-x64
```

Bundle staging and import remain explicitly authorized operations. They require `OFFLINE_BUNDLE_CREATE_AUTHORIZED=1` and `OFFLINE_BUNDLE_IMPORT_AUTHORIZED=1` respectively; hydration additionally requires `OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED=1`, a disposable isolated checkout, `--ignore-scripts`, and exact Node/pnpm pins. No command in this directory reads credentials or personal profiles.

The generator requires the supplied commit to equal the checkout HEAD and refuses uncommitted `package.json` or `pnpm-lock.yaml` changes. Manifests bind the repository commit, package and lockfile SHA-256 values, and the generator source hash. They record lockfile package-integrity metadata, target OS/CPU/libc constraints, and artifact-index provenance. A staged bundle must include a verified artifact index whose entries bind package locators and lockfile integrity to payload bytes. Missing, malformed, corrupted, incompatible, stale, or unproven artifacts fail closed.

`check-readiness.mjs` writes an ignored host observation. It does not promote a host to READY from script presence, a generated manifest, synthetic fixtures, or historical evidence. The durable reviewed record is [`docs/poc/dual-host-readiness.json`](../../docs/poc/dual-host-readiness.json); it tracks Mac and Ubuntu independently and is updated only from host-bound evidence.

Generated manifests, bundle payloads, package stores, archives, toolchains, credentials, machine configuration, and raw evidence remain under ignored local paths. Do not force-add `.poc-local`.
