#!/usr/bin/env bash
set -eu

# Draft only. It performs no fallback, registry access or lifecycle execution.
# Actual hydration requires explicit owner authorization and a new disposable store.

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd -P)
PRIMARY_ROOT=$(CDPATH= cd -- "$SCRIPT_DIR/../.." && pwd -P)
WORKSPACE=""
BUNDLE_DIR=""
STORE_DIR=""
EXPECTED_MANIFEST_SHA256=""
EXPECTED_PAYLOAD_INDEX_SHA256=""
NODE_BIN="node"
PNPM_BIN="pnpm"
GIT_BIN="git"
VERIFIER_BIN="$SCRIPT_DIR/verify-import-offline-dependency-bundle.mjs"

fail_blocked() {
  echo "BLOCKED: $1" >&2
  exit 2
}

hash_file() {
  if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | awk '{print $1}';
  elif command -v shasum >/dev/null 2>&1; then shasum -a 256 "$1" | awk '{print $1}';
  else printf 'UNAVAILABLE'; fi
}

canonical_dir() {
  local given=$1 physical
  [ -d "$given" ] || fail_blocked "directory does not exist: $given"
  [ ! -L "$given" ] || fail_blocked "symlink directory is not permitted: $given"
  physical=$(CDPATH= cd -P -- "$given" 2>/dev/null && pwd -P) || fail_blocked "cannot resolve directory: $given"
  printf '%s' "$physical"
}

reject_primary_or_overlap() {
  local candidate=$1 other=$2
  case "$candidate/" in "$PRIMARY_ROOT/"*) fail_blocked "primary checkout scope is not permitted: $candidate";; esac
  case "$candidate/" in "$other/"* ) fail_blocked "overlapping scopes are not permitted: $candidate and $other";; esac
  case "$other/" in "$candidate/"* ) fail_blocked "overlapping scopes are not permitted: $candidate and $other";; esac
}

new_destination() {
  local given=$1 parent name
  parent=$(dirname -- "$given")
  name=$(basename -- "$given")
  [ "$name" != "/" ] && [ -n "$name" ] || fail_blocked "invalid new destination: $given"
  parent=$(canonical_dir "$parent")
  [ ! -e "$parent/$name" ] || fail_blocked "destination is already populated: $parent/$name"
  printf '%s/%s' "$parent" "$name"
}

valid_digest() {
  [[ "$1" =~ ^[0-9a-fA-F]{64}$ ]]
}

