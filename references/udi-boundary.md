# UDI Boundary & Subordination Contract

When **Ultimate Design Intelligence (UDI)** is installed, UDI is the sole Design Director and ARL operates strictly as a subordinate technical implementation and motion-resource layer.

## 1. Expected Input Format from UDI (`DESIGN.md` + CLI)

In UDI-integrated mode, UDI hands ARL a read-only `DESIGN.md` (passed via `--design-file <path>` in `scripts/lookup.mjs` when validating decisions) containing these explicit key-value decisions:

- **`Animation Level:`** `0`–`4`
- **`Palette:`** Approved surface/ink/accent roles
- **`Typography:`** Approved font families / scale / measure
- **`Layout Direction:`** Approved page composition & navigation structure
- **`Framework:`** *(optional in `DESIGN.md` if passed via `--framework`)* Target stack (`react`, `nextjs`, `vite`, `astro`, `vue`, `svelte`, `vanilla`)

## 2. Output Format Returned by ARL

- **CLI (`scripts/lookup.mjs`):** Technical implementation recommendations (`recommendedRecipes`, matched catalogue entries, licence classes, install instructions) and `designFile` / `designDecisions` / `conflicts` in `--json` mode.
- **Implementation Output:** Code, recipe adaptations, and verification telemetry aligned with UDI's approved `DESIGN.md`.

## 3. Write Boundaries (Strict)

- **May write:** Project implementation files (HTML/CSS/JS/TS/framework components) and requested audit/verification reports.
- **Must NEVER write:** Must **never** create, edit, or overwrite `DESIGN.md`; must **never** run a competing design interview; must **never** set or override palette, typography, layout direction, or animation level.

## 4. Missing, Ambiguous, or Contradictory Decisions

If any required decision (`Animation Level`, `Palette`, `Typography`, `Layout Direction`) is missing, marked `TBD`/`TODO`/`unresolved`, ambiguous, or contradictory (e.g., two conflicting `Animation Level` values):

1. **Report** the conflict using the stable, greppable marker:
   `ARL_UDI_DECISION_CONFLICT: [missing|ambiguous|contradictory] <Decision Name>: <reason>`
2. **Stop** (`exit 1` in `scripts/lookup.mjs`) without guessing or substituting a default.
