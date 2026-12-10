#!/usr/bin/env node
// Repeatable catalogue verification & staleness-reporting tool (zero external dependencies).
// Checks schema dates offline by default; pass --network to check HTTP link availability, moved repos,
// GitHub SPDX metadata, and npm registry versions.
// IMPORTANT: Never auto-promotes or rewrites licence classifications from HTTP 200 alone; human review required.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rawArgs = process.argv.slice(2);
if (rawArgs.includes('-h') || rawArgs.includes('--help')) {
  console.log([
    'Usage: node scripts/verify-catalogue.mjs [options]',
    '  --network              Query npm registry, GitHub API, and licence/source URLs',
    '  --strict               Exit non-zero if stale entries or network discrepancies are found',
    '  --max-age-days <N>     Flag entries older than N days (default: 90)',
    '  --json                 Emit JSON report',
  ].join('\n'));
  process.exit(0);
}

const useNetwork = rawArgs.includes('--network');
const strict = rawArgs.includes('--strict');
const asJson = rawArgs.includes('--json');
let maxAgeDays = 90;
const ageIdx = rawArgs.indexOf('--max-age-days');
if (ageIdx !== -1) {
  const n = Number(rawArgs[ageIdx + 1]);
  if (!Number.isFinite(n) || n <= 0) {
    console.error('Error: --max-age-days requires a positive integer.');
    process.exit(1);
  }
  maxAgeDays = n;
}

const here = dirname(fileURLToPath(import.meta.url));
const indexPath = join(here, '..', 'catalogue', 'index.json');
const index = JSON.parse(readFileSync(indexPath, 'utf8'));
const now = Date.now();
const stale = [];
const linkFailures = [];
const versionDrifts = [];
const licenceAlerts = [];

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

async function checkUrl(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12_000);
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: ctrl.signal,
      headers: { 'User-Agent': 'animation-resource-library-maintainer/2.1' },
    });
    return { ok: res.ok, status: res.status, finalUrl: res.url };
  } catch (err) {
    return { ok: false, status: 'ERR', error: err.message };
  } finally {
    clearTimeout(timer);
  }
}

if (useNetwork) {
  for (const e of index.entries) {
    for (const field of ['licence_url', 'source_url', 'repository_url']) {
      const u = e[field];
      if (!u) continue;
      const r = await checkUrl(u);
      if (!r.ok) {
        linkFailures.push({ id: e.id, field, url: u, status: r.status, error: r.error || '' });
      }
    }

    if (e.npm_package) {
      const r = await checkUrl(`https://registry.npmjs.org/${encodeURIComponent(e.npm_package)}/latest`);
      if (r.ok) {
        try {
          const ctrl = new AbortController();
          setTimeout(() => ctrl.abort(), 12_000);
          const meta = await (await fetch(`https://registry.npmjs.org/${e.npm_package}/latest`, { signal: ctrl.signal })).json();
          const recordedVer = (e.version || '').split(' ')[0];
          if (meta.version && recordedVer && meta.version !== recordedVer && /^\d+\.\d+\.\d+/.test(recordedVer)) {
            versionDrifts.push({ id: e.id, package: e.npm_package, recorded: recordedVer, latest: meta.version, npmLicense: meta.license });
          }
        } catch {
          // Ignore transient JSON read errors beyond initial URL check
        }
      }
    }

    if (e.repository_url && e.repository_url.startsWith('https://github.com/')) {
      const slug = e.repository_url.replace('https://github.com/', '').replace(/\/+$/, '');
      if (slug.split('/').length === 2) {
        try {
          const ctrl = new AbortController();
          setTimeout(() => ctrl.abort(), 12_000);
          const res = await fetch(`https://api.github.com/repos/${slug}`, {
            signal: ctrl.signal,
            headers: { 'User-Agent': 'animation-resource-library-maintainer/2.1', Accept: 'application/vnd.github+json' },
          });
          if (res.ok) {
            const gh = await res.json();
            const spdx = gh.license?.spdx_id ?? null;
            if (e.licence_class === 'PERMISSIVE' && spdx && !['MIT', 'ISC', 'Apache-2.0', 'CC0-1.0', 'BSD-2-Clause', 'BSD-3-Clause'].includes(spdx)) {
              licenceAlerts.push({ id: e.id, note: `PERMISSIVE entry returned GitHub SPDX=${spdx}; human review needed` });
            }
          }
        } catch {
          // Rate limits on unauthenticated GitHub API should not mutate licence classifications
        }
      }
    }
  }
}

const report = {
  checkedAt: new Date().toISOString(),
  schemaVersion: index.schema_version,
  totalEntries: index.entries.length,
  networkChecked: useNetwork,
  maxAgeDays,
  staleCount: stale.length,
  stale,
  linkFailureCount: linkFailures.length,
  linkFailures,
  versionDriftCount: versionDrifts.length,
  versionDrifts,
  licenceAlertCount: licenceAlerts.length,
  licenceAlerts,
  policyNote: 'Automated checks report freshness & URL status only; never auto-upgrade licences without human review.',
};

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Catalogue Verification (${index.schema_version}, ${index.entries.length} entries, network=${useNetwork})`);
  console.log(`- Stale entries (> ${maxAgeDays}d): ${stale.length}`);
  for (const s of stale) console.log(`  * ${s.id}: last_verified=${s.last_verified} (${s.ageDays ?? s.reason})`);
  if (useNetwork) {
    console.log(`- Broken URLs: ${linkFailures.length}`);
    for (const f of linkFailures) console.log(`  * ${f.id}.${f.field}: ${f.status} ${f.url}`);
    console.log(`- npm Version Drifts: ${versionDrifts.length}`);
    for (const v of versionDrifts) console.log(`  * ${v.id} (${v.package}): recorded=${v.recorded} -> latest=${v.latest}`);
    console.log(`- Licence Review Alerts: ${licenceAlerts.length}`);
    for (const a of licenceAlerts) console.log(`  * ${a.id}: ${a.note}`);
  }
}

if (strict && (stale.length > 0 || linkFailures.length > 0 || licenceAlerts.length > 0)) {
  process.exit(1);
}
