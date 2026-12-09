# Changelog

Every released version, newest first. Each entry lists the commits that shipped in it.

## v1.11.0 — 2026-12-09

Measured on a real 18-task build: 85 to 90% of each task was the model working, about a minute was tests running, 23 reviews and rechecks took 78 minutes, and each dependent task waited for the review of the one before it. This release removes that repetition on the full path. The direct path and the Tweak lane are unchanged.

- feat: few, large deliveries. The plan has one task per owner and area by default and names the reason for every extra task (parallel non-overlapping files, an order between owners, a migration waiting on the DB approval, a security surface). No docs-only task.
- feat: the dispatch is the context pack. The engineer's prompt carries his task, its scenarios, the rules it implements and the files to read first (new `<context>` field of a plan task). He does not open the plan, the stubs or the PRD to find his work.
- feat: code and tests together, proof once. On the full path an engineer runs only the typecheck and lint that reach his files; the suite, shared-environment integration, contract tests and E2E run once, in the final checks. A failing test first is the engineer's choice, no longer the contract. TDD stays on the direct path.
- feat: no review per delivery. A dependent delivery starts when the one before it is delivered. One review reads the whole increment diff, in parallel with the final checks. A security surface is reviewed by Jane when the plan staffs her, otherwise by Lisbon's planning model; never both.
- feat: one fix round. Every reached failure and review finding goes to its engineer in one message, and one rerun confirms fixes and findings together. No recheck agent per finding.
- feat: QA does not repeat the build. Wylie gets the final-check evidence in his prompt, reads the assertions and never runs again a test that passed there on unchanged code. QA is one Wylie run. `--from-qa` runs the final checks and the review once on the fix diff.
- feat: no checks are rerun before a PR when the code is the code the final checks and QA passed.
- feat: design follows the size of the visual change. Unchanged screens and states a design-system pattern covers are named in the spec, not redrawn.
- feat: a stale worker is named. A worker with no report 30 minutes after its dispatch is reported on the next turn, with keep waiting, stop or dispatch again. Re-run `/hele-init` to refresh the session rule.
- feat: fewer workers before the build. One specialist per investigation; corrections at the approval stop are one stub delta by the same Wylie, not one worker per PRD patch. Hightower is dispatched only for a delivery that contains a migration, backfill or seed.
- feat: `agents.effort` (optional, unset by default) sets the reasoning effort of a role's dispatches.
- chore: guided-delivery PRD v1.4 (BR-4, BR-7, BR-8, BR-10 rewritten), behavior-validation PRD v1.2 (BR-17), visual-design PRD v1.1 (BR-4). The flow diagram is unchanged. Contract-text tests only: no build has been timed on this version yet.

## v1.10.0 — 2026-11-26