self_test() {
  local tmp test_node workspace bundle store log manifest_sha index_sha mock_head lock_sha package_sha test_host_role
  tmp=$(mktemp -d "${TMPDIR:-/tmp}/mkt-offline-hydration-selftest.XXXXXX")
  trap 'rm -rf "$tmp"' EXIT
  test_node=$(command -v node 2>/dev/null || true)
  [ -x "$test_node" ] || { echo '{"status":"BLOCKED","reason":"node executable is unavailable for hydration self-test"}'; exit 2; }
  case "$(uname -s 2>/dev/null || true):$(uname -m 2>/dev/null || true)" in
    Darwin:arm64) test_host_role=mac-arm64 ;;
    Linux:x86_64|Linux:amd64) test_host_role=ubuntu-x64 ;;
    *) echo '{"status":"BLOCKED","reason":"self-test host is outside the supported native targets"}'; exit 2 ;;
  esac
  workspace="$tmp/workspace"
  bundle="$tmp/bundle"
  store="$tmp/store"
  log="$tmp/invocation.log"
  mkdir -p "$workspace/scripts/dual-host" "$bundle/payload" "$tmp/bin"
  printf 'synthetic-lock\n' > "$workspace/pnpm-lock.yaml"
  printf '{}\n' > "$workspace/package.json"
  printf 'synthetic-tooling\n' > "$workspace/scripts/dual-host/generate-offline-dependency-manifest.py"
  : > "$workspace/.poc-offline-hydration-isolated"
  mock_head="2222222222222222222222222222222222222222"
  lock_sha=$(hash_file "$workspace/pnpm-lock.yaml")
  package_sha=$(hash_file "$workspace/package.json")
  tooling_sha=$(hash_file "$workspace/scripts/dual-host/generate-offline-dependency-manifest.py")
  "$test_node" - "$bundle" "$mock_head" "$lock_sha" "$package_sha" "$tooling_sha" "$test_host_role" <<'NODE'
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const [bundle, commit, lockSha, packageSha, toolingSha, targetHostRole] = process.argv.slice(2);
const payload = Buffer.from('synthetic\n');
const digest = (value) => crypto.createHash('sha256').update(value).digest('hex');
const integrity = `sha512-${crypto.createHash('sha512').update(payload).digest('base64')}`;
const payloadEntries = Array.from({ length: 454 }, (_, index) => {
  const relative = index === 0 ? 'synthetic-file' : `synthetic-file-${index}`;
  fs.writeFileSync(path.join(bundle, 'payload', relative), payload, { mode: 0o600 });
  return { path: relative, bytes: payload.length, sha256: digest(payload) };
});
const manifest = {
  schemaVersion: 2,
  recordType: 'EXP-01B-offline-dependency-bundle-preparation',
  status: 'STAGED_OFFLINE_CACHE',
  sourceCommit: commit,
  sourceFiles: { lockfile: { sha256: lockSha }, packageJson: { sha256: packageSha } },
  sourceRevision: { repositoryCommit: commit, tooling: { path: 'scripts/dual-host/generate-offline-dependency-manifest.py', sha256: toolingSha } },
  dependencyCompatibility: { packageJsonSha256: packageSha, lockfileSha256: lockSha, graphSha256: '5'.repeat(64) },
  bundleProvenance: { sourceCommit: commit, branch: 'synthetic', packageJsonSha256: packageSha, lockfileSha256: lockSha },
  parser: { name: 'PyYAML', version: '5.4.1', api: 'yaml.safe_load_all' },
  provenance: { credentialsIncluded: false, artifactProvenance: 'VERIFIED_PACKAGE_ARCHIVES', artifactClass: 'PACKAGE_ARCHIVES' },
  storeCompatibility: { status: 'VERIFIED_OFFLINE_INSTALL', producer: 'synthetic-self-test' },
  platformSelection: { target: targetHostRole === 'mac-arm64' ? { hostRole: targetHostRole, os: 'darwin', cpu: 'arm64', libc: null } : { hostRole: targetHostRole, os: 'linux', cpu: 'x64', libc: 'glibc' }, packageIntegrity: { status: 'PASS' }, targetArtifactInventory: { status: 'LOCKFILE_DERIVED', requiredLocators: ['synthetic@1.0.0', ...Array.from({ length: 453 }, (_, index) => `synthetic-extra-${index}@1.0.0`)], requiredCount: 454, optionalLocators: [], optionalCount: 0, platformSpecificLocators: [], platformSpecificCount: 0, excludedLocators: [], excludedCount: 0 } },
  toolchainAssumptions: { node: '24.22.3', pnpm: '12.16.1' },
  lockfile: {
    documentCount: 2,
    packageCount: 454,
    snapshotCount: 454,
    importerCount: 2,
    packages: [{ locator: 'synthetic@1.0.0', resolution: { integrity }, platform: { matchesTarget: true, constrained: false } }, ...Array.from({ length: 453 }, (_, index) => ({ locator: `synthetic-extra-${index}@1.0.0`, resolution: { integrity }, platform: { matchesTarget: true, constrained: false } }))],
    snapshots: Array.from({ length: 454 }, (_, index) => ({ locator: index === 0 ? 'synthetic@1.0.0' : `synthetic-extra-${index - 1}@1.0.0` })),
    importers: [{}, {}],
  },
  bundle: { created: true, payloadEntries },
};
fs.writeFileSync(path.join(bundle, 'payload-index.json'), JSON.stringify({ schemaVersion: 1, files: payloadEntries }) + '\n');
fs.writeFileSync(path.join(bundle, 'bundle-manifest.json'), JSON.stringify(manifest) + '\n');
fs.writeFileSync(path.join(bundle, 'artifact-index.json'), JSON.stringify({ schemaVersion: 1, recordType: 'EXP-01B-artifact-index', status: 'VERIFIED', artifactSourceKind: 'package-archives', targetHostRole, compatibility: { lockfileSha256: lockSha }, entries: payloadEntries.map((entry, index) => ({ locator: index === 0 ? 'synthetic@1.0.0' : `synthetic-extra-${index - 1}@1.0.0`, ...entry, integrity })) }) + '\n');
fs.writeFileSync(path.join(bundle, 'provenance.json'), JSON.stringify({ credentialsIncluded: false, artifactProvenance: 'VERIFIED_PACKAGE_ARCHIVES', artifactClass: 'PACKAGE_ARCHIVES' }) + '\n');
const sums = ['bundle-manifest.json', 'payload-index.json', 'provenance.json', 'artifact-index.json']
  .map((name) => `${digest(fs.readFileSync(path.join(bundle, name)))}  ${name}`)
  .join('\n') + '\n';
