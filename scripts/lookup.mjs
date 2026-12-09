#!/usr/bin/env node
// Zero-dependency decision & lookup helper for animation-resource-library (UDI-integrated or standalone).
// Considers framework, interaction type, complexity, performance budget, accessibility,
// commercial licence constraints, and existing project dependencies—enforcing native-first output.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rawArgs = process.argv.slice(2);
if (rawArgs.includes('-h') || rawArgs.includes('--help')) {
  console.log([
    'Usage: node scripts/lookup.mjs [options]',
    '  --framework <react|nextjs|vite|astro|vue|svelte|vanilla|nuxt|sveltekit|html>',
    '  --category <animation-engine|animated-component|interaction-pattern|template>',
    '  --interaction <reveal|stagger|dialog|popover|accordion|layout-reorder|shared-element|page-transition|scroll-scrub|parallax|text|card|navigation|drag|cursor|loading|micro-interaction|template-docs|template-admin|template-marketing>',
    '  --complexity <native|low|medium|high>  --perf <zero-runtime|lightweight|moderate|heavy-webgl-risk>',
    '  --commercial-use <standard|saas-resell-ui|no-code-builder>  --deps <pkg1,pkg2>',
    '  --a11y-strict  --permissive-only  --allow-external-fallback  --q <term>  --limit <1..3>  --json',
    '  Audit flags (excluded from free core by default): --include-paid --include-discovery --include-excluded',
  ].join('\n'));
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

const FW_ALIAS = { nuxt: 'vue', vuejs: 'vue', sveltekit: 'svelte', svelte5: 'svelte', html: 'vanilla', js: 'vanilla', next: 'nextjs', reactjs: 'react' };
const rawFw = flag('framework')?.toLowerCase();
const fw = rawFw ? (FW_ALIAS[rawFw] || rawFw) : null;
const cat = flag('category')?.toLowerCase();
const interaction = flag('interaction')?.toLowerCase();
const engineFilter = flag('engine')?.toLowerCase();
const complexity = flag('complexity')?.toLowerCase();
const perf = flag('perf')?.toLowerCase();
const licence = flag('licence')?.toUpperCase();
const commercialUse = (flag('commercial-use', 'standard')).toLowerCase();
const depsRaw = flag('deps', '');
const existingDeps = depsRaw ? depsRaw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean) : [];
const query = flag('q')?.toLowerCase();
const a11yStrict = hasFlag('a11y-strict');
const permissiveOnly = hasFlag('permissive-only');
const allowExternalFallback = hasFlag('allow-external-fallback');
const includePaid = hasFlag('include-paid');
const includeDiscovery = hasFlag('include-discovery');
const includeExcluded = hasFlag('include-excluded');
const asJson = hasFlag('json');
const limit = Math.min(3, Math.max(1, Number(flag('limit', '3')) || 3));

const RECIPE_MAP = {
  reveal: ['recipes/staggered-scroll-reveals.md'],
  stagger: ['recipes/staggered-scroll-reveals.md'],
  dialog: ['recipes/modal-dialog-popover-transitions.md'],
  popover: ['recipes/modal-dialog-popover-transitions.md'],
  accordion: ['recipes/expand-collapse-disclosure.md'],
  disclosure: ['recipes/expand-collapse-disclosure.md'],
  'layout-reorder': ['recipes/layout-list-reordering.md'],
  'page-transition': ['recipes/page-transitions.md'],
  'shared-element': ['recipes/shared-element-transitions.md'],
  'scroll-scrub': ['recipes/scroll-parallax-storytelling.md'],
  parallax: ['recipes/scroll-parallax-storytelling.md'],
  navigation: ['recipes/navigation-active-indicators.md'],
  text: ['recipes/text-typography-choreography.md'],
  card: ['recipes/card-image-interactions.md'],
  drag: ['recipes/pointer-drag-gestures.md'],
  cursor: ['recipes/pointer-drag-gestures.md'],
  loading: ['recipes/microinteractions-loading-feedback.md'],
  'micro-interaction': ['recipes/microinteractions-loading-feedback.md'],
};

// Interactions solved cleanly with 0 external animation dependencies unless higher complexity is demanded
const NATIVE_SOLVED = new Set([
  'reveal', 'stagger', 'dialog', 'popover', 'accordion', 'disclosure',
  'page-transition', 'navigation', 'card', 'drag', 'loading', 'micro-interaction',
  ...(fw === 'vue' || fw === 'svelte' ? ['layout-reorder'] : []),
]);

const PERF_RANK = { 'zero-runtime': 0, lightweight: 1, moderate: 2, 'heavy-webgl-risk': 3 };
const COMP_RANK = { native: 0, low: 1, medium: 2, high: 3 };
const A11Y_SCORE = { 'native-floor': 4, 'high-aria': 3, 'audit-per-snippet': 0 };

const here = dirname(fileURLToPath(import.meta.url));
const index = JSON.parse(readFileSync(join(here, '..', 'catalogue', 'index.json'), 'utf8'));
const recipes = interaction && RECIPE_MAP[interaction] ? RECIPE_MAP[interaction] : [];
const nativeSufficient = Boolean(
  interaction && NATIVE_SOLVED.has(interaction) && (!complexity || complexity === 'native' || complexity === 'low') && cat !== 'template' && cat !== 'animated-component'
);

