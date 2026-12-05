#!/usr/bin/env python3
"""Generate the deterministic offline-bundle manifest with a real YAML parser."""

from __future__ import annotations

import argparse
import hashlib
import json
import platform
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

try:
    import yaml
except ImportError as exc:  # pragma: no cover - exercised by fail-closed startup
    raise SystemExit("BLOCKED: PyYAML is unavailable; do not install or fetch a replacement") from exc

REQUIRED_PYYAML = "5.4.1"
if yaml.__version__ != REQUIRED_PYYAML:
    raise SystemExit(f"BLOCKED: PyYAML {REQUIRED_PYYAML} is required; found {yaml.__version__}")

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[1]
PACKAGE_JSON_PATH = REPO_ROOT / "package.json"
LOCKFILE_PATH = REPO_ROOT / "pnpm-lock.yaml"
DEFAULT_OUTPUT = REPO_ROOT / ".poc-local/offline-dependency-bundle/offline-dependency-bundle-manifest.json"
OBSERVATION_OUTPUT = REPO_ROOT / ".poc-local/offline-dependency-bundle/manifest-generation-observation.json"


def sha256_bytes(value: bytes) -> str:
    return hashlib.sha256(value).hexdigest()


def sha256_file(path: Path) -> str:
    return sha256_bytes(path.read_bytes())


