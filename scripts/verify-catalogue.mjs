#!/usr/bin/env node
// Repeatable catalogue verification & staleness-reporting tool (zero external dependencies).
// Checks schema dates offline by default; pass --network to check HTTP link availability, moved repos,
// GitHub SPDX metadata, and npm registry versions.
// IMPORTANT: Never auto-promotes or rewrites licence classifications from HTTP 200 or package metadata; human review required.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HELP_TEXT = [
  'Usage: node scripts/verify-catalogue.mjs [options]',
  '',
  'Options:',
  '  --network                    Query npm registry, GitHub API, and licence/source URLs',
  '  --strict                     Exit 1 on stale entries, broken URLs, unexpected npm version drift, or licence alerts',
  '  --max-age-days <N>           Flag entries older than positive integer N days (default: 90)',
  '  --catalogue <path>           Path to custom catalogue JSON (default: catalogue/index.json)',
  '  --exceptions <path>          Path to approved version-exceptions JSON (default: catalogue/version-exceptions.json)',
  '  --allow-version-drift <ids>  Comma-separated catalogue IDs temporarily exempted from --strict drift failure',
  '  --allow-rate-limited         Allow GitHub API 403/429 rate-limited (unknown) checks without failing --strict',
  '  --json                       Emit machine-readable JSON report',
  '  -h, --help                   Show this help text and exit 0',
  '',
  'Exit Codes:',
  '  0  Verification passed (or non-strict report)',
  '  1  Strict failure condition met OR invalid/unknown CLI arguments',
  '',
  'Examples:',
  '  node scripts/verify-catalogue.mjs --strict',
  '  node scripts/verify-catalogue.mjs --network --strict --max-age-days 90',
  '  node scripts/verify-catalogue.mjs --network --strict --allow-version-drift gsap,motion',
].join('\n');

const failCli = (msg, detail = '') => {
  console.error(`Error: ${msg}`);
  if (detail) console.error(detail);
  console.error('Run with --help for accepted options and examples.');
  process.exit(1);
};

const rawArgs = process.argv.slice(2);
if (rawArgs.includes('-h') || rawArgs.includes('--help')) {
  console.log(HELP_TEXT);
  process.exit(0);
}

const VALUE_FLAGS = new Set(['max-age-days', 'catalogue', 'exceptions', 'allow-version-drift']);
const BOOL_FLAGS = new Set(['network', 'strict', 'allow-rate-limited', 'json']);
const parsed = new Map();
const bools = new Set();

for (let i = 0; i < rawArgs.length; i++) {
  const token = rawArgs[i];
  if (!token.startsWith('-')) {
    failCli(`Unexpected positional argument "${token}".`);
  }

  let flagName = '';
  let inlineVal;
  const eqIdx = token.indexOf('=');
  if (eqIdx !== -1 && token.startsWith('--')) {
    flagName = token.slice(2, eqIdx);
    inlineVal = token.slice(eqIdx + 1);
  } else if (token.startsWith('--')) {
    flagName = token.slice(2);
  } else {
    failCli(`Unknown short flag "${token}".`, 'Supported short flag: -h (or use long --flags).');
  }

  if (BOOL_FLAGS.has(flagName)) {
    if (inlineVal !== undefined) {
      failCli(`Boolean flag "--${flagName}" does not accept a value ("${token}").`);
    }
    if (bools.has(flagName)) {
      failCli(`Duplicate option "--${flagName}".`);
    }
    bools.add(flagName);
    continue;
  }

  if (!VALUE_FLAGS.has(flagName)) {
    failCli(`Unknown option "--${flagName}".`);
  }

  if (parsed.has(flagName)) {
    failCli(`Duplicate option "--${flagName}".`);
  }

  let val = inlineVal;
  if (val === undefined) {
    const next = rawArgs[i + 1];
    if (next === undefined || next.startsWith('-')) {
      failCli(`Option "--${flagName}" requires a non-flag value.`);
    }
    val = next;
    i++;
  }

  if (val.trim() === '') {
    failCli(`Option "--${flagName}" cannot be empty.`);
  }
  parsed.set(flagName, val.trim());
}

const useNetwork = bools.has('network');
const strict = bools.has('strict');
const allowRateLimited = bools.has('allow-rate-limited');
const asJson = bools.has('json');

