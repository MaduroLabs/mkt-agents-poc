# PR #2 — Runtime Foundation and Environment Tooling Preparation

## Delivery boundary

This PR prepares the Runtime Foundation and Environment Tooling. It does not
complete the EXP-01 experiment, does not qualify production behavior, and does
not execute X01-05–17.

Historical evidence and official dispositions are preserved:

- X01-01–04: `PASS` within accepted scope.
- X01-05: `BLOCKED` with six accepted authentication scenarios.
- X01-06–17: `NOT_RUN`.
- Hard Budget Validation Gate: `OPEN`.

## Included

- Pinned Mac dependency restoration with Node `v24.22.3` ARM64, pnpm
  `12.16.1`, and OpenClaw packages `2026.11.10`; dependency versions were not
  changed and lifecycle scripts were disabled.
- RV-DH-05 boundary: verified package archives are explicitly distinct from a
  usable pnpm content-addressable store. Archive-only staged bundles carry
  `storeCompatibility: NOT_VERIFIED`; actual bundle hydration is now
  unconditionally disabled in this foundation release. No authorization flag
  or self-declared `VERIFIED_OFFLINE_INSTALL` manifest can enable package
  installation.
- RV-DH-06 boundary: no approved actual-host evidence producer exists in this
  release. Synthetic, failed-observation and self-declared readiness claims
  remain `PENDING` or `BLOCKED`.
- RV-DH-07 boundary: manifest/readiness checks require the complete pinned
  lockfile inventory, package integrity records, target inventory and
  compatibility hashes before provenance can bind.
- Historical review evidence and the foundation-closure preparation record.

## Verification

- `pnpm test`: **84/84 PASS**.
- `pnpm test:dual-host-tooling`: **13/13 PASS**.
- Clean temporary Mac workspace: authorized cache population followed by
  `pnpm install --offline --frozen-lockfile --ignore-scripts`; public SDK
  imports **2/2 PASS**.
- Hydration regression: a fully populated synthetic
  `VERIFIED_OFFLINE_INSTALL` manifest with explicit authorization is blocked
  before verifier/import or `pnpm`; the fake installer is not invoked and no
  destination store is created.
- Docker lifecycle contract tests: **2 PASS, 1 explicit runtime-smoke skip**.
- `pnpm check:knowledge`: **PASS**; P0 and all eight knowledge inputs unchanged.
- `git diff --check`: **PASS**.

The first clean offline attempt was correctly blocked because
`@lydell/node-pty@1.2.0-beta.18` was absent from the CAS. After authorized
cache population, the second clean offline install passed. This validates the
Mac CAS only; it does not validate a Linux amd64 store or dependency bundle.

## Not included / deferred

- No Gateway, provider, inference, Docker runtime or X01-05–17 execution.
- No Linux amd64 dependency bundle creation or transfer.
- Actual bundle hydration, independent lockfile provenance verification and
  host readiness qualification are deferred to subsequent PRs.
- No production installer, managed provisioning, runtime evidence producer or
  final platform qualification.
- Pinned PyYAML `5.4.1` remains unavailable on Mac, so no new repository
  manifest or independent Linux artifact provenance is claimed.

## Evidence

- `docs/poc/reports/EXP-01.md`
- `docs/poc/dual-host-readiness.json`
- `evidence/EXP-01/review/foundation-closure-preparation.json`
- `evidence/EXP-01/review/final-merge-gate-correction.json`
- `evidence/EXP-01/review/dual-host-tooling-integration-review.json`

The next state is **Pending Coordinator Final Merge Approval**. This PR does
not merge itself or advance any experiment checkpoint.
