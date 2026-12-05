# Dual-host preparation tooling

This directory contains the reusable, dependency-light preparation tooling recovered from the offline bundle work. It supports only the native target roles `mac-arm64` and `ubuntu-x64`; each command derives or checks the actual host rather than accepting an arbitrary platform claim.

The pinned baseline is Node `24.22.3`, pnpm `12.16.1`, and OpenClaw `2026.11.10`. The Python manifest generator intentionally requires PyYAML `5.4.1` and uses `yaml.safe_load_all` for the pnpm lockfile's two YAML documents. Missing parser support is a fail-closed `BLOCKED` result; no replacement parser or network installation is attempted.

The normal preparation flow is:

```sh
python3 scripts/dual-host/generate-offline-dependency-manifest.py \
  --source-commit "$(git rev-parse HEAD)" --branch "$(git branch --show-current)"

# On the target-platform cache host, records.json must be produced from the
# reviewed package-artifact inventory. Each entry maps one target-required
# lockfile locator to one regular package archive in artifact-source/.
node scripts/dual-host/generate-artifact-index.mjs \
  --manifest .poc-local/offline-dependency-bundle/offline-dependency-bundle-manifest.json \
  --source /approved/external/artifact-source \
  --records /approved/external/artifact-records.json \
  --output /approved/external/artifact-index.json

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

The actual Linux amd64 store flow runs inside the authorized Linux x86-64
producer container. It first populates a disposable store with supported pnpm
using the pinned lockfile and `--ignore-scripts`, then executes a clean
`--offline --frozen-lockfile --ignore-scripts` install and public SDK import
proof before packaging the complete `v11` content-addressable store:

```sh
python3 scripts/dual-host/generate-offline-dependency-manifest.py \
  --allow-emulated-linux-amd64 \
  --source-commit "$(git rev-parse HEAD)" --branch "$(git branch --show-current)"

node scripts/dual-host/provision-linux-amd64-offline-bundle.mjs \
  --workspace /isolated/source-checkout \
  --store /isolated/pnpm-store \
  --metadata-cache /isolated/pnpm-cache \
  --manifest /isolated/manifest.json \
  --output /isolated/linux-amd64-bundle \
  --source-commit "$(git rev-parse HEAD)" \
  --branch "$(git branch --show-current)" \
  --population-mode authorized-registry
```

The separate target container verifies `SHA256SUMS`, rejects unsafe archive
paths, extracts a new store and the pinned pnpm v12 metadata cache, proves
network denial, and runs the real offline install and public-import tests:

```sh
node scripts/dual-host/verify-linux-amd64-offline-bundle.mjs \
  --expected-manifest-sha256 "<independently supplied bundle-manifest.json SHA-256>" \
  --bundle /isolated/linux-amd64-bundle \
  --workspace /isolated/clean-target-checkout \
  --store /isolated/new-store \
  --cache-dir /isolated/new-pnpm-cache \
  --network-mode none \
  --source-commit "$(git rev-parse HEAD)" \
  --run-deterministic-tests \
  --proof-output /isolated/linux-offline-install-proof.json
