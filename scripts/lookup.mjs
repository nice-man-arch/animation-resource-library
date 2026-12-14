#!/usr/bin/env node
// Zero-dependency decision & lookup helper for animation-resource-library (UDI-integrated or standalone).
// Enforces strict argument validation (non-zero exit on invalid input), conditional UDI companion availability,
// commercial licence boundaries, existing dependency reuse, and native-first output.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const VALID_FRAMEWORKS = ['react', 'nextjs', 'vite', 'astro', 'vue', 'svelte', 'vanilla'];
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
const VALID_CATEGORIES = [
  'animation-engine',
  'utility-library',
  'animated-component',
  'section-library',
  'interaction-pattern',
  'template',
  'reference-only',
  'discovery-only',
  'excluded',
];
const VALID_RESOURCE_KINDS = [
  'animation-engine',
  'utility-library',
  'component-library',
  'section-library',
  'page-template',
  'full-website-template',
  'reference-only',
];
const VALID_INTERACTIONS = [
  'reveal',
  'stagger',
  'dialog',
  'popover',
  'accordion',
  'disclosure',
  'layout-reorder',
  'shared-element',
  'page-transition',
  'scroll-scrub',
  'parallax',
  'navigation',
  'text',
  'card',
  'drag',
  'cursor',
  'loading',
  'micro-interaction',
  'vector-lottie',
  'vector-rive',
  'template-docs',
  'template-admin',
  'template-marketing',
];
const VALID_ENGINES = ['native', 'motion', 'gsap', 'auto-animate', 'animejs', 'lenis', 'dotlottie', 'rive', 'varies', 'aos'];
const VALID_COMPLEXITIES = ['native', 'low', 'medium', 'high'];
const VALID_PERF = ['zero-runtime', 'lightweight', 'moderate', 'heavy-webgl-risk'];
const VALID_LICENCES = [
  'PERMISSIVE',
  'PERMISSIVE_WITH_CONDITIONS',
  'ATTRIBUTION_REQUIRED',
  'PAID_FEATURE_REQUIRED',
  'UNVERIFIED',
  'EXCLUDED',
];
const VALID_COMMERCIAL_USE = ['standard', 'saas-resell-ui', 'no-code-builder'];
const VALID_MODES = ['auto', 'standalone', 'udi'];