let maxAgeDays = 90;
if (parsed.has('max-age-days')) {
  const rawAge = parsed.get('max-age-days');
  if (!/^[1-9]\d*$/.test(rawAge)) {
    failCli(
      `Invalid value "${rawAge}" for --max-age-days.`,
      '--max-age-days requires a strict positive integer >= 1 (e.g. 90).'
    );
  }
  maxAgeDays = Number(rawAge);
  if (!Number.isSafeInteger(maxAgeDays) || maxAgeDays < 1) {
    failCli(`Invalid value "${rawAge}" for --max-age-days.`);
  }
}

const here = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(here, '..');
const indexPath = parsed.has('catalogue')
  ? resolve(process.cwd(), parsed.get('catalogue'))
  : join(rootDir, 'catalogue', 'index.json');

if (!existsSync(indexPath)) {
  failCli(`Catalogue file not found: "${indexPath}".`);
}

let index;
try {
  index = JSON.parse(readFileSync(indexPath, 'utf8'));
} catch (err) {
  failCli(`Malformed JSON in catalogue "${indexPath}": ${err.message}`);
}
if (!Array.isArray(index.entries)) {
  failCli(`Invalid catalogue schema in "${indexPath}": missing entries array.`);
}

const entryIds = new Set(index.entries.map((e) => e.id));

const allowDriftCli = new Set();
if (parsed.has('allow-version-drift')) {
  const ids = parsed.get('allow-version-drift').split(',').map((s) => s.trim()).filter(Boolean);
  if (ids.length === 0) {
    failCli('--allow-version-drift must contain at least one catalogue ID.');
  }
  for (const id of ids) {
    if (!entryIds.has(id)) {
      failCli(`Unknown entry ID "${id}" passed to --allow-version-drift.`);
    }
    allowDriftCli.add(id);
  }
}

const defaultExceptionsPath = join(rootDir, 'catalogue', 'version-exceptions.json');
const exceptionsPath = parsed.has('exceptions')
  ? resolve(process.cwd(), parsed.get('exceptions'))
  : defaultExceptionsPath;

if (parsed.has('exceptions') && !existsSync(exceptionsPath)) {
  failCli(`Exceptions file not found: "${exceptionsPath}".`);
}

const exceptionMap = new Map();
const expiredExceptions = [];
if (existsSync(exceptionsPath)) {
  let rawExc;
  try {
    rawExc = JSON.parse(readFileSync(exceptionsPath, 'utf8'));
  } catch (err) {
    failCli(`Malformed JSON in exceptions file "${exceptionsPath}": ${err.message}`);
  }
  const list = Array.isArray(rawExc.exceptions) ? rawExc.exceptions : null;
  if (!list) {
    failCli(`Invalid schema in exceptions file "${exceptionsPath}": missing "exceptions" array.`);
  }
  const todayIso = new Date().toISOString().slice(0, 10);
  for (const item of list) {
    if (!item || typeof item.id !== 'string' || typeof item.reason !== 'string' || !item.reason.trim()) {
      failCli(`Malformed exception entry in "${exceptionsPath}": every entry requires "id" and non-empty "reason".`);
    }
    if (item.expires_on && /^\d{4}-\d{2}-\d{2}$/.test(item.expires_on) && item.expires_on < todayIso) {
      expiredExceptions.push({ id: item.id, expires_on: item.expires_on, reason: item.reason });
      continue;
    }
    exceptionMap.set(item.id, item);
  }
}

const npmBase = (process.env.VERIFY_CATALOGUE_NPM_BASE || 'https://registry.npmjs.org').replace(/\/+$/, '');
const ghBase = (process.env.VERIFY_CATALOGUE_GH_BASE || 'https://api.github.com').replace(/\/+$/, '');
const ghToken = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const PERMISSIVE_SPDX = new Set(['MIT', 'ISC', 'Apache-2.0', 'CC0-1.0', 'BSD-2-Clause', 'BSD-3-Clause', '0BSD']);

const now = Date.now();
const stale = [];
const linkFailures = [];
const unexpectedVersionDrifts = [];
const approvedVersionExceptions = [];
const licenceAlerts = [];
const githubChecks = { verified: 0, unknown: 0, unavailable: 0, failed: 0, entries: [] };

for (const e of index.entries) {
  const verifiedMs = Date.parse(e.last_verified);
  if (!Number.isFinite(verifiedMs)) {
    stale.push({ id: e.id, last_verified: e.last_verified, reason: 'Invalid date' });
  } else {
    const ageDays = Math.floor((now - verifiedMs) / 86_400_000);
    if (ageDays > maxAgeDays) {
      stale.push({ id: e.id, last_verified: e.last_verified, ageDays });
    }
  }
}