const hasMotionDep = existingDeps.some((d) => d === 'motion' || d === 'framer-motion' || d === 'motion-v');
const hasGsapDep = existingDeps.includes('gsap');

let filtered = index.entries.filter((e) => {
  if (!includeExcluded && (e.licence_class === 'EXCLUDED' || e.licence_class === 'UNVERIFIED' || e.category === 'excluded')) return false;
  if (!includePaid && e.licence_class === 'PAID_FEATURE_REQUIRED') return false;
  if (!includeDiscovery && e.category === 'discovery-only') return false;
  if (fw && !e.frameworks.includes(fw) && (!rawFw || !e.frameworks.includes(rawFw))) return false;
  if (cat && e.category !== cat) return false;
  if (engineFilter && e.engine !== engineFilter) return false;
  if (licence && e.licence_class !== licence) return false;
  if (permissiveOnly && e.licence_class !== 'PERMISSIVE') return false;

  // Hard commercial restriction checks
  const constraints = e.commercial_constraints || [];
  if (commercialUse === 'no-code-builder' && constraints.includes('no-code-builder-prohibited')) return false;
  if (commercialUse === 'saas-resell-ui' && constraints.includes('resale-as-ui-kit-prohibited')) return false;

  // Performance ceiling gate
  if (perf && (PERF_RANK[e.performance_profile] ?? 2) > (PERF_RANK[perf] ?? 2)) return false;

  // Accessibility strictness gate on third-party widget collections
  if (a11yStrict && e.accessibility_score === 'audit-per-snippet' && e.category === 'animated-component') return false;

  if (interaction && !(e.interaction_types || []).includes(interaction)) return false;
  if (query) {
    const hay = `${e.id} ${e.name} ${e.category} ${e.engine} ${e.provides || ''} ${(e.interaction_types || []).join(' ')} ${e.notes}`.toLowerCase();
    if (!hay.includes(query)) return false;
  }
  return true;
});

// Score instead of returning naive file order
filtered = filtered
  .map((e) => {
    let score = 0;
    if (fw && e.frameworks.includes(fw)) score += 3;
    if (interaction && (e.interaction_types || []).includes(interaction)) score += 5;
    if (e.licence_class === 'PERMISSIVE') score += 2;
    score += A11Y_SCORE[e.accessibility_score] ?? 0;
    score += Math.max(0, 3 - (PERF_RANK[e.performance_profile] ?? 2));
    if (complexity && COMP_RANK[e.complexity] !== undefined) {
      const diff = Math.abs(COMP_RANK[e.complexity] - COMP_RANK[complexity]);
      score += Math.max(0, 4 - diff * 2);
    }
    // Reuse installed animation engine; penalize adding a competing primary engine
    if (hasMotionDep) {
      if (e.engine === 'motion') score += 7;
      if (e.engine === 'gsap' || e.engine === 'animejs' || e.engine === 'auto-animate') score -= 6;
    }
    if (hasGsapDep) {
      if (e.engine === 'gsap') score += 7;
      if (e.engine === 'motion' || e.engine === 'animejs') score -= 6;
    }
    if (e.id === 'native-css-waapi' && (!cat || cat === 'animation-engine') && complexity !== 'high') score += 2;
    return { entry: e, score };
  })
  .sort((a, b) => b.score - a.score)
  .map((x) => x.entry);

// Native-first gate: if native CSS/framework built-in solves it cleanly, recommend 0 new external libs unless forced
let results = filtered;
if (nativeSufficient && !allowExternalFallback) {
  results = filtered.filter((e) => e.id === 'native-css-waapi' || e.id === 'udi-local-vault');
}
const totalMatched = results.length;
results = results.slice(0, limit);

if (asJson) {
  console.log(JSON.stringify({
    nativeSufficient,
    externalDependenciesNeeded: !nativeSufficient,
    recommendedRecipes: recipes,
    totalMatched,
    returned: results.length,
    maxCap: 3,
    results,
  }, null, 2));
} else {
  if (nativeSufficient && !allowExternalFallback) {
    console.log('NATIVE-FIRST PASS: Target interaction is solved with 0 new external npm dependencies.');
  }
  if (recipes.length) {
    console.log(`Recommended Recipes: ${recipes.join(', ')}`);
  }
  const hint = totalMatched > limit && !cat ? ' · narrow with --category animation-engine|animated-component|interaction-pattern|template' : '';
  console.log(`Matches: ${totalMatched} (returning top ${results.length}, max 3${hint})`);
  for (const r of results) {
    console.log(`\n- [${r.id}] ${r.name} (${r.category} | complexity=${r.complexity} | perf=${r.performance_profile} | a11y=${r.accessibility_score})`);
    console.log(`  Provides: ${r.provides}`);
    console.log(`  Frameworks: ${r.frameworks.join(', ')} | Engine: ${r.engine} | Install: ${r.install_method}`);
    console.log(`  Licence: ${r.licence_class} (${r.licence_name}) | File: ${r.licence_url}`);
    console.log(`  Notes: ${r.notes}`);
  }
}