const HELP_TEXT = [
  'Usage: node scripts/lookup.mjs [options]',
  '',
  'Filter & Decision Options:',
  `  --framework <name>       Canonical: ${VALID_FRAMEWORKS.join(' | ')}`,
  `                           Aliases:   ${Object.entries(FW_ALIAS).map(([k, v]) => `${k}->${v}`).join(', ')}`,
  `  --category <name>        ${VALID_CATEGORIES.join(' | ')}`,
  `  --resource-kind <kind>   ${VALID_RESOURCE_KINDS.join(' | ')}`,
  `  --interaction <type>     ${VALID_INTERACTIONS.join(' | ')}`,
  `  --engine <name>          ${VALID_ENGINES.join(' | ')}`,
  `  --complexity <level>     ${VALID_COMPLEXITIES.join(' | ')}`,
  `  --perf <budget>          ${VALID_PERF.join(' | ')}`,
  `  --licence <class>        ${VALID_LICENCES.join(' | ')}`,
  `  --commercial-use <mode>  ${VALID_COMMERCIAL_USE.join(' | ')} (default: standard)`,
  '  --deps <pkg1,pkg2>       Comma-separated existing project packages (e.g. motion,gsap)',
  '  --q <term>               Case-insensitive substring search in catalogue metadata',
  '  --limit <1..3>           Maximum returned entries (integer 1..3, default: 3)',
  '',
  'Mode & Output Flags:',
  `  --mode <mode>            ${VALID_MODES.join(' | ')} (default: auto)`,
  '  --udi-dir <path>         Explicit UDI directory containing SKILL.md (for UDI mode verification)',
  '  --design-file <path>     Read-only UDI DESIGN.md to validate required decisions (UDI mode only)',
  '  --a11y-strict            Exclude audit-per-snippet third-party component kits',
  '  --permissive-only        Restrict to pure PERMISSIVE (MIT/ISC/Apache/CC0) entries',
  '  --allow-external-fallback Return external matches even when native CSS/framework APIs suffice',
  '  --json                   Emit machine-readable JSON',
  '  -h, --help               Show this help text and exit 0',
  '',
  'Audit Inspection Opt-In Flags (excluded from approved zero-cost defaults):',
  '  --include-paid           Include PAID_FEATURE_REQUIRED entries (e.g. Rive paid editor exports)',
  '  --include-discovery      Include discovery-only entries (e.g. 21st.dev)',
  '  --include-excluded       Include EXCLUDED / UNVERIFIED entries (e.g. Aceternity UI, Cruip)',
  '',
  'Exit Codes:',
  '  0  Valid query (including valid queries with 0 matches)',
  '  1  Invalid argument, missing value, unknown flag, conflicting flags, or unavailable --mode udi',
  '',
  'Examples:',
  '  node scripts/lookup.mjs --framework astro --interaction accordion --complexity low',
  '  node scripts/lookup.mjs --framework react --category animated-component --perf lightweight --a11y-strict',
  '  node scripts/lookup.mjs --framework vanilla --category animation-engine --interaction scroll-scrub --complexity high --commercial-use no-code-builder',
  '  node scripts/lookup.mjs --framework nextjs --interaction shared-element --mode standalone --deps motion',
].join('\n');

const fail = (message, details = '') => {
  console.error(`Error: ${message}`);
  if (details) console.error(details);
  console.error('Run with --help for accepted options, valid values, and examples.');
  process.exit(1);
};

const rawArgs = process.argv.slice(2);
if (rawArgs.includes('-h') || rawArgs.includes('--help')) {
  console.log(HELP_TEXT);
  process.exit(0);
}

const VALUE_FLAGS = new Set([
  'framework',
  'category',
  'resource-kind',
  'interaction',
  'engine',
  'complexity',
  'perf',
  'licence',
  'commercial-use',
  'deps',
  'q',
  'limit',
  'mode',
  'udi-dir',
  'design-file',
]);

const BOOL_FLAGS = new Set([
  'a11y-strict',
  'permissive-only',
  'allow-external-fallback',
  'include-paid',
  'include-discovery',
  'include-excluded',
  'json',
]);

const FLAG_HINTS = {
  license: '--licence',
  'commercial': '--commercial-use',
  'perf-budget': '--perf',
  'search': '--q',
  'query': '--q',
};

const parsed = new Map();
const bools = new Set();

for (let i = 0; i < rawArgs.length; i++) {
  const token = rawArgs[i];
  if (!token.startsWith('-')) {
    fail(`Unexpected positional argument "${token}".`, 'All filters must use named --flag value options.');
  }

  let flagName = '';
  let inlineVal;
  const eqIdx = token.indexOf('=');
  if (eqIdx !== -1) {
    flagName = token.slice(2, eqIdx);
    inlineVal = token.slice(eqIdx + 1);
  } else if (token.startsWith('--')) {
    flagName = token.slice(2);
  } else {
    fail(`Unknown short flag "${token}".`, 'Supported short flag: -h (or use long --flags).');
  }

  if (BOOL_FLAGS.has(flagName)) {
    if (inlineVal !== undefined) {
      fail(`Boolean flag "--${flagName}" does not take a value ("${token}").`);
    }
    bools.add(flagName);
    continue;
  }

  if (!VALUE_FLAGS.has(flagName)) {
    const hint = FLAG_HINTS[flagName] ? ` Did you mean "${FLAG_HINTS[flagName]}"?` : '';
    fail(`Unknown option "--${flagName}".${hint}`);
  }

  if (parsed.has(flagName)) {
    fail(`Duplicate option "--${flagName}". Supply each filter once.`);
  }

  let val = inlineVal;
  if (val === undefined) {
    const next = rawArgs[i + 1];
    if (next === undefined || next.startsWith('-')) {
      fail(`Option "--${flagName}" requires a non-flag value.`);
    }
    val = next;
    i++;
  }

  if (val.trim() === '') {
    fail(`Option "--${flagName}" cannot be empty.`);
  }
  parsed.set(flagName, val.trim());
}

