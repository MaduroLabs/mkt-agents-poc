# EXP-01B reviewed evidence

This directory contains only sanitized, tracked review records for PR #2's
corrections. It contains no credentials, device keys, raw runtime state,
machine-specific home paths or unreviewed probe output.

The historical execution records remain separate under their original ignored
run directories; `historical-execution-review.json` records only their reviewed
sanitized observations. The candidate profile is parameterized but is not a
qualified fail-closed boundary because it contains `(allow default)`. The
Owner launcher refuses it before any probe or Gateway startup and requires a
separately approved dedicated isolated execution environment.

`correction-verification.json` records the approved Node 24 deterministic
verification and confirms that no Gateway or integration execution occurred.

`docker-environment-review.json` records the Owner-authorized Docker Linux
ARM64 preparation, pinned base/image digests, actual constrained probe,
resource observations and cleanup. Per-run Docker snapshots remain ignored;
the tracked record contains no credentials, raw state or sensitive logs.

`docker-lifecycle-review.json` records the separate RV-EXP01-10–14 execution
boundary correction review. It distinguishes the project image ID from the
official base digest, records the current-attempt synthetic smoke and its
cleanup, and preserves the earlier fail-closed attempt mismatch. It contains
no credentials, raw runtime state or unreviewed logs. No Gateway or inference
was executed.

`docker-final-corrections-review.json` records RV-EXP01-15–17, the qualified
replacement image, negative lifecycle checks, and the one conditional X01-04
attempt. The attempt stopped before Gateway startup when the installed package
reported incomplete lifecycle state under the read-only root. It contains no
credentials, raw runtime state or unreviewed logs.

`docker-lifecycle-completion-retry-review.json` records the supported writable
Docker lifecycle completion, read-only CLI verification, exact qualified
project image identity, resource measurements and the single conditional
X01-04 retry. The retry reached Gateway startup but failed closed on typed
readiness/challenge acceptance; X01-05–17 were not run. It contains only
sanitized structured observations.

`readiness-challenge-x0104-review.json` records RV-EXP01-18/19 contract
inspection, the preserved historical-payload limitation, exact replacement
image qualification, bounded readiness polling, public signing-callback
challenge evidence, and the one successful X01-04 execution. It contains no
health payload, nonce, signed data, credential, private key or raw runtime
state. The released Docker entry point remains X01-04-only; X01-05–09 are
therefore recorded as not run rather than being implemented implicitly in this
targeted correction.

`mac-x0104-x0105-runtime-review.json` records the recovered internal Mac
workspace, latest-harness image qualification, fresh isolation proof, one
formal X01-04 runtime attempt and its complete cleanup. It also records the
observed `/tmp` tmpfs insufficiency for OpenClaw plugin source capture and the
fail-closed decision not to run X01-05 or the conditional X01-06 case. It
contains no credentials, signing material, raw logs or runtime state.

`tmpfs768-x0104-runtime-review.json` records the Owner-approved `/tmp`
capacity change from 64 MiB to 768 MiB, exact Docker policy inspection, the
probe launcher exit-status correction, image requalification and the single
X01-04 attempt that stopped before Gateway startup on stale image/profile
binding. It records X01-05 and X01-06 as not run and contains no credentials,
raw logs or runtime state.

`qualified-image-x0104-x0105-runtime-review.json` records RV-EXP01-38, the
exact replacement image/profile qualification, the fresh probe with verified
cleanup/inventory, the single qualified-image X01-04 PASS, and the bounded
X01-05 BLOCKED result. It contains only sanitized observations, hashes,
resource samples and dispositions; raw per-run state remains ignored.

`structured-evidence-x0105-transport-review.json` records RV-EXP01-39. It
preserves the historical incomplete-evidence observation, the bounded
structured transport design and regression results, the final image/profile
qualification, and the one X01-05 attempt that failed closed on an evidence
path-binding defect. It contains no credentials, raw runtime state or
unreviewed logs; the corrected path was requalified without another Gateway
execution.

`structured-evidence-transport-final-review.json` records RV-EXP01-40–42. It
records bounded post-exit log drainage, the actual writer-to-parser Docker
fixture for success and failure exits, byte-bounded oversized diagnostics,
the final qualified image and fresh isolation probe, and the one completed
X01-05 result. It contains no credentials, raw runtime state or sensitive
diagnostic logs.

`authentication-runtime-corrections-review.json` records RV-EXP01-43–46. It
preserves the original X01-05 runtime evidence provenance, separates pinned
SDK `connect` handshake timings from application RPC accounting, records the
genuine two-handshake stale-signature rejection, and records the exact
unpaired-device limitation without claiming a bypass. It also records the
64 KiB line-bound correction and the actual Docker transport fixture result.
The current requalified image, profile hash, resource limits, test results,
fresh probe and cleanup are included. It contains no credentials, raw
signatures, nonces, private keys or raw logs.

`device-identity-lifecycle-corrections-review.json` records RV-EXP01-47–49.
It records the actual public pairing/listing/token-only reconnection lifecycle,
the revocation positive control and post-revocation rejection, and the
nonce-specific genuine replay predicates. It preserves the exact
`AUTH_TOKEN_MISSING` unpaired-device limitation as `BLOCKED`, records the one
bounded X01-05 attempt and its zero mock-provider requests, and includes the
qualified image/profile/resource/cleanup observations. It contains no raw
tokens, nonces, signatures, private keys, credentials or runtime logs.

`x0106-ubuntu-runtime-validation-review.json` records the later authorized
Ubuntu X01-06 preflight. It records the dependency, exact-image, architecture
and registry blockers, the child-output sandbox diagnosis, deterministic test
results and an empty project-owned Docker inventory. No Gateway, provider,
inference or project-owned Docker resource was started.

`dual-host-tooling-correction-release.json` records RV-DH-01–04, the recovered
Mac toolchain observation, focused public artifact-index workflow, readiness
positive/adversarial tests, dependency-gated limitations and the bounded next
execution prerequisites. It contains no credentials, raw logs, machine-local
home paths or actual bundle payload.

`foundation-closure-preparation.json` records RV-DH-05–07, the restored pinned
Mac installation, the initial missing-CAS observation, the subsequent clean
offline-install proof, the archive-versus-store boundary, the no-producer
readiness rule and the remaining Linux/provenance limitations. It contains no
credentials, raw logs, machine-local home paths or dependency bundle payload.

`final-merge-gate-correction.json` records the unconditional foundation
release hydration block, the authorized fully populated
`VERIFIED_OFFLINE_INSTALL` synthetic regression, the retained archive-only
preparation boundary, and the deferred actual hydration, independent lockfile
provenance verification and host readiness qualification. It contains no
credentials, raw logs, machine-local home paths or dependency bundle payload.
