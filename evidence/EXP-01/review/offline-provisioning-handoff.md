# Linux amd64 offline provisioning handoff

This handoff is durable repository evidence for the retained bundle. The
package payload and pnpm stores remain outside Git and were not regenerated or
transferred.

## Retained bundle

- Local path: /private/tmp/mkt-dual-host-offline-provisioning.95AguZ/bundle-v10
- Total staged bytes: 695340257
- Producer revision: 374e66ddb5f54e92ec8a73b47fed89a40a7bfc5f
- Corrected verifier target revision: eb43566cf21bc4a56c11b1eee64d838818dccfaf
- Bundle manifest SHA-256: 699f840e98b9e4c53358996be2cae329cb1c7caecdd9b3fbc0c9d8148b811580
- pnpm-store.tar: 653127680 bytes; b199ed06519c1d088fd5365ad4ef2de8f87ab5cf91dec51624f00180c1497d09
- pnpm-metadata-cache.tar: 33617920 bytes; a5ea4bc69032041e4f50f6da66531465ddd391d9a81582b451d9206abcd254d7
- SHA256SUMS: bd4deec3bc1fa67228dff084258c860e3850209df39f52a626d2d3df9ec52ac9

## Approved transfer and Ubuntu verification

Transfer the complete bundle directory only through a separately approved
company transfer path. Do not copy Mac ARM64 node_modules or dependency
stores. On the Ubuntu x86-64 target, use the exact Node v24.22.3, a
Linux-compatible pnpm 12.16.1 executable or complete Corepack payload, Git,
tar and sha256sum.

~~~sh
export BUNDLE_DIR=/approved/path/linux-amd64-bundle
export CLEAN_CHECKOUT=/approved/path/clean-mkt-agents-poc
export STORE_DIR=/approved/path/new-linux-amd64-pnpm-store
export CACHE_DIR=/approved/path/new-linux-amd64-pnpm-cache
export NODE_BIN=/approved/path/node-v24.22.3-linux-x64/bin/node
export PNPM_BIN=/approved/path/pnpm-12.16.1-linux-x64

sha256sum -c "$BUNDLE_DIR/SHA256SUMS"

OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED=1 \
  "$NODE_BIN" "$CLEAN_CHECKOUT/scripts/dual-host/verify-linux-amd64-offline-bundle.mjs" \
  --expected-manifest-sha256 699f840e98b9e4c53358996be2cae329cb1c7caecdd9b3fbc0c9d8148b811580 \
  --bundle "$BUNDLE_DIR" \
  --workspace "$CLEAN_CHECKOUT" \
  --store "$STORE_DIR" \
  --cache-dir "$CACHE_DIR" \
  --network-mode none \
  --source-commit eb43566cf21bc4a56c11b1eee64d838818dccfaf \
  --pnpm-bin "$PNPM_BIN" \
  --git-bin git \
  --run-deterministic-tests \
  --proof-output "$BUNDLE_DIR/linux-offline-install-proof.json"
~~~

The verifier requires a clean Git checkout, excluding only
.poc-offline-hydration-isolated, and independently observes the enforced
network boundary. Physical Ubuntu qualification remains pending until this
command is executed on the authorized Ubuntu host.