const checkEnum = (flagName, rawVal, allowed, transform = (s) => s.toLowerCase()) => {
  if (rawVal === undefined) return null;
  const v = transform(rawVal);
  if (!allowed.includes(v)) {
    fail(
      `Invalid value "${rawVal}" for --${flagName}.`,
      `Valid --${flagName} values: ${allowed.join(', ')}`
    );
  }
  return v;
};

const rawFwInput = parsed.get('framework')?.toLowerCase() ?? null;
let fw = null;
if (rawFwInput !== null) {
  const resolved = FW_ALIAS[rawFwInput] || rawFwInput;
  if (!VALID_FRAMEWORKS.includes(resolved)) {
    fail(
      `Invalid framework "${parsed.get('framework')}".`,
      `Valid --framework values: ${VALID_FRAMEWORKS.join(', ')} (aliases: ${Object.keys(FW_ALIAS).join(', ')})`
    );
  }
  fw = resolved;
}

const cat = checkEnum('category', parsed.get('category'), VALID_CATEGORIES);
const resourceKind = checkEnum('resource-kind', parsed.get('resource-kind'), VALID_RESOURCE_KINDS);
const rawInteraction = checkEnum('interaction', parsed.get('interaction'), VALID_INTERACTIONS);
const interactionForCatalogue = rawInteraction === 'disclosure' ? 'accordion' : rawInteraction;
const engineFilter = checkEnum('engine', parsed.get('engine'), VALID_ENGINES);
const complexity = checkEnum('complexity', parsed.get('complexity'), VALID_COMPLEXITIES);
const perf = checkEnum('perf', parsed.get('perf'), VALID_PERF);
const licence = checkEnum('licence', parsed.get('licence'), VALID_LICENCES, (s) => s.toUpperCase());
const commercialUse = checkEnum('commercial-use', parsed.get('commercial-use') ?? 'standard', VALID_COMMERCIAL_USE);
const mode = checkEnum('mode', parsed.get('mode') ?? 'auto', VALID_MODES);
const udiDirArg = parsed.get('udi-dir') ?? null;
const designFileArg = parsed.get('design-file') ?? null;

let limit = 3;
if (parsed.has('limit')) {
  const rawLimit = parsed.get('limit');
  if (!/^[123]$/.test(rawLimit)) {
    fail(`Invalid value "${rawLimit}" for --limit.`, 'Valid --limit values: integer 1, 2, or 3.');
  }
  limit = Number(rawLimit);
}

const depsRaw = parsed.get('deps') ?? '';
const existingDeps = depsRaw
  ? depsRaw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
  : [];
if (parsed.has('deps') && existingDeps.length === 0) {
  fail('Option "--deps" must list at least one package name (e.g. --deps motion,gsap).');
}

const query = parsed.get('q')?.toLowerCase() ?? null;
const a11yStrict = bools.has('a11y-strict');
const permissiveOnly = bools.has('permissive-only');
const allowExternalFallback = bools.has('allow-external-fallback');
const includePaid = bools.has('include-paid');
const includeDiscovery = bools.has('include-discovery');
const includeExcluded = bools.has('include-excluded');
const asJson = bools.has('json');