fs.writeFileSync(path.join(bundle, 'SHA256SUMS'), sums);
NODE
  manifest_sha=$(hash_file "$bundle/bundle-manifest.json")
  index_sha=$(hash_file "$bundle/payload-index.json")
  printf '%s\n' '#!/usr/bin/env bash' 'if [ "$3" = rev-parse ] && [ "$4" = HEAD ]; then echo "$MOCK_HEAD"; elif [ "$3" = status ] && [ "$4" = "--porcelain" ]; then exit 0; fi' > "$tmp/bin/git"
  printf '%s\n' '#!/usr/bin/env bash' 'if [ "$1" = --version ]; then echo 12.16.1; exit 0; fi' 'for ((i=1;i<=$#;i++)); do if [ "${!i}" = --store-dir ]; then j=$((i+1)); target=${!j}; fi; done' '[ -f "$target/synthetic-file" ] || exit 9' 'echo pnpm >> "$MOCK_LOG"' 'exit 0' > "$tmp/bin/pnpm"
  chmod 700 "$tmp/bin/git" "$tmp/bin/pnpm"
  test_pnpm="$tmp/bin/pnpm"
  MOCK_HEAD="$mock_head" MOCK_LOG="$log" OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED=1 bash "$SCRIPT_DIR/hydrate-offline-dependencies-gated.sh" --workspace "$workspace" --bundle-dir "$bundle" --store-dir "$store" --expected-manifest-sha256 "$manifest_sha" --expected-payload-index-sha256 "$index_sha" --node-bin "$test_node" --pnpm-bin "$test_pnpm" --git-bin "$tmp/bin/git" >/dev/null
  [ "$(sed -n '1p' "$log")" = pnpm ] && [ -f "$store/synthetic-file" ] || { echo '{"status":"FAIL","reason":"real verifier did not copy output before pnpm"}'; exit 1; }
  : > "$tmp/invalid.log"
  if MOCK_HEAD="$mock_head" MOCK_LOG="$tmp/invalid.log" OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED=1 bash "$SCRIPT_DIR/hydrate-offline-dependencies-gated.sh" --workspace "$workspace" --bundle-dir "$bundle" --store-dir "$tmp/invalid-store" --expected-manifest-sha256 "0000000000000000000000000000000000000000000000000000000000000000" --expected-payload-index-sha256 "$index_sha" --node-bin "$test_node" --pnpm-bin "$test_pnpm" --git-bin "$tmp/bin/git" >/dev/null 2>&1; then
    echo '{"status":"FAIL","reason":"invalid manifest hash was accepted"}'; exit 1
  fi
  [ ! -s "$tmp/invalid.log" ] && [ ! -e "$tmp/invalid-store" ] || { echo '{"status":"FAIL","reason":"validation failure invoked a tool or populated the destination"}'; exit 1; }
  printf 'corrupted\n' > "$bundle/payload/synthetic-file"
  : > "$tmp/failure.log"
  if MOCK_HEAD="$mock_head" MOCK_LOG="$tmp/failure.log" OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED=1 bash "$SCRIPT_DIR/hydrate-offline-dependencies-gated.sh" --workspace "$workspace" --bundle-dir "$bundle" --store-dir "$tmp/failure-store" --expected-manifest-sha256 "$manifest_sha" --expected-payload-index-sha256 "$index_sha" --node-bin "$test_node" --pnpm-bin "$test_pnpm" --git-bin "$tmp/bin/git" >/dev/null 2>&1; then
    echo '{"status":"FAIL","reason":"real verifier rejected payload corruption but hydration reported success"}'; exit 1
  fi
  [ ! -s "$tmp/failure.log" ] && [ ! -e "$tmp/failure-store" ] || { echo '{"status":"FAIL","reason":"real verifier failure invoked pnpm or left the destination"}'; exit 1; }
  trap - EXIT
  rm -rf "$tmp"
  echo '{"status":"PASS","scope":"real JS verifier import before mocked pnpm, payload-corruption failure cleanup and no-invocation-on-invalid-input"}'
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --self-test) self_test; exit 0 ;;
    --workspace) WORKSPACE=${2:-}; shift 2 ;;
    --bundle-dir) BUNDLE_DIR=${2:-}; shift 2 ;;
    --store-dir) STORE_DIR=${2:-}; shift 2 ;;
    --expected-manifest-sha256) EXPECTED_MANIFEST_SHA256=${2:-}; shift 2 ;;
    --expected-payload-index-sha256) EXPECTED_PAYLOAD_INDEX_SHA256=${2:-}; shift 2 ;;
    --node-bin) NODE_BIN=${2:-}; shift 2 ;;
    --pnpm-bin) PNPM_BIN=${2:-}; shift 2 ;;
    --git-bin) GIT_BIN=${2:-}; shift 2 ;;
    --verifier-bin) VERIFIER_BIN=${2:-}; shift 2 ;;
    *) echo "unknown argument: $1" >&2; exit 2 ;;
  esac