async function fetchWithTimeout(url, headers = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12_000);
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: ctrl.signal,
      headers: { 'User-Agent': 'animation-resource-library-maintainer/2.2', ...headers },
    });
    return { ok: res.ok, status: res.status, finalUrl: res.url, res };
  } catch (err) {
    return { ok: false, status: 'ERR', error: err.message, res: null };
  } finally {
    clearTimeout(timer);
  }
}

if (useNetwork) {
  for (const e of index.entries) {
    for (const field of ['licence_url', 'source_url', 'repository_url']) {
      const u = e[field];
      if (!u) continue;
      const r = await fetchWithTimeout(u);
      try {
        await r.res?.body?.cancel();
      } catch {
        // ignore body cancel error
      }
      if (!r.ok) {
        linkFailures.push({ id: e.id, field, url: u, status: r.status, error: r.error || '' });
      }
    }

    if (e.npm_package) {
      const npmUrl = `${npmBase}/${e.npm_package}/latest`;
      const r = await fetchWithTimeout(npmUrl, { Accept: 'application/json' });
      if (!r.ok) {
        linkFailures.push({ id: e.id, field: 'npm_package', url: npmUrl, status: r.status, error: r.error || '' });
      } else {
        try {
          const meta = await r.res.json();
          const npmLicense = typeof meta.license === 'string' ? meta.license.trim() : meta.license?.type || null;
          if (e.licence_class === 'PERMISSIVE' && npmLicense && !PERMISSIVE_SPDX.has(npmLicense)) {
            licenceAlerts.push({
              id: e.id,
              note: `PERMISSIVE entry returned npm license="${npmLicense}"; human review needed`,
            });
          }
          const recordedVer = (e.version || '').split(' ')[0];
          if (meta.version && recordedVer && meta.version !== recordedVer && /^\d+\.\d+\.\d+/.test(recordedVer)) {
            const fileExc = exceptionMap.get(e.id);
            const matchesFileException =
              fileExc &&
              (!fileExc.package || fileExc.package === e.npm_package) &&
              (!fileExc.recorded || fileExc.recorded === recordedVer) &&
              (!fileExc.approved_latest || fileExc.approved_latest === meta.version);

            if (allowDriftCli.has(e.id)) {
              approvedVersionExceptions.push({
                id: e.id,
                package: e.npm_package,
                recorded: recordedVer,
                latest: meta.version,
                source: 'cli:--allow-version-drift',
                reason: 'Explicit CLI exemption passed for this run',
              });
            } else if (matchesFileException) {
              approvedVersionExceptions.push({
                id: e.id,
                package: e.npm_package,
                recorded: recordedVer,
                latest: meta.version,
                source: exceptionsPath,
                reason: fileExc.reason,
                expires_on: fileExc.expires_on || null,
              });
            } else {
              unexpectedVersionDrifts.push({
                id: e.id,
                package: e.npm_package,
                recorded: recordedVer,
                latest: meta.version,
                npmLicense: meta.license || null,
              });
            }
          }
        } catch (err) {
          linkFailures.push({ id: e.id, field: 'npm_package', url: npmUrl, status: 'PARSE_ERR', error: err.message });
        }
      }
    }

    if (e.repository_url && e.repository_url.startsWith('https://github.com/')) {
      const slug = e.repository_url.replace('https://github.com/', '').replace(/\/+$/, '');
      if (slug.split('/').length === 2) {
        const ghUrl = `${ghBase}/repos/${slug}`;
        const ghHeaders = {
          Accept: 'application/vnd.github+json',
          ...(ghToken ? { Authorization: `Bearer ${ghToken}` } : {}),
        };
        const r = await fetchWithTimeout(ghUrl, ghHeaders);
        if (r.ok) {
          try {
            const gh = await r.res.json();
            const spdx = gh.license?.spdx_id ?? null;
            githubChecks.verified++;
            githubChecks.entries.push({ id: e.id, status: 'verified', httpStatus: r.status, spdx });
            if (e.licence_class === 'PERMISSIVE' && spdx && !PERMISSIVE_SPDX.has(spdx)) {
              licenceAlerts.push({ id: e.id, note: `PERMISSIVE entry returned GitHub SPDX=${spdx}; human review needed` });
            }
          } catch (err) {
            githubChecks.failed++;
            githubChecks.entries.push({ id: e.id, status: 'failed', httpStatus: r.status, error: err.message });
          }
        } else {
          try {
            await r.res?.body?.cancel();
          } catch {
            // ignore
          }
          if (r.status === 'ERR') {
            githubChecks.unavailable++;
            githubChecks.entries.push({ id: e.id, status: 'unavailable', httpStatus: r.status, error: r.error || '' });
          } else if (r.status === 403 || r.status === 429) {
            githubChecks.unknown++;
            githubChecks.entries.push({ id: e.id, status: 'unknown', httpStatus: r.status, note: 'GitHub API rate-limited or auth required; set GITHUB_TOKEN' });
          } else {
            githubChecks.failed++;
            githubChecks.entries.push({ id: e.id, status: 'failed', httpStatus: r.status });
          }
        }
      }
    }
  }
}