// Logical flag conflict validation
if (permissiveOnly && includeExcluded) {
  fail('Conflicting flags: --permissive-only cannot be combined with --include-excluded.');
}
if (permissiveOnly && includePaid) {
  fail('Conflicting flags: --permissive-only cannot be combined with --include-paid.');
}
if (permissiveOnly && includeDiscovery) {
  fail('Conflicting flags: --permissive-only cannot be combined with --include-discovery.');
}
if (permissiveOnly && licence && licence !== 'PERMISSIVE') {
  fail(`Conflicting flags: --permissive-only conflicts with --licence ${licence}.`);
}
if (mode === 'standalone' && udiDirArg) {
  fail('Conflicting flags: --mode standalone cannot be combined with --udi-dir.');
}
if (mode === 'standalone' && designFileArg) {
  fail('Conflicting flags: --mode standalone cannot be combined with --design-file.');
}
if (cat === 'excluded' && !includeExcluded) {
  fail('Option "--category excluded" requires --include-excluded so excluded entries are not silently hidden.');
}
if (cat === 'discovery-only' && !includeDiscovery) {
  fail('Option "--category discovery-only" requires --include-discovery so discovery-only entries are not silently hidden.');
}
if (licence === 'EXCLUDED' && !includeExcluded) {
  fail('Option "--licence EXCLUDED" requires --include-excluded.');
}
if (licence === 'UNVERIFIED' && !includeExcluded) {
  fail('Option "--licence UNVERIFIED" requires --include-excluded.');
}
if (licence === 'PAID_FEATURE_REQUIRED' && !includePaid) {
  fail('Option "--licence PAID_FEATURE_REQUIRED" requires --include-paid.');
}

const here = dirname(fileURLToPath(import.meta.url));
const skillRoot = resolve(here, '..');

// Verify UDI availability strictly from real installed SKILL.md paths
let detectedUdiPath = null;
if (udiDirArg) {
  const candidate = resolve(udiDirArg, 'SKILL.md');
  if (!existsSync(candidate)) {
    fail(`Provided --udi-dir "${udiDirArg}" does not contain SKILL.md.`);
  }
  detectedUdiPath = candidate;
} else if (mode !== 'standalone') {
  const candidates = [
    resolve(skillRoot, '..', 'ultimate-design-intelligence', 'SKILL.md'),
    resolve(process.cwd(), '.agents', 'skills', 'ultimate-design-intelligence', 'SKILL.md'),
    ...(process.env.UDI_SKILL_DIR ? [resolve(process.env.UDI_SKILL_DIR, 'SKILL.md')] : []),
  ];
  detectedUdiPath = candidates.find((p) => existsSync(p)) || null;
}

if (mode === 'udi' && !detectedUdiPath) {
  fail(
    'UDI-integrated mode requested (--mode udi), but no ultimate-design-intelligence/SKILL.md installation was found.',
    'Use --mode standalone for standalone operation or pass --udi-dir <path> if UDI lives in a custom directory.'
  );
}

const effectiveMode = mode === 'standalone' ? 'standalone' : detectedUdiPath ? 'udi' : 'standalone';
const udiAvailable = effectiveMode === 'udi';

