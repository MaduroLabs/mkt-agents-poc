# Canonical coverage scaffold

Status: **Bootstrap scaffold plus accepted EXP-01 Checkpoint A evidence**. Historical rows remain governed by their stated dispositions; only X01-01–03 have executed evidence in the recovery record. This file does not promote historical E0/E1/E2 analysis, close the Hard Budget Validation Gate, or release Checkpoint B beyond the current authorization.

## Source ledger

The canonical sources remain authoritative and unchanged:

| Source | Scope retained |
| --- | --- |
| `docs/knowledge/00_PROJECT_KNOWLEDGE.md` | PK v1.2 / PRD v0.3, product boundaries, FR/NFR and registries |
| `docs/knowledge/01_R1_CORE_ARCHITECTURE.md` | R1 findings, risks, capabilities and historical PoCs |
| `docs/knowledge/02_R2_EXTENSIBILITY.md` | R2 findings, risks, extensibility and historical PoCs |
| `docs/knowledge/03_R3_AI_MULTIMODAL.md` | R3 findings, risks, media/quality and historical PoCs |
| `docs/knowledge/04_R4_WORKFLOW_DURABILITY.md` | R4 findings, risks, PKG/RS and historical PoCs |
| `docs/knowledge/05_R5_DESKTOP_INTEGRATION.md` | R5 findings, risks, desktop and historical PoCs |
| `docs/knowledge/06_R6_PRODUCTION_READINESS.md` | R6 findings, risks, acceptance and historical PoCs |
| `docs/knowledge/07_CAPABILITY_GAP_ANALYSIS.md` | G1 v1.0, CAP/GAP/NFR/risk/PoC crosswalk, EP/PKG/RS/UB and six EXP groups |
| `docs/poc/P0_POC_EXECUTION_PLAN.md` | Approved P0 v1.0 execution subsets, boundaries and PRE/POST obligations |

## Registry inventory and crosswalk

The following inventory keeps every canonical identifier in scope. Descriptions, levels, severity, scope and acceptance wording remain in the cited source; this scaffold only supplies bootstrap disposition and future mapping anchors.

### Functional requirements and capabilities

| Registry | Canonical IDs | Source reference | Bootstrap disposition |
| --- | --- | --- | --- |
| FR | FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-08, FR-09, FR-10, FR-11, FR-12, FR-13, FR-14, FR-15, FR-16 | G1 §3; R6 §19.1 | Retained; not tested |
| NFR | NFR-01, NFR-02, NFR-03, NFR-04, NFR-05, NFR-06, NFR-07, NFR-08, NFR-09, NFR-10, NFR-11, NFR-12 | G1 §4; R6 §19.2 | Retained; candidate taxonomy is noncanonical; not tested |
| CAP-01 | CAP-01-01, CAP-01-02, CAP-01-03, CAP-01-04, CAP-01-05, CAP-01-06, CAP-01-07 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-02 | CAP-02-01, CAP-02-02, CAP-02-03, CAP-02-04, CAP-02-05, CAP-02-06, CAP-02-07, CAP-02-08, CAP-02-09, CAP-02-10 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-03 | CAP-03-01, CAP-03-02, CAP-03-03, CAP-03-04, CAP-03-05, CAP-03-06, CAP-03-07, CAP-03-08, CAP-03-09 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-04 | CAP-04-01, CAP-04-02, CAP-04-03, CAP-04-04, CAP-04-05 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-05 | CAP-05-01, CAP-05-02, CAP-05-03, CAP-05-04, CAP-05-05, CAP-05-06, CAP-05-07, CAP-05-08, CAP-05-09, CAP-05-10 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-06 | CAP-06-01, CAP-06-02, CAP-06-03, CAP-06-04, CAP-06-05, CAP-06-06, CAP-06-07, CAP-06-08 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-07 | CAP-07-01, CAP-07-02, CAP-07-03, CAP-07-04, CAP-07-05, CAP-07-06, CAP-07-07 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-08 | CAP-08-01, CAP-08-02, CAP-08-03, CAP-08-04, CAP-08-05, CAP-08-06, CAP-08-07 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-09 | CAP-09-01, CAP-09-02, CAP-09-03, CAP-09-04, CAP-09-05, CAP-09-06, CAP-09-07, CAP-09-08, CAP-09-09, CAP-09-10, CAP-09-11, CAP-09-12, CAP-09-13, CAP-09-14, CAP-09-15 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-10 | CAP-10-01, CAP-10-02, CAP-10-03, CAP-10-04, CAP-10-05 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-11 | CAP-11-01, CAP-11-02, CAP-11-03, CAP-11-04, CAP-11-05, CAP-11-06, CAP-11-07, CAP-11-08, CAP-11-09 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-12 | CAP-12-01, CAP-12-02, CAP-12-03, CAP-12-04, CAP-12-05, CAP-12-06, CAP-12-07, CAP-12-08, CAP-12-09, CAP-12-10, CAP-12-11 | G1 §3; R6 §19.1 | Retained; hard budget remains open; not tested |
| CAP-13 | CAP-13-01, CAP-13-02, CAP-13-03, CAP-13-04, CAP-13-05, CAP-13-06, CAP-13-07, CAP-13-08, CAP-13-09, CAP-13-10, CAP-13-11, CAP-13-12 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-14 | CAP-14-01, CAP-14-02, CAP-14-03, CAP-14-04, CAP-14-05, CAP-14-06, CAP-14-07, CAP-14-08, CAP-14-09, CAP-14-10, CAP-14-11 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-15 | CAP-15-01, CAP-15-02, CAP-15-03, CAP-15-04, CAP-15-05, CAP-15-06, CAP-15-07 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-16 | CAP-16-01, CAP-16-02, CAP-16-03, CAP-16-04, CAP-16-05, CAP-16-06 | G1 §3; R6 §19.1 | Retained; CAP-16-06 follows Deferred publication boundary; not tested |

