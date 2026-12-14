# Changelog

All notable changes to **animation-resource-library** are documented in this file.
Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), adhering to [Semantic Versioning](https://semver.org/).

## [2.4.0] - 2026-12-15

### Added
- **UDI Boundary Contract (`references/udi-boundary.md`):** Formalized read-only `DESIGN.md` input format, ARL output contract, strict write boundaries (never create/modify `DESIGN.md`, never run a competing design interview, never override palette/typography/layout/animation level), and the stable `ARL_UDI_DECISION_CONFLICT:` reporting marker.
- **`--design-file <path>` in `scripts/lookup.mjs`:** Validates UDI `DESIGN.md` decisions in UDI mode and exits `1` with `ARL_UDI_DECISION_CONFLICT:` on missing, unresolved, ambiguous, or contradictory decisions without substituting defaults.
- **UDI Boundary Test Suite (`tests/udi-boundary.mjs`):** Verifies SHA-256 `DESIGN.md` immutability, zero stray workspace writes, missing/contradictory conflict reporting, and standalone mode isolation (`4/4` passing).
- **Machine-Readable Test Manifest & JSON Summaries (`tests/manifest.json`, `scripts/check-test-manifest.mjs`):** Added `--json` output with `passed`/`failed`/`skipped`/`executed`/`skippedReasons` across all test suites and CI manifest count assertions.
- **CI Failure Artifact Upload (`.github/workflows/ci.yml`):** Uploads screenshots, console/page errors, and `summary.json` on Chromium, Firefox, or WebKit job failures.
- **Identifiability:** Synced `2.4.0` across `package.json`, `SKILL.md`, and `catalogue/index.json` (`skill_version`, distinct from `schema_version: "2.2.0"`), plus a tested-host matrix in `README.md`.

### Changed
- **Honest Test Reporting:** Separated `PASS` / `FAIL` / `SKIP` states across `tests/validate.mjs`, `tests/browser.mjs`, `tests/frameworks.mjs`, `tests/whole-site.mjs`, and `tests/udi-boundary.mjs`; skips are never counted in pass totals.
- **Re-Verified Suites:** Confirmed `validate` (`15/15`), `udi-boundary` (`4/4`), `frameworks` (`4/4`), `browser` (`13/13` Chromium), and `whole-site` (`9/9` Chromium) on Linux x86_64 (`Node v26.14.0`).