done

[ "${OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED:-}" = "1" ] || fail_blocked 'OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED=1 is required'
[ -n "$WORKSPACE" ] && [ -d "$WORKSPACE" ] || fail_blocked '--workspace must be an existing isolated checkout'
[ -n "$BUNDLE_DIR" ] && [ -d "$BUNDLE_DIR" ] || fail_blocked '--bundle-dir must be an existing staged bundle directory'
[ -n "$STORE_DIR" ] || fail_blocked '--store-dir is required'
[ -n "$EXPECTED_MANIFEST_SHA256" ] && valid_digest "$EXPECTED_MANIFEST_SHA256" || fail_blocked '--expected-manifest-sha256 must be a 64-hex digest'
[ -n "$EXPECTED_PAYLOAD_INDEX_SHA256" ] && valid_digest "$EXPECTED_PAYLOAD_INDEX_SHA256" || fail_blocked '--expected-payload-index-sha256 must be a 64-hex digest'
[ -f "$WORKSPACE/pnpm-lock.yaml" ] && [ -f "$WORKSPACE/package.json" ] || fail_blocked 'workspace lockfile and package manifest are required'
[ -f "$VERIFIER_BIN" ] && [ ! -L "$VERIFIER_BIN" ] || fail_blocked 'verifier/importer is missing or symlinked'
[ "$($NODE_BIN --version 2>/dev/null || true)" = "v24.22.3" ] || fail_blocked 'selected Node is not v24.22.3'
[ "$($PNPM_BIN --version 2>/dev/null || true)" = "12.16.1" ] || fail_blocked 'selected pnpm is not 12.16.1'

WORKSPACE=$(canonical_dir "$WORKSPACE")
case "$WORKSPACE/" in "$PRIMARY_ROOT/"*) fail_blocked 'primary checkout cannot be hydrated';; esac
[ -f "$WORKSPACE/.poc-offline-hydration-isolated" ] || fail_blocked 'workspace isolation marker is required'
BUNDLE_DIR=$(canonical_dir "$BUNDLE_DIR")
case "$BUNDLE_DIR/" in "$PRIMARY_ROOT/"*) fail_blocked 'bundle must be outside the primary checkout';; esac
reject_primary_or_overlap "$BUNDLE_DIR" "$WORKSPACE"
STORE_DIR=$(new_destination "$STORE_DIR")
case "$STORE_DIR/" in "$PRIMARY_ROOT/"*) fail_blocked 'store must be outside the primary checkout';; esac
reject_primary_or_overlap "$STORE_DIR" "$WORKSPACE"
reject_primary_or_overlap "$STORE_DIR" "$BUNDLE_DIR"

BUNDLE_MANIFEST="$BUNDLE_DIR/bundle-manifest.json"
PAYLOAD_INDEX="$BUNDLE_DIR/payload-index.json"
PAYLOAD_DIR=$(canonical_dir "$BUNDLE_DIR/payload")
[ -f "$BUNDLE_MANIFEST" ] && [ ! -L "$BUNDLE_MANIFEST" ] || fail_blocked 'bundle-manifest.json is missing or symlinked'
[ -f "$PAYLOAD_INDEX" ] && [ ! -L "$PAYLOAD_INDEX" ] || fail_blocked 'payload-index.json is missing or symlinked'
[ -f "$BUNDLE_DIR/SHA256SUMS" ] && [ ! -L "$BUNDLE_DIR/SHA256SUMS" ] || fail_blocked 'SHA256SUMS is missing or symlinked'
[ "$(hash_file "$BUNDLE_MANIFEST")" = "$EXPECTED_MANIFEST_SHA256" ] || fail_blocked 'bundle manifest SHA-256 does not match the independently supplied digest'
[ "$(hash_file "$PAYLOAD_INDEX")" = "$EXPECTED_PAYLOAD_INDEX_SHA256" ] || fail_blocked 'payload index SHA-256 does not match the independently supplied digest'