### Gaps and historical risks

| Registry | Canonical IDs | Source reference | Bootstrap disposition |
| --- | --- | --- | --- |
| GAP | GAP-001, GAP-002, GAP-003, GAP-004, GAP-005, GAP-006, GAP-007, GAP-008, GAP-009, GAP-010, GAP-011, GAP-012, GAP-013, GAP-014, GAP-015, GAP-016, GAP-017, GAP-018, GAP-019, GAP-020, GAP-021, GAP-022, GAP-023, GAP-024, GAP-025, GAP-026, GAP-027, GAP-028, GAP-029, GAP-030, GAP-031, GAP-032, GAP-033, GAP-034, GAP-035, GAP-036 | G1 §5 and §5.1 | All remain indexed/open analysis items; no gap result inferred |
| R1 risks | R1-01, R1-02, R1-03, R1-04, R1-05, R1-06, R1-07, R1-08, R1-09, R1-10 | R1 §13; G1 §11.1 | Historical risks retained; no status change |
| R2 risks | R2-01, R2-02, R2-03, R2-04, R2-05, R2-06, R2-07, R2-08, R2-09, R2-10, R2-11, R2-12 | R2 §5; G1 §11.1 | R2-12 remains Deferred, not Resolved |
| R3 risks | R3-01, R3-02, R3-03, R3-04, R3-05, R3-06, R3-07, R3-08, R3-09, R3-10, R3-11 | R3 §10; G1 §11.1 | Historical risks retained; no status change |
| R4 risks | R4-01, R4-02, R4-03, R4-04, R4-05, R4-06, R4-07, R4-08, R4-09, R4-10, R4-11, R4-12, R4-13, R4-14 | R4 §17.1; G1 §11.1 | Historical risks retained; mixed/Deferred portions stay scoped |
| R5 risks | R5-01, R5-02, R5-03, R5-04, R5-05, R5-06, R5-07, R5-08, R5-09, R5-10 | R5 §18; G1 §11.1 | Historical risks retained; no status change |
| R6 risks | R6-01, R6-02 | R6 §20–§21; G1 §11.1 | Historical risks retained; no status change |
| Findings | R1-F01–R1-F14; R2-F01–R2-F17; R3-F01–R3-F18; R4-F01–R4-F27; R5-F01–R5-F24; R6-F01–R6-F25 (125 total) | R1 §13; R2 §5; R3 §10; R4 §17.1; R5 §18; R6 §20; G1 §11.2 | Historical evidence levels retained; no E3/E4 promotion |

### Historical PoCs and acceptance registries

| Registry | Canonical IDs | Source reference | Bootstrap disposition / future anchor |
| --- | --- | --- | --- |
| Historical PoCs | POC-R1-01, POC-R1-02, POC-R1-03, POC-R1-04, POC-R1-05, POC-R1-06, POC-R1-07, POC-R2-01, POC-R2-02, POC-R2-03, POC-R2-04, POC-R2-05, POC-R2-06 | R1 §15; R2 §7; R3 §12; R4 §19; R5 §20; R6 §22; G1 §12.2 | 13 retained; 12 Current and POC-R2-06 Deferred; all NOT_RUN |
| EP | EP-01, EP-02, EP-03, EP-04, EP-05, EP-06, EP-07 | G1 §9.2; P0 §7 | All seven Current; physical admission incomplete; NOT_RUN |
| PKG | PKG-01, PKG-02, PKG-03, PKG-04, PKG-05, PKG-06, PKG-07, PKG-08, PKG-09, PKG-10 | R4 §11.2; R5 §12.1; G1 §11.3; P0 §9 | All retained; NOT_RUN |
| RS | RS-01, RS-02, RS-03, RS-04, RS-05, RS-06, RS-07, RS-08, RS-09, RS-10, RS-11, RS-12, RS-13, RS-14, RS-15, RS-16, RS-17, RS-18, RS-19, RS-20, RS-21, RS-22, RS-23 | R4 §12; R5 §13; R6 §23; G1 §11.3; P0 §9–§10 | All retained; RS-11 Deferred, RS-13 optional Ask, publishing portions scoped Deferred; NOT_RUN |
| UB | UB-01, UB-02, UB-03, UB-04, UB-05, UB-06, UB-07, UB-08 | R6 §24; G1 §10; P0 §8–§10 | All unresolved; bootstrap does not change status |

