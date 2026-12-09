---
feature: <slug>
doc: EXECUTION_PLAN
increment: NNN-<increment-slug>
version: "1.0"
based_on: PRODUCT_DESCRIPTION vX.Y # add DESIGN_SPEC vX.Y when one exists
status: ready # draft | ready | built — legacy files may say approved; treat that as ready
updated: YYYY-MM-DD
---

<!--
RULES FOR THIS DOCUMENT
- Per-increment and disposable: it plans THIS delivery only. After the build
  it freezes (status: built) and becomes history — never edit a built plan.
- Written for the agents, not as a document the human signs. status ready
  means build may start. The human already approved the PRD (and the
  DESIGN_SPEC, when one exists). Leave status draft only while a
  DB_CHANGES approval is still open.
- Written for an agent with ZERO memory: name real files, real patterns,
  real constraints. "Improve the service" is not a plan.
- Few, large deliveries: one task per owner and area by default. Split only
  for parallel non-overlapping files, an order between owners, a migration
  waiting on DB approval, or a security surface. Each task maps to one bead
  in the increment epic. No docs-only task.
- A task block is pasted whole into the engineer's prompt. It must stand
  alone: <context> names the files he reads first, so he does not search.
- Tests are written with the code and run once, in the build's final checks.
- based_on MUST point at the PRD version this plan was written against.
  If the PRD moved, reconcile the plan before building.
- When this increment changes schema, indexes, backfills, or production
  seeds, ## Database is required. It carries the same DB-n list as
  DB_CHANGES.md, in human-readable markdown, written in the same turn.
  A pointer to the other file is not the change. Omit ## Database when
  nothing in the database changes. A later DB patch updates both files.
- Required when DESIGN_SPEC.tool is paper: include <paper-to-code>
  (skill /hele-paper-to-code, file id + page, artboard ids per Van Pelt
  task). Pixels from get_jsx; plan/DESIGN_SPEC prose is behavior and
  structure only. Screenshots = verification. MCP down → stop.
  Figma twin: <figma-to-code> when tool is figma (same rule, Figma MCP).
-->

# Execution Plan — <increment title>

<objective>
What this increment delivers, in one paragraph. The observable outcome, not the activity.
</objective>

<current-state>
Facts about the codebase this plan builds on: key files (paths), existing patterns to follow, constraints, gotchas discovered during analysis.
</current-state>

<approach>
The chosen technical approach and why it beats the alternatives considered.
</approach>

<validation>
<!-- Use TEST_STUBS Coverage and templates/validation-strategy.md. -->
Engineer-owned unit/component/integration proof and Wylie-owned candidate E2E.
Name existing tests to reuse, gaps to implement, affected journeys, and the
execution-map path. Explain deviations from Wylie's recommendations. CI changes
name triggers, owners, blocking stages, selection and broad-change fallback;
keep current gates until replacement selection is implemented and validated.
</validation>

<paper-to-code>
<!-- required when DESIGN_SPEC.tool is paper -->
skill: /hele-paper-to-code
file: <paper file id>
page: <page>
<!-- per Van Pelt task: exact node/artboard ids — never "see DESIGN_SPEC" -->
T2: mobile <id> · desktop <id>
rule: plan/DESIGN_SPEC prose = behavior and structure; pixels from get_jsx. Screenshots = verification only. MCP/tool down → stop, do not invent UI from the plan.
</paper-to-code>

<figma-to-code>
<!-- required when DESIGN_SPEC.tool is figma -->
file: <figma file id>
page: <page>
T2: mobile <node id> · desktop <node id>
rule: plan/DESIGN_SPEC prose = behavior and structure; pixels from Figma MCP. Screenshots = verification only. MCP/tool down → stop, do not invent UI from the plan.
</figma-to-code>

<tasks>
  <task id="T1" agent="cho" beads="">
    <description>...</description>
    <files>paths this task touches</files>
    <tests>TS IDs, level, assertions and real/mocked boundaries, test paths, and the command the final checks run. Written with the code, run once at the end of the build</tests>
    <context>files to read first, each with a path and why: test helpers, shared modules, the closest existing example to copy</context>
    <depends-on></depends-on>
  </task>
  <task id="T2" agent="van-pelt" beads="">
    <description><paper-to-code> file <id> · page <page> · artboards mobile:<id> desktop:<id> — ...</description>
    <files>...</files>
    <tests>...</tests>
    <context>...</context>
    <depends-on>T1</depends-on>
  </task>
</tasks>

<risks>
- R-1: <risk> → <mitigation>
</risks>

<out-of-plan>
Things this increment intentionally does not address.
</out-of-plan>

## Database

<!--
Include this section only when the increment changes schema, indexes,
backfills, or production seeds. Delete the heading when it does not.
Same DB-n list as DB_CHANGES.md. Human-readable markdown. No XML.
-->

### Current

The slice this increment builds on.

### Proposed

The same slice after the migration.

### Changes

| Id | Change | Why |
|---|---|---|
| DB-1 | DDL the migration task implements | T1 / BR-n |

### Data migration

Backfill or seed, with a volume estimate. "None" is a valid answer.

### Rollback

How to revert each DB-n. **IRREVERSIBLE:** name anything that cannot be undone.

### Risks

| Id | Risk | Mitigation |
|---|---|---|
| R-1 | Lock, size, or ordering | What Cho does about it |

## Changelog

- v1.0 (YYYY-MM-DD) — initial version
