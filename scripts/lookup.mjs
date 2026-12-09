#!/usr/bin/env node
// Zero-dependency lookup helper for animation-resource-library (UDI-integrated or standalone).
// Usage:
//   node scripts/lookup.mjs [--framework react|nextjs|vite|astro|vue|svelte|vanilla|html]
//                           [--category animation-engine|animated-component|interaction-pattern|template]
//                           [--engine native|motion|gsap|auto-animate|animejs|lenis|dotlottie|rive]
//                           [--licence PERMISSIVE|PERMISSIVE_WITH_CONDITIONS|...]
//                           [--permissive-only] [--include-paid] [--include-discovery] [--include-excluded]
//                           [--q keyword] [--limit 3] [--json]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rawArgs = process.argv.slice(2);
if (rawArgs.includes('-h') || rawArgs.includes('--help')) {
  console.log('Usage: node scripts/lookup.mjs [--framework fw] [--category cat] [--engine eng] [--licence class] [--permissive-only] [--q term] [--limit 3] [--include-paid] [--include-discovery] [--include-excluded] [--json]');
  process.exit(0);
}

const args = [...rawArgs];
const flag = (name, def = null) => {
  const i = args.indexOf('--' + name);
  if (i === -1) return def;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const hasFlag = (name) => {
  const i = args.indexOf('--' + name);
  if (i === -1) return false;
  args.splice(i, 1);
  return true;
};

const FW_ALIAS = {
  nuxt: 'vue',
  vuejs: 'vue',
  sveltekit: 'svelte',
  svelte5: 'svelte',
  html: 'vanilla',
  js: 'vanilla',
  next: 'nextjs',
  reactjs: 'react',
};
const rawFw = flag('framework')?.toLowerCase();
const fw = rawFw ? (FW_ALIAS[rawFw] || rawFw) : null;
const cat = flag('category')?.toLowerCase();
const engine = flag('engine')?.toLowerCase();
const licence = flag('licence')?.toUpperCase();
const query = flag('q')?.toLowerCase();
const permissiveOnly = hasFlag('permissive-only');
const includePaid = hasFlag('include-paid');
const includeDiscovery = hasFlag('include-discovery');
const includeExcluded = hasFlag('include-excluded');
const asJson = hasFlag('json');
const limit = Math.min(3, Math.max(1, Number(flag('limit', '3')) || 3));

const here = dirname(fileURLToPath(import.meta.url));
const index = JSON.parse(readFileSync(join(here, '..', 'catalogue', 'index.json'), 'utf8'));

let results = index.entries.filter((e) => {
  if (!includeExcluded && (e.licence_class === 'EXCLUDED' || e.licence_class === 'UNVERIFIED' || e.category === 'excluded')) {
    return false;
  }
  if (!includePaid && e.licence_class === 'PAID_FEATURE_REQUIRED') return false;
  if (!includeDiscovery && e.category === 'discovery-only') return false;
  if (fw && !e.frameworks.includes(fw) && (!rawFw || !e.frameworks.includes(rawFw))) return false;
  if (cat && e.category !== cat) return false;
  if (engine && e.engine !== engine) return false;
  if (licence && e.licence_class !== licence) return false;
  if (permissiveOnly && e.licence_class !== 'PERMISSIVE') return false;
  if (query) {
    const hay = `${e.id} ${e.name} ${e.category} ${e.engine} ${e.frameworks.join(' ')} ${e.notes}`.toLowerCase();
    if (!hay.includes(query)) return false;
  }
  return true;
});

const totalMatched = results.length;
results = results.slice(0, limit);

if (asJson) {
  console.log(JSON.stringify({ totalMatched, returned: results.length, maxCap: 3, results }, null, 2));
} else {
  const hint = totalMatched > limit && !cat ? ' · narrow with --category animation-engine|animated-component|interaction-pattern|template' : '';
  console.log(`Matches: ${totalMatched} (returning top ${results.length}, max 3${hint})`);
  for (const r of results) {
    console.log(`\n- [${r.id}] ${r.name} (${r.category})`);
    console.log(`  Frameworks: ${r.frameworks.join(', ')} | Engine: ${r.engine} | Deps: ${r.dependencies.join(', ') || 'none'}`);
    console.log(`  Licence: ${r.licence_class} (${r.licence_name}) | Commercial: ${r.commercial_use} | Attribution: ${r.attribution}`);
    console.log(`  Source: ${r.source_url} | Doc: ${r.catalogue_doc}`);
    console.log(`  Notes: ${r.notes}`);
  }
}