let designFileResolved = null;
let designDecisions = null;
if (designFileArg) {
  if (effectiveMode !== 'udi') {
    fail('Option "--design-file" requires UDI-integrated mode (--mode udi or detected UDI installation).');
  }
  designFileResolved = resolve(process.cwd(), designFileArg);
  if (!existsSync(designFileResolved)) {
    fail(`Provided --design-file "${designFileArg}" does not exist.`);
  }
  const rawDesign = readFileSync(designFileResolved, 'utf8');
  const requiredFields = ['Animation Level', 'Palette', 'Typography', 'Layout Direction'];
  const conflicts = [];
  designDecisions = {};
  for (const field of requiredFields) {
    const escaped = field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`^(?:[-*]\\s*)?(?:\\*\\*)?${escaped}(?:\\*\\*)?\\s*:\\s*(.+)$`, 'gim');
    const matches = [...rawDesign.matchAll(re)]
      .map((m) => m[1].replace(/\*\*/g, '').trim())
      .filter(Boolean);
    const unique = [...new Set(matches.map((v) => v.toLowerCase()))];
    if (matches.length === 0) {
      conflicts.push({ kind: 'missing', decision: field, reason: 'Required decision is absent from DESIGN.md.' });
    } else if (unique.length > 1) {
      conflicts.push({ kind: 'contradictory', decision: field, reason: `Conflicting values found: ${matches.join(' vs ')}` });
    } else if (/^(tbd|todo|unresolved|pending|unknown|\?+)$/i.test(matches[0])) {
      conflicts.push({ kind: 'missing', decision: field, reason: `Decision is unresolved ("${matches[0]}").` });
    } else if (/\b(either|tbd|ambiguous|undecided)\b/i.test(matches[0])) {
      conflicts.push({ kind: 'ambiguous', decision: field, reason: `Decision is ambiguous ("${matches[0]}").` });
    } else {
      designDecisions[field] = matches[0];
    }
  }
  if (conflicts.length > 0) {
    for (const c of conflicts) {
      console.error(`ARL_UDI_DECISION_CONFLICT: ${c.kind} ${c.decision}: ${c.reason}`);
    }
    if (asJson) {
      console.log(JSON.stringify({ mode: effectiveMode, udiAvailable, designFile: designFileResolved, conflicts }, null, 2));
    }
    process.exit(1);
  }
}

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

const NATIVE_SOLVED = new Set([
  'reveal', 'stagger', 'dialog', 'popover', 'accordion', 'disclosure',
  'page-transition', 'navigation', 'text', 'scroll-scrub', 'parallax',
  'card', 'drag', 'loading', 'micro-interaction',
  ...(fw === 'vue' || fw === 'svelte' ? ['layout-reorder'] : []),
]);

const PERF_RANK = { 'zero-runtime': 0, lightweight: 1, moderate: 2, 'heavy-webgl-risk': 3 };
const COMP_RANK = { native: 0, low: 1, medium: 2, high: 3 };
const A11Y_SCORE = { 'native-floor': 4, 'high-aria': 3, 'audit-per-snippet': 0 };

const index = JSON.parse(readFileSync(join(skillRoot, 'catalogue', 'index.json'), 'utf8'));
const recipes = rawInteraction && RECIPE_MAP[rawInteraction] ? RECIPE_MAP[rawInteraction] : [];
const nativeSufficient = Boolean(
  rawInteraction &&
    NATIVE_SOLVED.has(rawInteraction) &&
    (!complexity || complexity === 'native' || complexity === 'low') &&
    cat !== 'template' &&
    cat !== 'section-library' &&
    cat !== 'animated-component' &&
    !resourceKind?.includes('template') &&
    resourceKind !== 'section-library' &&
    resourceKind !== 'component-library'
);

const hasMotionDep = existingDeps.some((d) => d === 'motion' || d === 'framer-motion' || d === 'motion-v');
const hasGsapDep = existingDeps.includes('gsap');