const strictFailedConditions = [];
if (stale.length > 0) strictFailedConditions.push(`stale_entries=${stale.length}`);
if (linkFailures.length > 0) strictFailedConditions.push(`broken_urls=${linkFailures.length}`);
if (unexpectedVersionDrifts.length > 0) strictFailedConditions.push(`unexpected_npm_version_drift=${unexpectedVersionDrifts.length}`);
if (licenceAlerts.length > 0) strictFailedConditions.push(`licence_alerts=${licenceAlerts.length}`);
if (githubChecks.failed > 0) strictFailedConditions.push(`github_api_failures=${githubChecks.failed}`);
if (githubChecks.unknown > 0 && !allowRateLimited) {
  strictFailedConditions.push(`github_api_rate_limited=${githubChecks.unknown}`);
}

const report = {
  checkedAt: new Date().toISOString(),
  schemaVersion: index.schema_version,
  totalEntries: index.entries.length,
  networkChecked: useNetwork,
  strict,
  maxAgeDays,
  staleCount: stale.length,
  stale,
  linkFailureCount: linkFailures.length,
  linkFailures,
  unexpectedVersionDriftCount: unexpectedVersionDrifts.length,
  unexpectedVersionDrifts,
  approvedVersionExceptionCount: approvedVersionExceptions.length,
  approvedVersionExceptions,
  expiredExceptionCount: expiredExceptions.length,
  expiredExceptions,
  licenceAlertCount: licenceAlerts.length,
  licenceAlerts,
  githubChecks,
  strictPassed: strictFailedConditions.length === 0,
  strictFailedConditions,
  policyNote: 'Automated checks never grant legal clearance or auto-upgrade licence classifications from HTTP or package responses; human review required.',
};

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Catalogue Verification (${index.schema_version}, ${index.entries.length} entries, network=${useNetwork}, strict=${strict})`);
  console.log(`- Stale entries (> ${maxAgeDays}d): ${stale.length}`);
  for (const s of stale) console.log(`  * ${s.id}: last_verified=${s.last_verified} (${s.ageDays ?? s.reason})`);
  if (useNetwork) {
    console.log(`- Broken URLs / npm lookups: ${linkFailures.length}`);
    for (const f of linkFailures) console.log(`  * ${f.id}.${f.field}: ${f.status} ${f.url}`);
    console.log(`- Unexpected npm Version Drifts: ${unexpectedVersionDrifts.length}`);
    for (const v of unexpectedVersionDrifts) console.log(`  * ${v.id} (${v.package}): recorded=${v.recorded} -> latest=${v.latest}`);
    console.log(`- Approved Version Exceptions Applied: ${approvedVersionExceptions.length}`);
    for (const ex of approvedVersionExceptions) console.log(`  * ${ex.id} (${ex.package}): ${ex.recorded} -> ${ex.latest} [${ex.source}: ${ex.reason}]`);
    if (expiredExceptions.length > 0) {
      console.log(`- Expired Version Exceptions Ignored: ${expiredExceptions.length}`);
      for (const exp of expiredExceptions) console.log(`  * ${exp.id}: expired_on=${exp.expires_on}`);
    }
    console.log(`- GitHub API Checks: verified=${githubChecks.verified}, unknown=${githubChecks.unknown}, unavailable=${githubChecks.unavailable}, failed=${githubChecks.failed}`);
    for (const g of githubChecks.entries.filter((x) => x.status !== 'verified')) {
      console.log(`  * ${g.id}: status=${g.status} (${g.httpStatus}${g.note ? ` — ${g.note}` : ''})`);
    }
    console.log(`- Licence Review Alerts: ${licenceAlerts.length}`);
    for (const a of licenceAlerts) console.log(`  * ${a.id}: ${a.note}`);
  }
  if (strict && strictFailedConditions.length > 0) {
    console.error(`STRICT VERIFICATION FAILED: ${strictFailedConditions.join(', ')}`);
  }
}

if (strict && strictFailedConditions.length > 0) {
  process.exit(1);
}