- feat: fewer question rounds. Before the pack, a background read-only specialist (the owning engineer, or Wylie's coverage scan) reads the code behind the rules a change touches and the existing proof, for Fast, Bugfix, a correction and an update to an existing PRD. The pack is built from its report, so doubts that scenario derivation would later have surfaced are in the first pack. No dispatch when the PRD and your words already settle everything. Lisbon still never reads the code in the main session.
- feat: question filter. The pack holds only human-owned questions: user-visible behavior or rule text that neither your words this session nor an existing rule settles. Engineering defaults (a retry count, a concurrency limit, duplicate guards), bookkeeping (increment, rule numbering, document layout), facts an existing rule already states and questions you already answered are decided by Lisbon.
- feat: **Decided without a question** bucket. The approval report (PRD + stubs) and the direct close list every such decision with the reason it was not a question, always shown and never cut by output verbosity. You change any of them at the approval stop, or at the close on the direct path.
- feat: late doubts no longer open a new stop when they have a safe recommendation. The recommendation is applied and marked decided by Lisbon in the approval report or the direct close. Only a doubt with no safe recommendation becomes a new, smaller pack. The "late questions are allowed" text is gone. Wylie and the direct-path engineer return such doubts as decisions, not questions.
- chore: guided-delivery PRD v1.3 (BR-18 rewritten). The flow diagram, README, `hele ai`, `.docs`, chat-reports, direct-path and open-channel text and the CLI bundle are updated.

## v1.9.0 — 2026-11-25

- feat: QA closes test-only gaps without a stop. A `coverage-gap` or `test-defect` that needs only test-file changes (no product code, no contract question) is closed by Wylie in the same QA run, engineer-owned suites included: he adds or corrects the assertion, runs only that test file and reuses the other evidence, with no worktree, install or full-suite run. The report lists each closed gap with its test and result and offers no approval for it. If the new assertion fails on current code it becomes a product bug routed to its engineer and the fix option stays. Wylie still never edits product code.
- feat: the QA Options row "approve fixes" now appears only for failures that need product code. The contract-questions row and the blocked stop are unchanged.
- feat: scenario coverage is checked before QA. When the build finishes, Lisbon compares the TS IDs and assertions the engineers returned with the increment's required stubs (a list comparison, no test run) and sends a missing stub back to its owning engineer alone. QA starts only when each required stub has an assertion or a recorded reason.
- chore: behavior-validation PRD v1.1 (BR-11, BR-13 rewritten; BR-21, BR-22 new). The flow diagram and README drop "gaps → owning engineer" and "fix gaps/bugs".

## v1.8.0 — 2026-11-25

- feat: configurable chat output. `output.preset` (`compact`, `standard`, `detailed`) sets how much of each report shows in chat, with per-field overrides for `tables`, `maxTableRows` and the sections `testStubs`, `coverage`, `prdDelta`, `qaResults`, `dispatch` and `screenshots`. Documents, evidence and approval criteria never change, only the chat detail. The default is `compact`: a project without `output` now presents as `compact`. To bring back a presentation close to the earlier one, run `hele config set output.preset detailed`.
- feat: `hele config effective output` prints the resolved output (preset, tables, row limit, six section levels, warnings) with defaults applied, and `hele config unset <path>` hands a saved field back to the preset. `hele config list` and `get` still show saved values only.
- feat: writes under `output` are validated. A value outside the allowed list or an unknown `output` key exits 1 and leaves `settings.json` untouched. A hand-edited invalid value never breaks a report: it falls back and is named in a warning.
- feat: failures, blockers, missing required coverage, product questions, required decisions, options and approvals always show in chat at every level. Informational lists obey the row limit and end with an omission line (shown of total, a link to the complete document, "show all ..."), and "show all TS" or "show the full QA report" expands on request for that response only. Questions and approvals are paginated or grouped, never cut.
- fix: `hele config unset` and `get` no longer treat inherited keys such as `toString` as saved (exit 1, file untouched).
- chore: re-run `/hele-init` to refresh the session rule and add `output.preset` (`compact`) when it is missing. Init saves nothing else under `output`.

## v1.7.0 — 2026-11-24

- feat: direct path for Fast and Bugfix. One owning engineer writes the smallest failing test, fixes it, runs only the checks that reach the changed files, and closes with evidence, with no increment, plan or beads. The full path runs only when the ask names an excluded surface (schema or production data, security, shared configuration, CI, environment, a new screen, a contract between modules) or the engineer escalates. A correction of the active increment that fits is delivered directly and the touched flow is walked again from `VERIFY.md`.
- feat: a bugfix that leaves the rule text unchanged no longer stops for approval, on either path.
- feat: a failing check the change does not reach is recorded as pre-existing, never triaged. A reached failure nobody can explain stops at the Unexplained failure stop (continue, or compare that one check) before anyone else is called, and no previous-revision comparison, worktree or second environment is ordered unless the human chose it.

## v1.6.0 — 2026-11-23

- feat: add `/hele-run-report`, a manual build execution report with local Claude Code usage by phase and model, evidence from Beads and QA, and optional baseline comparison.

## v1.5.0 — 2026-11-23

- feat: plan one bead per testable delivery, batch routine reviews, and resume the original agent for fix-ups when available. Routine reviews use the Sonnet-backed build role by default.
- feat: reuse current test evidence across build, review, and QA, defer confirmations likely to be invalidated by review, and keep handoffs short.

## v1.4.1 — 2026-11-18

- docs: absorb hele-skills into its own project memory: six approved feature descriptions, 19 historical increments, acceptance scenarios, a searchable English/Portuguese index, and per-increment QA and prepared verification records.
- docs: record current CLI test evidence separately from pending workflow proof and blocked visual validation; this snapshot changes no product behavior.

## v1.4.0 — 2026-11-16

- feat: Wylie derives acceptance scenarios and recommends the smallest sufficient proof, then checks current unit/component/integration/E2E evidence after build. Engineers own smaller-test gaps; E2E needs a real connection, unique failure mode, and reuse justification.
- feat: QA reuses valid build/confirmation results, selects affected existing journeys across features, and reports coverage gaps and CI/runtime impact. Screenshots are optional; human verification uses short flows with executed/prepared labels and allows backend-only work to close without a UI walk.
- feat: `/hele-fix-e2e` audits existing suites without editing tests or CI, producing a ranked E2E_AUDIT.md with surviving coverage, prerequisite replacements, cost evidence, uncertainty, and an implementation sequence. Works without Hele initialization.
- docs: shared validation strategy defines versioned CI selection with broad-change fallbacks, preserves existing gates until replacements are validated, and handles legacy stub kinds without bulk migrations. Updated agents, phase skills, templates, CLI help and flow diagram.

## v1.3.0 — 2026-11-09

- feat: Tweak lane for copy and style changes with no rule (labels, typos, translations, colors, spacing). One engineer edits every place the old text lives, runs only the typecheck, lint, and tests that touch the changed files, and rewrites PRD and stub quotes of the old text in place. No question pack, increment, plan, beads, Playwright, QA report, or manual walk. A rule, condition, new field, schema, or security surface escalates to Fast.
- feat: the build's final check runs affected tests first (runner related/changed mode) and the whole suite only when shared config, a lockfile, test setup, or schema changed.

## v1.2.2 — 2026-11-02

- fix: chat tables follow `language.chat` (`auto` is the human's language this session), including headers, row labels, and cell sentences. Files hele writes stay `language.artifacts` (default English, en-US). The English tables in the templates are the shape, not text to paste. Re-run `/hele-init` to refresh the session rule.

## v1.2.1 — 2026-11-02

- feat: a QA report line is `TS-008 · <test title> · ✅ passing` and `BR-9 · <rule title>`. A unit stub also names the mapped test file.
- feat: QA screenshots are captured at 1920×1080. Sharp palettes them in place (`-f png -c 9 --effort 10 --palette`) and does not downscale. Before the report is shown, each kept PNG is opened and the element the stub proves has to be in the frame.
- feat: `qa.maxScreenshots` caps how many PNGs stay in one report. The default is 10. A project overrides it with `hele config set qa.maxScreenshots 20`. Re-run `/hele-init` to copy a missing key into an existing project.

## v1.2.0 — 2026-11-02

- chore: this repo enables `hele-skills@hele`, so `/hele-absorb` can run here.

## v1.1.0 — 2026-11-02

- feat: `/hele-absorb` snapshots an existing app into feature PRDs, stubs, closed increments, and QA reports with screenshots. It is a separate command. If `.hele/` is missing, init runs first, including the design question. Files are written only after you approve the snapshot.

## v1.0.5 — 2026-11-02

- feat: `DB_CHANGES.md` is human-readable markdown only (no XML section tags). When an increment changes the database, those same changes are written into the execution plan under `## Database`.

## v1.0.4 — 2026-11-02

- feat: before a PRD write, Lisbon investigates first and, if useful questions remain, stops with one pack: `1` accept all recommendations, `2` answer one by one, `3` reply in words. Follow-ups that belong in that pack stay there. Late doubts mid-path are still allowed.

## v1.0.3 — 2026-11-02

- fix: after a dispatch, the closer is canned — `Thread is opened, you can talk` or `A thread continua aberta, pode falar.` Never "fio" / "O fio fica aberto". Re-run `/hele-init` to refresh the session rule.

## v1.0.2 — 2026-10-28

- docs: the README and introduction describe hele as a harness for agents like Claude Code, Cursor, and others. The introduction shows the banner and the dedication.

## v1.0.1 — 2026-10-28

- fix: every stop ends with the Options table from `templates/chat-reports.md` — a number, an emoji, and the words. A `Work done` / `iterate` / `draft PR` table, and a line `Options: 1 …`, are not a menu.
- feat: when manual verify is done, option 1 closes and opens a ready PR, option 2 closes and opens a draft PR, option 3 closes with no PR, and option 4 goes back to the PRD.

## v1.0.0 — 2026-10-28

- feat: the entry point is `/hele`. Agent Lisbon is the Builder (PM and staff). Agent Hightower is the DBA.
- feat: `/hele-update` refreshes the installed plugin to the latest version.
- feat: when the QA report is ready, you choose to continue to the manual walk or to fix something you saw in the report.
- feat: the manual walk copies the QA tables — how to open the page, the data, and each step. Files in chat are clickable links.
- fix: a correction found in manual verify goes back to the PRD on that same increment, and the flow runs again. Flows already marked pass are not walked again.
- fix: no separate iterate command, no status board, no `state.json`, no learnings or findings files, no `.helerc`.

## v0.17.3 — 2026-10-28

- fix: after a dispatch, the one line says the thread stays open while the agents work. "I'm here" / "Estou aqui. Pode falar." is no longer the closer. Re-run `/hele-init` to refresh the session rule.

## v0.17.2 — 2026-10-28

- fix: `hele install` initializes the beads database and leaves `AGENTS.md`, `CLAUDE.md`, and the Claude/Codex integration files alone. `/hele-init` only runs that command.

## v0.17.1 — 2026-10-22

- docs: the README leads with the four lanes and the agent team, including the Claude Code and Cursor model defaults.
- feat: new projects default Hightower, Lisbon, Jane, and Wylie stubs to opus on Claude Code.

## v0.17.0 — 2026-10-22

- feat: a PRD is written only after every product question is answered. The question round writes nothing — a recommendation is an option in the question, not a rule already in the file. Fast, bugfix, and iterate use the same gate when a rule would change. A bugfix that leaves the rule text alone does not stop to ask.

## v0.16.0 — 2026-10-21

- feat: a PRD patch prints the new rules and, when a rule was rewritten, the old sentence next to the new one. A bugfix that leaves the doc alone names the rule the code already broke. The stop ends with the files to open and the ids that moved.
- feat: `QA_REPORT.md` opens with the screen before this increment and after it. Questions are asked before the file is written. Screenshots wait until the page is still (a side panel mid-slide is retaken). At most 10 shots stay in the increment; the rest are chat only.

## v0.15.0 — 2026-09-25

- feat: `/hele-yolo` is the conductor — one command picks Feature / Fast / Bugfix / Open and runs the phase skills behind numbered Options (Approve, Tell me what you need, Work done, Let's formalize). Auto-inits when `.hele/` is missing. Stubs ship in the same stop as the PRD with a New vs Added delta. QA writes screenshot proof into a human-readable `QA_REPORT.md` (no XML); verify replays that report. Session findings go to `.hele/findings.json` (durable → `LEARNINGS.md`) — no close-gate retro. Every path in chat is the full PWD. Flow diagram + README redrawn around one entry point. Re-run `/hele-init` to refresh the session rule.
- feat: `PRODUCT_DESCRIPTION.md` is human-readable markdown only (no XML section tags) — same rule as `QA_REPORT.md`.
- fix: `/hele-fast` is the update-lane procedure under yolo (PRD patch + increment + spine with beads), not a no-beads FAST.md shortcut. Coding harness only — video agents/skills are out of this repo.

## v0.14.5 — 2026-09-05

- fix: `/hele-qa` runs only the active increment's stubs (new + rewritten). The living-file regression is CI. A run that executes specs outside that set is a bug.
- fix: `/hele-build` no longer waits for Lisbon before the next independent task or Wylie's `--from-qa` confirm. She reads the diff in parallel; a fix-up voids the confirm. Same overlap on iterate and yolo formalize.

## v0.14.4 — 2026-09-03

- fix: YOLO WAVE next step is three rows — keep going = next improvement, that's it = done with no paperwork, let's formalize = PRD / tests / review / draft PR. Re-run `/hele-init` to refresh the session rule.

## v0.14.3 — 2026-09-03

- fix: init Next table offers `/hele-feature` (spec first) and `/hele-yolo` (build first), each with a short what-happens-next — the old Hightower one-liner was opaque to a first run.
- fix: `/hele-init` writes the session rule to `.claude/rules/` only. Do not create `.cursor/`.
- chore: Cursor model defaults — Lisbon / Hightower / Jane / Wylie-stubs / Red John = `grok`; Cho / Van Pelt / Rigsby / Wylie-run / Lisbon-run = `composer`; Vega = `opus`.
- fix: workers always dispatch on `settings.agents.models` for this runtime. No more "switch the picker" warning. Dispatch table includes Model; YOLO overture lists the wave's models. Override only when the CEO asks this turn.
- feat: init design question has a third option — "this project has no design" (`designSystem.enabled: false`). Vega sits out of feature / plan / yolo / iterate; `/hele-design` refuses until you flip the flag.

## v0.14.2 — 2026-09-03

- feat: "build until pass" is `[AGENT] Summer` (Summer Edgecombe). Dispatch description `[AGENT] Summer — BUILD: until pass`. Model still `staff-lisbon-run`. Re-run `/hele-init` to refresh the session rule.

## v0.14.1 — 2026-09-03

- fix: YOLO WAVE next step is two rows — keep going = continue building, that's it = stop and write the paperwork. The old one-liner ("keep going, or say that's it to formalize") was opaque.

## v0.14.0 — 2026-08-22

- feat: `/hele-yolo` — free-creation lane. Agent Lisbon conducts; named hele agents (models from `settings.json`) build on `YOLO:` beads; paperwork is generated FROM the work when you say that's it (PRD, stubs, tests, review, optional draft PR). Sticky like `/hele-fast` / `/hele-iterate`. Re-run `/hele-init` to refresh the session rule.
- chore: drop the committed Cursor adapter (`dist/cursor/`). Claude Code only for now.

## v0.13.3 — 2026-08-20

- fix: verify-work close gate — `1` retro, `2` close without retro, `3` iterate. No pause.
- feat: "build til pass" / "build until pass" / "builda até passar" — Lisbon dispatches a general-purpose agent to run the project compile until it exits 0. Not `/hele-build`. Re-run `/hele-init` to refresh the session rule.
- fix: open channel is turn-based — after every dispatch, end the turn. Cursor Task must use `run_in_background: true`. "Waiting for subagent" in the main chat is a bug. The CEO can talk while a worker Lisbon runs.

## v0.13.2 — 2026-08-20

- fix: Lisbon's `BUILD: full suite` / `ITERATE: full suite` runs on `staff-lisbon-run` — Sonnet in Claude Code, Composer in Cursor. Review and plan stay on `staff-lisbon` (Fable). She still does not write product fixes; she reports green or the failing owners.

## v0.13.1 — 2026-08-20

- fix: `/hele-fast` and `/hele-iterate` stay in force for the rest of the conversation — follow-up prompts keep beads and the agent chain without re-typing the slash command. A different `/hele-*` (except `/hele-status`) yields. `/hele-init` installs the always-on session rule; re-run on an existing project to fill it.
- fix: the main chat stays free. Doing work (review, suite, FAST.md, PRD patch, Playwright) is always a background sub-agent via beads — Lisbon and Hightower included. The conductor announces a Dispatch table and does not explore "while you wait".
- fix: `/hele-verify-work` no longer auto-starts `/hele-retro`. All-verified ends in a close gate; retro runs only when you pick `1`. Retro questions stay on the way of working, not leftover product changes.

## v0.13.0 — 2026-08-20

- feat: `/hele-iterate` — post-build discovery loop on the open increment. Agent Lisbon classifies a late find and dispatches only the changed slice via beads (Hightower / Wylie / Vega / Red John / Jane / engineers). Complementary to `/hele-fast`. New or rewritten stubs → `/hele-qa`; stubs untouched → `/hele-verify-work`.

## v0.12.5 — 2026-08-18

- feat(feature): FEATURE BRIEF skips `/hele-design` when no new screens need design — routes to `/hele-plan` with a parenthetical; NOTES.md signals Lisbon so the design gate does not bounce back
- feat(prd): each named mermaid flow gets a short explanatory paragraph and a Branch|Rule table of the BR-n ids that diagram covers

## v0.12.4 — 2026-08-14

- Approval option `1` auto-runs the next skill in the same turn — no second prompt. The Actions table header replaces `#`; the separate After approval table is gone (option 1 already names the command).

## v0.12.3 — 2026-08-14

- 88fac65 fix(templates): chat reports are markdown tables — box-drawing divider lines banned in every skill and persona
- ci: every pull request must bump `.claude-plugin/plugin.json` and add a `## vX.Y.Z` CHANGELOG entry — no exceptions

## v0.12.2 — 2026-08-13

- df2c474 feat(prd): PRODUCT_DESCRIPTION is markdown-inside-XML — humans get headings/tables/named mermaid; agents still locate `<business-rules>` / `<flows>` tags. Other artifacts stay XML-first.

## v0.12.1 — 2026-08-13

- 73c9b99 fix(plan): Paper/Figma EXECUTION_PLAN gate — Van Pelt tasks carry artboard ids; pixels from MCP `get_jsx`, not layout prose

## v0.12.0 — 2026-08-10

- docs: `.docs/` documentation — introduction, getting started, skills reference, CLI reference
- feat(ci): release job — new versions are tagged automatically, and a version bump without a CHANGELOG entry fails CI
- chore: backfilled annotated tags for all 26 historical versions

## v0.11.1 — 2026-08-10

- 8e13a05 feat(qa): --generate-fixes-report — reconstruct QA_REPORT from an already-executed run (stub statuses + beads + traces), no re-run

## v0.11.0 — 2026-08-09

- 87032b0 fix(ci): pretest generates cursor assets — test runs before build in CI
- b9a201d feat(qa): QA_REPORT.md + classified failures + approval gate + /hele-build --from-qa

## v0.10.1 — 2026-08-09

- 2d58556 feat(cli): hele cursor — installs the Cursor adapter from assets embedded in the bundle

## v0.10.0 — 2026-08-09

- 5f596c5 Remove Inventra mentions from README (#1)
- 66f64c4 feat: Cursor adapter — generated from the core

## v0.9.2 — 2026-08-08

- 88e2364 docs(qa): headless always — traces and screenshots explain failures, never --headed/--ui

## v0.9.1 — 2026-08-08

- e945607 feat(stubs): VERIFY.md drafted at stub time — verify-work loads it, refreshes on drift, distills only as fallback

## v0.9.0 — 2026-08-08

- e8a7945 feat!: QA becomes Playwright authoring; new /hele-verify-work for guided human verification

## v0.8.5 — 2026-08-08

- ecaa401 feat(qa): parallel batches — up to maxParallel Wylie subagents, state-sharing stubs grouped in the same batch

## v0.8.4 — 2026-08-08

- 1519b88 feat(qa): batched stub runs with live per-test results

## v0.8.3 — 2026-08-08

- 7811192 fix(build): test economy is targeted twice over — task's unit FILES, never the full unit suite

## v0.8.2 — 2026-08-08

- 2b12b31 feat(build): test-economy contract — cheap tests are the TDD loop, expensive suites run once per task

## v0.8.1 — 2026-08-08

- b2f0cde feat(build): file-overlap guard — tasks sharing a declared file never run in parallel

## v0.8.0 — 2026-08-08

- 3d9eb02 feat: /hele-fast — the fast lane

## v0.7.8 — 2026-08-08

- abf7337 fix(ci): commit package-lock and use npm ci — deterministic esbuild, stable dist check
- 899accc fix: rebuild dist from clean npm ci install; drop stray root lockfile
- c6f2419 fix(build): --tsconfig-raw={} — hermetic bundle, immune to tsconfigs above the repo
- 0bf1c9d chore: bump to 0.7.8

## v0.7.7 — 2026-08-08

- f266c52 feat: LICENSE, CLI test suite, diacritics-aware search, GitHub Actions CI

## v0.7.6 — 2026-08-08

- 6579cfc docs: The vision — same engineering structure, new operators

## v0.7.5 — 2026-08-08

- 87e4386 docs: Inventra footer with link

## v0.7.4 — 2026-08-08

- e929b44 feat: custom harness folder name at init

## v0.7.3 — 2026-08-08

- 7f00b18 docs: drop H1 (banner is the title), boxed flow diagram matching hele ai, beads paragraph

## v0.7.2 — 2026-08-08

- 8b2044b docs: SVG banner in README — black card, white ASCII wordmark

## v0.7.1 — 2026-08-08

- d9f0304 refactor: role-prefixed model keys matching persona filenames

## v0.7.0 — 2026-08-08

- 98507b0 feat: per-agent model tiers — judgment on Fable, execution on Sonnet

## v0.6.1 — 2026-08-08

- eb52174 docs: portable install instructions (GitHub shorthand + local clone)
- 3892ad8 fix: build dispatch names the agent, targeted tests per task

## v0.6.0 — 2026-08-08

- e86cac6 feat: hele-paper-to-code skill — pixel-perfect Paper artboard implementation

## v0.5.2 — 2026-08-08

- 0ee2d05 feat: output templates — artifacts and chat visual language
- 235bb56 feat: agent personas — The Mentalist cast
- 9026376 feat: hele CLI — Node + commander (find, config, install, ai)
- 2ce7d38 feat: the 9 skills — init, feature, design, plan, stubs, build, qa, retro, status
- a5cbb0a fix: Van Pelt fetches artboards through the design tool, never from memory

## v0.5.1 — 2026-08-08

- cfd92fb feat: plugin scaffold — manifest, marketplace, README