let filtered = index.entries.filter((e) => {
  const isUdiCompanion = e.availability === 'udi-companion' || e.standalone_eligible === false;

  // Hard UDI-companion boundary: never available in standalone mode or when UDI is absent
  if (isUdiCompanion) {
    if (!udiAvailable || effectiveMode !== 'udi') return false;
  } else if (!includeExcluded && e.licence_class === 'UNVERIFIED') {
    return false;
  }

  if (!includeExcluded && (e.licence_class === 'EXCLUDED' || e.category === 'excluded')) return false;
  if (!includePaid && e.licence_class === 'PAID_FEATURE_REQUIRED') return false;
  if (!includeDiscovery && e.category === 'discovery-only') return false;
  if (fw && !e.frameworks.includes(fw) && (!rawFwInput || !e.frameworks.includes(rawFwInput))) return false;
  if (cat && e.category !== cat) return false;
  if (resourceKind && e.resource_kind !== resourceKind) return false;
  if (engineFilter && e.engine !== engineFilter) return false;
  if (licence && e.licence_class !== licence) return false;
  if (permissiveOnly && e.licence_class !== 'PERMISSIVE') return false;

  const constraints = e.commercial_constraints || [];
  if (commercialUse === 'no-code-builder' && constraints.includes('no-code-builder-prohibited')) return false;
  if (commercialUse === 'saas-resell-ui' && constraints.includes('resale-as-ui-kit-prohibited')) return false;

  if (perf && (PERF_RANK[e.performance_profile] ?? 2) > (PERF_RANK[perf] ?? 2)) return false;
  if (a11yStrict && e.accessibility_score === 'audit-per-snippet' && e.category === 'animated-component') return false;

  if (interactionForCatalogue && !(e.interaction_types || []).includes(interactionForCatalogue)) return false;
  if (query) {
    const hay = `${e.id} ${e.name} ${e.category} ${e.engine} ${e.provides || ''} ${(e.interaction_types || []).join(' ')} ${e.notes}`.toLowerCase();
    if (!hay.includes(query)) return false;
  }
  return true;
});

filtered = filtered
  .map((e) => {
    let score = 0;
    if (fw && e.frameworks.includes(fw)) score += 3;
    if (interactionForCatalogue && (e.interaction_types || []).includes(interactionForCatalogue)) score += 5;
    if (e.licence_class === 'PERMISSIVE') score += 2;
    score += A11Y_SCORE[e.accessibility_score] ?? 0;
    score += Math.max(0, 3 - (PERF_RANK[e.performance_profile] ?? 2));
    if (complexity && COMP_RANK[e.complexity] !== undefined) {
      const diff = Math.abs(COMP_RANK[e.complexity] - COMP_RANK[complexity]);
      score += Math.max(0, 4 - diff * 2);
    }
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

let results = filtered;
if (nativeSufficient && !allowExternalFallback) {
  results = filtered.filter((e) => e.id === 'native-css-waapi' || (udiAvailable && e.id === 'udi-local-vault'));
}
const totalMatched = results.length;
results = results.slice(0, limit);

if (asJson) {
  console.log(
    JSON.stringify(
      {
        mode: effectiveMode,
        udiAvailable,
        ...(designFileResolved ? { designFile: designFileResolved, designDecisions } : {}),
        nativeSufficient,
        externalDependenciesNeeded: !nativeSufficient,
        recommendedRecipes: recipes,
        totalMatched,
        returned: results.length,
        maxCap: 3,
        results,
      },
      null,
      2
    )
  );
} else {
  console.log(`Mode: ${effectiveMode} (UDI companion detected: ${udiAvailable ? 'yes' : 'no'})`);
  if (nativeSufficient && !allowExternalFallback) {
    console.log('NATIVE-FIRST PASS: Target interaction is solved with 0 new external npm dependencies.');
  }
  if (recipes.length) {
    console.log(`Recommended Recipes: ${recipes.join(', ')}`);
  }
  const hint = totalMatched > limit && !cat ? ' · narrow with --category animation-engine|animated-component|interaction-pattern|template' : '';
  console.log(`Matches: ${totalMatched} (returning top ${results.length}, max 3${hint})`);
  for (const r of results) {
    console.log(`\n- [${r.id}] ${r.name} (${r.category} | kind=${r.resource_kind} | complexity=${r.complexity} | perf=${r.performance_profile} | a11y=${r.accessibility_score})`);
    console.log(`  Provides: ${r.provides}`);
    console.log(`  Frameworks: ${r.frameworks.join(', ')} | Engine: ${r.engine} | Install: ${r.install_method}`);
    console.log(`  Licence: ${r.licence_class} (${r.licence_name}) | File: ${r.licence_url || 'N/A (local companion only)'}`);
    console.log(`  Notes: ${r.notes}`);
  }
}