manifest_source_commit=$($NODE_BIN -e "const fs=require('fs'); const m=JSON.parse(fs.readFileSync(process.argv[1])); if(m.schemaVersion!==2||m.status!=='STAGED_OFFLINE_CACHE'||m.bundle?.created!==true||m.provenance?.credentialsIncluded!==false||m.provenance?.artifactProvenance!=='VERIFIED_PACKAGE_ARCHIVES'||m.provenance?.artifactClass!=='PACKAGE_ARCHIVES') process.exit(2); console.log(m.bundleProvenance?.sourceCommit||m.sourceCommit||'')" "$BUNDLE_MANIFEST" 2>/dev/null || true)
manifest_lockfile_sha=$($NODE_BIN -e "const fs=require('fs'); const m=JSON.parse(fs.readFileSync(process.argv[1])); console.log(m.dependencyCompatibility?.lockfileSha256||m.sourceFiles?.lockfile?.sha256||'')" "$BUNDLE_MANIFEST" 2>/dev/null || true)
manifest_package_sha=$($NODE_BIN -e "const fs=require('fs'); const m=JSON.parse(fs.readFileSync(process.argv[1])); console.log(m.dependencyCompatibility?.packageJsonSha256||m.sourceFiles?.packageJson?.sha256||'')" "$BUNDLE_MANIFEST" 2>/dev/null || true)
[ -n "$manifest_source_commit" ] || fail_blocked 'bundle manifest is not a verified staged manifest'
store_compatibility_status=$($NODE_BIN -e "const fs=require('fs'); const m=JSON.parse(fs.readFileSync(process.argv[1])); console.log(m.storeCompatibility?.status||'')" "$BUNDLE_MANIFEST" 2>/dev/null || true)
[ "$store_compatibility_status" = 'VERIFIED_OFFLINE_INSTALL' ] || fail_blocked 'bundle proves package archives only; independent pnpm store compatibility and offline-install evidence are required before hydration'
workspace_commit=$($GIT_BIN -C "$WORKSPACE" rev-parse HEAD 2>/dev/null || true)
[ -n "$workspace_commit" ] || fail_blocked 'workspace Git revision could not be verified'
[ -z "$($GIT_BIN -C "$WORKSPACE" status --porcelain 2>/dev/null || true)" ] || fail_blocked 'workspace has uncommitted changes'
workspace_lockfile_sha=$(hash_file "$WORKSPACE/pnpm-lock.yaml")
workspace_package_sha=$(hash_file "$WORKSPACE/package.json")
[ "$workspace_lockfile_sha" = "$manifest_lockfile_sha" ] || fail_blocked 'workspace lockfile does not match staged bundle manifest'
[ "$workspace_package_sha" = "$manifest_package_sha" ] || fail_blocked 'workspace package manifest does not match staged bundle manifest'

cleanup_on_failure() {
  if [ "${HYDRATION_COMPLETE:-0}" != 1 ] && [ -d "${STORE_DIR:-}" ]; then rm -rf -- "$STORE_DIR"; fi
}
trap cleanup_on_failure EXIT HUP INT TERM
host_role=""
case "$(uname -s 2>/dev/null || true):$(uname -m 2>/dev/null || true)" in
  Darwin:arm64) host_role=mac-arm64 ;;
  Linux:x86_64|Linux:amd64) host_role=ubuntu-x64 ;;
  *) fail_blocked 'selected host is not a supported native macOS ARM64 or Ubuntu x86-64 target' ;;
esac
OFFLINE_BUNDLE_IMPORT_AUTHORIZED=1 "$NODE_BIN" "$VERIFIER_BIN" --manifest "$BUNDLE_MANIFEST" --payload "$PAYLOAD_DIR" --import-to "$STORE_DIR" --host-role "$host_role" --repo-root "$WORKSPACE"
[ -d "$STORE_DIR" ] || fail_blocked 'verifier/importer did not create the new scoped store'
cd "$WORKSPACE"
"$PNPM_BIN" install --offline --frozen-lockfile --ignore-scripts --store-dir "$STORE_DIR"
HYDRATION_COMPLETE=1
trap - EXIT HUP INT TERM
printf '{"status":"PASS","mode":"offline-frozen-ignore-scripts-hydration","store":"%s","checksumVerification":"independent manifest and payload-index digests plus verifier/importer"}\n' "$STORE_DIR"