## P0 execution crosswalk

| Scope | Canonical anchors | Bootstrap status |
| --- | --- | --- |
| Bootstrap | Baseline, immutable sources, environment, deterministic checker | Completed locally; pending review |
| EXP-01 / X01-01–X01-17 | G1 §12.2; P0 §6 and §6.0 | Checkpoint A recovery executed in the internal workspace: X01-01 `PASS`, X01-02 `PASS` for the retry and previously `BLOCKED` on the external volume, X01-03 `PASS`; X01-04–17 remain `NOT_RUN` |
| EXP-02 / X02-01–X02-11 | EP-01–07, GAP-017/019/020/021/025/032, UB-03/04 | Not authorized; NOT_RUN |
| EXP-03 / X03-01–X03-09 | GAP-001/003/004/008/017/025/035, UB-01/02/04 | Not authorized; NOT_RUN |
| EXP-04 / X04-01–X04-10 | PKG-01–10, RS-01–20, GAP-006/007/008/014/015/016/021/022/029/031 | Not authorized; NOT_RUN |
| EXP-05 / X05-01–X05-07 | RS-21–23, GAP-001/024/025/035/016/015, UB-01/02/04/05/08 | Not authorized; NOT_RUN |
| EXP-06 / X06-A01–A08 and Stage B | GAP-005/009/010/011/012/013/017/018/029/032, UB-07 | Not authorized; NOT_RUN |

## PRE/POST, optional and Deferred obligations

- PRE-ARCH obligations are decision evidence only; they do not qualify production behavior or select architecture.
- POST-ARCH obligations remain outstanding and are not waived by this scaffold.
- Optional candidates (Lobster, Goal, Cron, OAuth, delegation, provider alternatives) are not exercised; omission requires a later reason and impact record.
- Facebook direct/scheduled publication and remote analytics remain Deferred. No Facebook tool, credential, provider or integration was added.
- Bootstrap itself exercises only local file integrity and deterministic metadata checks. No model, Gateway, provider, real account, external network, paid route, runtime, or inference result is represented here.

## Evidence and status rules

Future rows must retain the exact canonical IDs above, source references, scope (`PRE-ARCH`/`POST-ARCH`), mode, expected result, observed result, evidence path and status. Use only `PASS`, `FAIL`, `BLOCKED`, `NOT_RUN` or justified `NOT_APPLICABLE`; an expected-denial PASS requires a reachable positive control and independent proof that no effect occurred. Mock/local evidence cannot close the Hard Budget Validation Gate or promote historical findings wholesale.

## EXP-01 Checkpoint A recovery disposition

This is the new internal-SSD execution record. It does not overwrite the prior external-volume blocked attempt and does not advance Checkpoint B.

| Case | Recovery status | Observed scope / evidence |
| --- | --- | --- |
| X01-01 | `PASS` | Internal workspace, `cabb131` baseline ancestry, approved P0 and eight knowledge hashes, Node/pnpm and disk checks; `evidence/EXP-01/retry-x01-a/execution-manifest.json` |
| X01-02 | `PASS` | Exact registry metadata, tarball SHA-256 and complete pnpm lockfile verified; single install completed in 8.42s with lifecycle scripts disabled; `evidence/EXP-01/retry-x01-a/package-integrity.json` |
| X01-03 | `PASS` | Public Gateway Client, Gateway Protocol/schema and Plugin SDK entry imports passed under Node 24.22.3; no Gateway startup or inference; `evidence/EXP-01/retry-x01-a/import-results.json` |
| X01-04–17 | `NOT_RUN` | Explicitly unreleased; no Gateway startup, agent execution, provider call or Checkpoint B/C/D work |

Package `gitHead` was absent from all three npm metadata responses. Tarball integrity is verified; package-to-commit/source equivalence is not claimed. The Hard Budget Validation Gate remains `OPEN`, and UB-01–08 remain unresolved.
