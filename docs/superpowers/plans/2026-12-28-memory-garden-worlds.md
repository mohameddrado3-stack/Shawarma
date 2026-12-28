# Memory Garden Worlds Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the existing Memory Garden to 30 authored stages across five themed worlds while retaining offline play, existing modes, tools, scoring, and local saves.

**Architecture:** Use one small TypeScript definition file per authored stage and a central deterministic catalog that builds card instances from a seed. Add theme and layout metadata to the level model, then render world identity and responsive layout variants in the existing game component. Keep deterministic bonus levels after stage 30.

**Tech Stack:** TypeScript 7, Vite 8, Vitest 5, HTML, CSS, inline SVG, existing Capacitor Android workflow.

**Spec:** `docs/superpowers/specs/2026-12-28-memory-garden-design.md`

## Global Constraints
- The app is named «شاورما» and all UI copy is Egyptian Arabic.
- Use TypeScript + Vite + HTML/CSS/SVG + Capacitor; do not add dependencies.
- Gameplay must work offline; progress and sessions remain local.
- Keep the existing normal/timed modes, Hint, Quick Peek, Freeze Time, stars, and records.
- Do not use emoji as UI icons.
- Do not modify the other three games except shared progress metadata required for the 30-stage count.
- Preserve the 10,000-stage safety bound for generated bonus stages.

## Review Focus
- Malformed or missing stage metadata must fail validation, not crash a player session.
- Bonus stages 31–10,000 must remain deterministic, valid, and compatible with progress restoration.
- A small Android viewport must keep all cards tappable without horizontal overflow.
- Saved sessions from existing version-1 stages must remain loadable; stage identity and pair IDs must remain stable for stages 1–18.
- Stage progression must not display locked stages as completed or change the app's base-progress calculation unexpectedly.

---

### Task 1: Authored stage catalog and level validation

**Files:**
- Create: `src/games/memory-garden/levels/stages/stage-01.ts` … `stage-30.ts`
- Modify: `src/games/memory-garden/types.ts`
- Modify: `src/games/memory-garden/levels/levels.ts`
- Test: `tests/memory-garden/level-data.test.ts`

**Interfaces:**
- Produce `MemoryGardenStageDefinition`, `MemoryGardenTheme`, and a `MemoryGardenLayoutVariant` union.
- Produce `MEMORY_STAGE_DEFINITIONS`, `getMemoryGardenLevel(stage)`, `getMemoryPairCount(stage)`, and `validateMemoryGardenStages(count)`.

- [ ] Add tests for 30 definitions, five worlds of six stages, exact pair ramp, metadata validity, six layouts, unique seeds/configurations, stable output, and bonus stages 31/100/10,000.
- [ ] Run the focused test and confirm it fails because the new catalog contract is missing.
- [ ] Add the new types and 30 independent stage-definition files with explicit names, theme, pair count, layout, and seed.
- [ ] Replace the four-layout-only catalog with imported authored definitions plus deterministic bonus generation after stage 30.
- [ ] Run focused level tests, then the full `npm run test` suite and `npm run build`.

### Task 2: Original motifs, world themes, and board layouts

**Files:**
- Modify: `src/games/memory-garden/card-art.ts`
- Modify: `src/games/memory-garden/memory-garden.ts`
- Modify: `src/games/memory-garden/styles/memory-garden.css`
- Test: `tests/memory-garden/card-art.test.ts` (create)

**Interfaces:**
- `memoryCardArt(symbol: string): string` remains the SVG renderer.
- `MemoryGardenLevel` exposes stage name, world name/subtitle, theme, and layout variant.

- [ ] Add tests that every catalog symbol resolves to a valid SVG and unknown symbols use the safe fallback.
- [ ] Run the focused art test and confirm it fails for the newly planned symbols.
- [ ] Add eight original garden SVG motifs, bringing the pool to 20, and keep all paths local/inlined for offline use.
- [ ] Render the world name, stage name, world progress, and the current theme on the game screen.
- [ ] Add five coordinated world themes and six responsive board layout classes, including compact and staggered layouts.
- [ ] Preserve keyboard focus, accessible labels, tap target sizes, and reduced-motion behavior.
- [ ] Run focused art/level tests, full tests, and build.

### Task 3: Progression map and product metadata

**Files:**
- Modify: `src/ui/pages/stages-page.ts`
- Modify: `src/data/games.ts`
- Modify: `src/core/progress-manager.ts`
- Modify: `tests/ui/stages-page.test.ts`
- Test: `tests/core/progress-manager.test.ts`

- [ ] Add tests that Memory Garden displays at least 30 base stages, paginates safely after stage 30, and reports a 30-stage base target.
- [ ] Run focused progression tests and confirm they fail against the current 18-stage baseline.
- [ ] Update stage count labels, world separators, help text, and base-progress target from 18 to 30 without changing the 10,000-stage cap.
- [ ] Verify a player who completed stages 1–18 retains the same unlocked next stage (19) and can continue.
- [ ] Run focused progression tests, full tests, and build.

### Task 4: Documentation, quality gate, and PR

**Files:**
- Modify: `src/games/memory-garden/README.md`
- Modify: `docs/master-plan.md`
- Modify: `docs/implementation-status.md`
- Test: all repository test suites and build workflows.

- [ ] Document the 30-level ramp, five worlds, themes, symbols, layouts, and bonus-stage behavior.
- [ ] Update progress documentation without claiming real-device validation.
- [ ] Run `npm run test` and `npm run build` through GitHub Actions on a PR targeting `develop`.
- [ ] Run the Android Debug APK workflow from the feature branch only after web checks pass.
- [ ] Inspect all changed paths and PR metadata, then report CI results and remaining device-only checks.