def graph_sha256(packages: list[dict], snapshots: list[dict]) -> str:
    graph = json.dumps({"packages": packages, "snapshots": snapshots}, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return sha256_bytes(graph)


def actual_target(allow_emulated_linux_amd64: bool = False) -> tuple[dict, dict]:
    system = platform.system()
    machine = platform.machine().lower()
    if system == "Darwin" and machine in {"arm64", "aarch64"}:
        return {"hostRole": "mac-arm64", "os": "darwin", "cpu": "arm64", "libc": None}, {"platform": "darwin", "architecture": "arm64", "distribution": "macos", "emulated": False}
    if system == "Linux" and machine in {"x86_64", "amd64"}:
        release = Path("/etc/os-release")
        release_text = release.read_text(encoding="utf-8") if release.is_file() else ""
        is_ubuntu = 'ID=ubuntu' in release_text or 'ID="ubuntu"' in release_text
        if not is_ubuntu and not allow_emulated_linux_amd64:
            raise SystemExit("BLOCKED: only native Ubuntu x86-64 is supported for the Linux target")
        return {"hostRole": "ubuntu-x64", "os": "linux", "cpu": "x64", "libc": "glibc"}, {"platform": "linux", "architecture": "x64", "distribution": "ubuntu" if is_ubuntu else "emulated-linux", "emulated": not is_ubuntu}
    raise SystemExit(f"BLOCKED: unsupported host for dual-host tooling: {system}/{machine}")


def git_output(*arguments: str) -> str:
    try:
        return subprocess.check_output(["git", "-C", str(REPO_ROOT), *arguments], text=True, stderr=subprocess.DEVNULL).strip()
    except (OSError, subprocess.CalledProcessError):
        return ""


def sorted_value(value):
    if isinstance(value, dict):
        return {str(key): sorted_value(item) for key, item in sorted(value.items(), key=lambda item: str(item[0]))}
    if isinstance(value, list):
        return [sorted_value(item) for item in value]
    return value


def locator_parts(locator: str) -> tuple[str, str | None]:
    base_locator = locator.split("(", 1)[0]
    at = base_locator.rfind("@")
    if at <= 0:
        return base_locator, None
    return base_locator[:at], base_locator[at + 1 :]


def as_list(value):
    return value if isinstance(value, list) else None


def platform_match(metadata: dict, target: dict) -> bool:
    def matches(values, expected):
        if values is None:
            return True
        if expected is None:
            return "any" in values
        return expected in values

    return (
        matches(metadata.get("os"), target["os"])
        and matches(metadata.get("cpu"), target["cpu"])
        and matches(metadata.get("libc"), target["libc"])
    )


def normalize_entry(document: int, locator, metadata, kind: str) -> dict:
    metadata = metadata if isinstance(metadata, dict) else {}
    locator = str(locator)
    name, version = locator_parts(locator)
    os_values = as_list(metadata.get("os"))
    cpu_values = as_list(metadata.get("cpu"))
    libc_values = as_list(metadata.get("libc"))
    constrained = bool(os_values or cpu_values or libc_values)
    relationships = {
        key: sorted_value(metadata[key])
        for key in ("dependencies", "optionalDependencies", "peerDependencies", "peerDependenciesMeta")
        if key in metadata
    }
    bundled = metadata.get("bundledDependencies")
    return {
        "document": document,
        "kind": kind,
        "locator": locator,
        "packageLocator": locator.split("(", 1)[0] if kind == "snapshot" else None,
        "name": name,
        "version": version,
        "rawMetadata": sorted_value(metadata),
        "resolution": sorted_value(metadata.get("resolution")) if "resolution" in metadata else None,
        "engines": sorted_value(metadata.get("engines")) if "engines" in metadata else None,
        "platform": {
            "os": os_values,
            "cpu": cpu_values,
            "libc": libc_values,
            "constrained": constrained,
            "matchesLinuxX64Glibc": platform_match(metadata, {"os": "linux", "cpu": "x64", "libc": "glibc"}),
        },
        "relationships": relationships,
        "optional": metadata.get("optional"),
        "dev": metadata.get("dev"),
        "hasBin": metadata.get("hasBin"),
        "bundledDependencies": sorted_value(bundled) if isinstance(bundled, list) else [],
        "nativeSignals": {
            "hasBin": metadata.get("hasBin") is True,
            "bundledDependencies": sorted_value(bundled) if isinstance(bundled, list) else [],
            "platformConstrained": constrained,
            "lifecycleScriptsKnownFromLockfile": False,
        },
    }


def load_lockfile():
    documents = list(yaml.safe_load_all(LOCKFILE_PATH.read_text(encoding="utf-8")))
    packages = []
    snapshots = []
    importers = []
    document_inventory = []
    for document_number, document in enumerate(documents, 1):
        if not isinstance(document, dict):
            raise SystemExit(f"BLOCKED: lockfile document {document_number} is not a mapping")
        package_map = document.get("packages") or {}
        snapshot_map = document.get("snapshots") or {}
        importer_map = document.get("importers") or {}
        if not isinstance(package_map, dict) or not isinstance(snapshot_map, dict) or not isinstance(importer_map, dict):
            raise SystemExit(f"BLOCKED: lockfile document {document_number} has an invalid section type")
        packages.extend(normalize_entry(document_number, locator, metadata, "package") for locator, metadata in package_map.items())
        snapshots.extend(normalize_entry(document_number, locator, metadata, "snapshot") for locator, metadata in snapshot_map.items())
        importers.extend(
            {"document": document_number, "name": str(name), "rawMetadata": sorted_value(metadata or {})}
            for name, metadata in importer_map.items()
        )
        document_inventory.append(
            {
                "document": document_number,
                "lockfileVersion": str(document.get("lockfileVersion")),
                "topLevelKeys": sorted(str(key) for key in document),
                "packageCount": len(package_map),
                "snapshotCount": len(snapshot_map),
                "importerCount": len(importer_map),
                "importerNames": sorted(str(name) for name in importer_map),
            }
        )
    if len(documents) != 2 or len(packages) != 454 or len(snapshots) != 454 or len(importers) != 2:
        raise SystemExit(
            "BLOCKED: lockfile inventory mismatch; expected 2 documents, 454 packages, 454 snapshots and 2 importers "
            f"but observed {len(documents)}, {len(packages)}, {len(snapshots)}, {len(importers)}"
        )
    return document_inventory, importers, packages, snapshots


def generate(source_commit: str, branch: str, target: dict, producer_environment: dict) -> dict:
    if len(source_commit) != 40 or any(character not in "0123456789abcdefABCDEF" for character in source_commit):
        raise SystemExit("--source-commit must be a 40-character hexadecimal commit")
    if not branch:
        raise SystemExit("--branch is required")
    actual_commit = git_output("rev-parse", "HEAD")
    if actual_commit != source_commit:
        raise SystemExit("BLOCKED: --source-commit does not match the verification checkout HEAD")
    if git_output("status", "--porcelain", "--", "package.json", "pnpm-lock.yaml"):
        raise SystemExit("BLOCKED: package.json or pnpm-lock.yaml has uncommitted changes")
    package_bytes = PACKAGE_JSON_PATH.read_bytes()
    lockfile_bytes = LOCKFILE_PATH.read_bytes()
    package_json = json.loads(package_bytes)
    documents, importers, packages, snapshots = load_lockfile()
    constrained = [entry for entry in packages if entry["platform"]["constrained"]]
    for entry in packages:
        entry["platform"]["matchesTarget"] = platform_match(entry["rawMetadata"], target)
    eligible = [entry for entry in constrained if entry["platform"]["matchesTarget"]]
    required_artifacts = sorted(entry["locator"] for entry in packages if entry["platform"]["matchesTarget"])
    optional_artifacts = sorted(entry["locator"] for entry in snapshots if entry.get("optional") is True)
    platform_specific_artifacts = sorted(entry["locator"] for entry in packages if entry["platform"]["constrained"])
    excluded_artifacts = sorted(entry["locator"] for entry in packages if not entry["platform"]["matchesTarget"])
    unknown_native = [
        entry
        for entry in packages
        if not entry["platform"]["constrained"]
        and (entry["nativeSignals"]["hasBin"] or entry["nativeSignals"]["bundledDependencies"])
    ]
    openclaw = [entry for entry in packages if entry["name"] == "openclaw" or entry["name"].startswith("@openclaw/")]
    missing_integrity = [entry["locator"] for entry in packages if not isinstance(entry.get("resolution"), dict) or not isinstance(entry["resolution"].get("integrity"), str)]
    direct = {
        section: sorted_value(package_json.get(section, {}))
        for section in ("dependencies", "devDependencies", "optionalDependencies", "peerDependencies")
        if package_json.get(section)
    }
    package_json_sha256 = sha256_bytes(package_bytes)
    lockfile_sha256 = sha256_bytes(lockfile_bytes)
    dependency_graph_sha256 = graph_sha256(packages, snapshots)
    tooling_sha256 = sha256_file(Path(__file__).resolve())
    return {
        "schemaVersion": 2,
        "recordType": "EXP-01B-offline-dependency-bundle-preparation",
        "status": "PREPARATION_ONLY",
        "repository": "MaduroLabs/mkt-agents-poc",
        "sourceCommit": source_commit,
        "branch": branch,
        "parser": {"name": "PyYAML", "version": REQUIRED_PYYAML, "api": "yaml.safe_load_all"},
        "toolchainAssumptions": {"node": "24.22.3", "pnpm": "12.16.1", "hostPlatform": target["hostRole"], "targetLibc": target["libc"]},
        "producerEnvironment": producer_environment,
        "sourceRevision": {
            "repositoryCommit": source_commit,
            "tooling": {
                "path": "scripts/dual-host/generate-offline-dependency-manifest.py",
                "sha256": tooling_sha256,
            },
        },
        "sourceFiles": {
            "packageJson": {"path": "package.json", "sha256": package_json_sha256, "bytes": len(package_bytes)},
            "lockfile": {"path": "pnpm-lock.yaml", "sha256": lockfile_sha256, "bytes": len(lockfile_bytes)},
        },
        "bundleProvenance": {
            "sourceCommit": source_commit,
            "branch": branch,
            "toolingSha256": tooling_sha256,
        },
        "dependencyCompatibility": {
            "packageJsonSha256": package_json_sha256,
            "lockfileSha256": lockfile_sha256,
            "graphSha256": dependency_graph_sha256,
            "target": target,
        },
        "directDependencies": direct,
        "lockfile": {
            "format": "pnpm-lock.yaml v9",
            "documentCount": len(documents),
            "packageCount": len(packages),
            "snapshotCount": len(snapshots),
            "importerCount": len(importers),
            "documents": documents,
            "importers": importers,
            "packages": packages,
            "snapshots": snapshots,
        },
        "platformSelection": {
            "target": target,
            "status": "LOCKFILE_METADATA_ONLY" if not missing_integrity else "BLOCKED_MISSING_INTEGRITY",
            "eligibleConstrainedPackageCount": len(eligible),
            "eligibleConstrainedLocators": [entry["locator"] for entry in eligible],
            "openclawRelatedLocators": [
                {"locator": entry["locator"], "platform": entry["platform"], "resolution": entry["resolution"]}
                for entry in openclaw
            ],
            "nativeMetadataUnknownLocators": [entry["locator"] for entry in unknown_native],
            "packageIntegrity": {"status": "PASS" if not missing_integrity else "BLOCKED", "packageRecords": len(packages), "missingLocators": missing_integrity},
            "targetArtifactInventory": {
                "status": "LOCKFILE_DERIVED",
                "requiredLocators": required_artifacts,
                "requiredCount": len(required_artifacts),
                "optionalLocators": optional_artifacts,
                "optionalCount": len(optional_artifacts),
                "platformSpecificLocators": platform_specific_artifacts,
                "platformSpecificCount": len(platform_specific_artifacts),
                "excludedLocators": excluded_artifacts,
                "excludedCount": len(excluded_artifacts),
                "derivation": "lockfile.packages target compatibility plus lockfile.snapshots optional markers",
            },
            "installedTreeVerified": False,
            "targetArtifactVerified": False,
            "linuxX64ArtifactVerified": target["hostRole"] == "ubuntu-x64" and False,
            "reason": "No dependency hydration, package execution, or native lifecycle preparation was performed on the detected host.",
        },
        "bundle": {
            "created": False,
            "importer": "not-run",
            "payloadPath": None,
            "payloadSha256": None,
            "payloadBytes": None,
            "payloadEntries": [],
            "payloadIndexSha256": None,
            "archivePath": None,
            "archiveSha256": None,
            "archiveBytes": None,
            "sha256SumsPath": None,
            "estimate": {
                "lockfileBytes": len(lockfile_bytes),
                "packagePayloadBytes": None,
                "freeDiskRequiredBytes": None,
                "assumption": "Package payload size requires an authorized Linux x64 cache inventory; no estimate is inferred from Mac ARM64.",
            },
        },
        "provenance": {
            "registry": "https://registry.npmjs.org/",
            "registryAccessPerformed": False,
            "packageMetadataSource": "pnpm-lock.yaml parsed with PyYAML safe_load_all",
            "sourceCommitBinding": "repository commit, package.json hash, lockfile hash and generator hash are recorded; registry tarball provenance requires later authorized verification",
            "artifactProvenance": "NOT_VERIFIED",
            "lifecycleScripts": "not executed; dependency hydration must use --ignore-scripts",
            "credentialsIncluded": False,
            "transferPath": "requires explicit company-approved registry/cache and transfer path acknowledgment",
        },
    }


def write_json(path: Path, value: dict) -> None:
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    path.chmod(0o600)


def self_test() -> None:
    text = """---
lockfileVersion: '9.0'
importers:
  root:
    dependencies: {}
packages:
  demo@1.0.0:
    resolution: {integrity: sha512-demo}
snapshots:
  demo@1.0.0:
    dependencies: {}
---
lockfileVersion: '9.0'
importers:
  root:
    dependencies: {}
packages:
  second@1.0.0:
    resolution: {integrity: sha512-second}
snapshots:
  second@1.0.0:
    dependencies: {}
"""
    docs = list(yaml.safe_load_all(text))
    assert len(docs) == 2
    assert sum(len(doc["packages"]) for doc in docs) == 2
    assert sum(len(doc["snapshots"]) for doc in docs) == 2
    assert sum(len(doc["importers"]) for doc in docs) == 2
    print(json.dumps({"status": "PASS", "scope": "synthetic PyYAML multi-document parser only"}))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-commit")
    parser.add_argument("--branch")
    parser.add_argument("--output", default=str(DEFAULT_OUTPUT))
    parser.add_argument("--target-host", choices=("mac-arm64", "ubuntu-x64"), help="must match the detected host or the explicit emulated Linux amd64 mode")
    parser.add_argument("--allow-emulated-linux-amd64", action="store_true", help="allow a Linux x86-64 container that is not Ubuntu to prepare the Ubuntu-compatible target bundle")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return
    target, producer_environment = actual_target(args.allow_emulated_linux_amd64)
    if args.target_host and args.target_host != target["hostRole"]:
        raise SystemExit(f"BLOCKED: --target-host {args.target_host} does not match detected host {target['hostRole']}")
    manifest = generate(args.source_commit or "", args.branch or "", target, producer_environment)
    output = Path(args.output).resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    write_json(output, manifest)
    observation = {
        "recordType": "EXP-01B-offline-dependency-bundle-manifest-generation-observation",
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "parser": manifest["parser"],
        "python": platform.python_version(),
        "platform": platform.platform(),
        "manifestPath": str(output),
        "manifestSha256": sha256_bytes(output.read_bytes()),
        "deterministicManifest": True,
        "runtimeMetadataSeparated": True,
    }
    write_json(OBSERVATION_OUTPUT, observation)
    print(json.dumps({"status": "PASS", "manifestPath": str(output), "observationPath": str(OBSERVATION_OUTPUT), "packageCount": len(manifest["lockfile"]["packages"]), "snapshotCount": len(manifest["lockfile"]["snapshots"]), "importerCount": len(manifest["lockfile"]["importers"])}, indent=2))


if __name__ == "__main__":
    main()