```

Bundle staging and archive verification/import remain explicitly authorized operations. The actual store producer and verifier additionally require `OFFLINE_BUNDLE_CREATE_AUTHORIZED=1` or `OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED=1`, exact Node/pnpm pins, an isolated workspace, a separate pnpm metadata-cache destination and the real executed offline-install proof. The direct Linux verifier independently observes the kernel network namespace: no active non-loopback interface, no IPv4 route and no non-loopback IPv6 route. `--network-mode none`, an environment label or a failed registry request cannot substitute for that boundary. The direct verifier also requires a Git checkout whose root and exact HEAD are observed successfully and whose tracked, untracked and ignored source state is clean, excluding only `.poc-offline-hydration-isolated`. The caller must supply the manifest digest; the verifier binds both archive SHA-256 values and byte sizes to the verified manifest and rejects symlinks, special tar entry types, traversal and duplicate entries before extraction. No command in this directory reads credentials or personal profiles.

The generator requires the supplied commit to equal the checkout HEAD and refuses uncommitted `package.json` or `pnpm-lock.yaml` changes. Manifests bind the repository commit, package and lockfile SHA-256 values, and the generator source hash. They record lockfile package-integrity metadata, target OS/CPU/libc constraints, and artifact-index provenance. A staged bundle must include a verified artifact index whose entries bind package locators and lockfile integrity to payload bytes. Missing, malformed, corrupted, incompatible, stale, or unproven artifacts fail closed.

`generate-artifact-index.mjs` is the artifact-index producer. Its records file has schema `EXP-01B-artifact-source-records`, `artifactSourceKind: "package-archives"`, `targetHostRole`, the manifest `lockfileSha256`, and one `{locator,path}` entry for every target-required package. The source directory must contain exactly those regular package archives; the producer recomputes the lockfile's SRI digest and SHA-256 for every file. A `VERIFIED` label without those recomputed checks is rejected by staging and import. Do not use a macOS `node_modules` tree as a Linux artifact source.

The archive index is not a pnpm content-addressable store proof. Archive-only staging records `artifactProvenance: "VERIFIED_PACKAGE_ARCHIVES"` and `storeCompatibility.status: "NOT_VERIFIED"`; the hydration wrapper rejects that class. The Linux producer records `artifactClass: "PNPM_CONTENT_ADDRESSABLE_STORE"` only after the real clean offline install, public SDK imports, store status and pnpm metadata-cache proof pass. The separate verifier independently checks both archives and inventories, the observed kernel isolation boundary, network denial, frozen offline installation and imports before reporting hydration success. Its result separates `bundleProducer.sourceCommit` from `testedTarget.sourceCommit`; compatibility hashes permit reuse across compatible commits while target execution remains bound to the exact tested checkout. Emulated Linux amd64 evidence qualifies bundle preparation and scoped installation only; native Ubuntu readiness remains `PENDING`.

The records file is intentionally explicit and reviewable:

```json
{
  "schemaVersion": 1,
  "recordType": "EXP-01B-artifact-source-records",
  "artifactSourceKind": "package-archives",
  "targetHostRole": "ubuntu-x64",
  "lockfileSha256": "<sha256 of the pinned pnpm-lock.yaml>",
  "entries": [{"locator": "<lockfile locator>", "path": "<relative package archive>"}]
}
```

`check-readiness.mjs` writes an ignored host observation. It does not promote a host to READY from script presence, a generated manifest, synthetic fixtures, historical evidence, emulated-container evidence or a dimension status label alone. A READY dimension requires an approved actual-host evidence producer plus a record bound to the current platform, Node and pnpm observations, branch, local and remote HEAD, package and lockfile hashes, generator hash, and a complete manifest inventory whose package integrity records match the pinned lockfile. Its dimension proof must record a successful command, exit code zero, at least one positive control, and existing evidence files whose SHA-256 values match the current checkout. Dependency proof additionally requires an existing installed-tree path and frozen offline-install proof; runtime proof requires isolation and cleanup proof. The Linux amd64 bundle evidence in this increment is scoped emulated evidence; native Ubuntu readiness remains `PENDING`. Missing or unverifiable proof remains `PENDING`.

The manifest's `platformSelection.targetArtifactInventory` is derived from every target-compatible lockfile package plus optional snapshot markers and platform-constrained/excluded locator sets. A staged artifact index must contain one unique verified entry for every required target locator, and the source payload must contain no unindexed file. A valid checksum or a partial artifact index therefore cannot produce an installable-bundle `PASS`.

The original bundle source revision is recorded separately from `dependencyCompatibility` (package/lockfile hashes and graph identity). Import may reuse a bundle at a different commit only when those compatibility hashes match; actual runtime/test evidence must still bind to the exact current repository commit and tooling hashes. The bundle source commit is provenance, not a readiness claim.

Generated manifests, bundle payloads, package stores, archives, toolchains, credentials, machine configuration, and raw evidence remain under ignored local paths. Do not force-add `.poc-local`.
