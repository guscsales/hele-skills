---
name: hele-build
description: >-
  Execute the EXECUTION_PLAN (status ready — the human does not sign it):
  dispatch the engineering agents (Cho,
  Van Pelt, Jane, Rigsby) on ready beads tasks, coordinated by Agent
  Lisbon. Engineers write code and tests together; the tests, the review
  and the fixes each run once, at the end, until the increment is built.
  Use when the user invokes /hele-build, says "build it / bora construir" for
  a planned hele increment, wants to resume a partially built increment, or
  invokes /hele-build --from-qa to fix what a QA run found.
---

# hele-build

Coordinate as Lisbon. Use the persona in `${CLAUDE_PLUGIN_ROOT}/agents/staff-lisbon.md` and the background dispatch and reporting contract in `templates/open-channel.md`. Keep the main conversation open and follow the project's chat and artifact languages.

<mode name="--from-qa">
Use `QA_REPORT.md` and bead notes to identify approved unresolved findings. Reopen the increment epic and affected delivery beads as needed. Include legacy `QA:` beads linked by the report. Route product-code fixes to their owners (a test-only gap is closed by Wylie inside QA and never reaches this mode), E2E defects to Wylie, and CI selection to Rigsby. Send every finding of one owner in one message, with the failure and affected stub from `QA_REPORT.md`. Changed product expectations go through `/hele-feature`; fixes needing a new or changed `DB_CHANGES.md` go through `/hele-plan`.

When the fixes are in, run phase 2 once on the fix diff: the final checks and the one review, in parallel. Valid results from the QA run are reused; only checks the fix diff reaches run again. Close each bead after proof passes. Pass the evidence to `/hele-qa` after the final checks.
</mode>

<context>
- Use the increment's registered epic, TEST_STUBS and ready plan (legacy `approved` counts as ready; `--from-qa` also accepts `built`). Missing stubs go through the feature skill. The plan needs no human sign-off.
- A draft DB_CHANGES blocks build startup. During an active build, hold migration/backfill tasks until approval.
- Read `agents.maxParallel`, `agents.models` and `agents.effort` in project settings. Use `templates/validation-strategy.md` for evidence and consult only the relevant PRD, DESIGN_SPEC and report sections.
- The build proves once. Engineers do not run the suite, nobody reviews a single delivery, and a dependent delivery does not wait for a review. The suite, the review and the fix round happen in phase 2, over the whole increment.
</context>

<phase name="1-dispatch-loop">
1. Start with `bd ready` for this epic and the active build scope. Dispatch a ready bead only after `bd update <id> --if-status open --status in_progress` succeeds. Keep tasks with overlapping declared files apart and stay within `agents.maxParallel`. Report holds in the dispatch. On restart, reconcile existing in-progress beads and recorded agent IDs before opening new work.
2. Dispatch one background engineer per delivery. Use the persona and task ID in the description.
   - **The prompt is the context pack.** Paste into it the task block from the plan (description, files, tests, context), the Given/When/Then of each TS ID the task covers, the text of the PRD rules it implements, and the `<current-state>` lines that apply. Include approved DB-n rows for migrations. For applicable frontend work, include the design tool and artboard IDs and require fetching those artboards. The engineer does not open `EXECUTION_PLAN.md`, `TEST_STUBS.md` or the PRD to find his work: what he needs is in the prompt, and he reads the files the task's `<context>` names before any other.
   - **Code and tests together, proof at the end.** The engineer writes the code and the tests of the task in the same pass, documentation of the change included. During the task he runs the typecheck and lint that reach the changed files. He may run a test file he wrote once when it needs no shared environment (no database, server or browser). He never runs the suite, integration tests against a shared environment, contract tests or E2E: those run once, in phase 2. A failing test first is his choice for logic that is hard to pin down, not a step.
   - He returns TS IDs, test paths and titles, assertions with real and mocked boundaries, changed paths (including any outside the plan), the typecheck and lint result, the tests written and not yet run, and code identity. Keep full logs accessible and include the relevant excerpt on failure.
   - Resolve the model by role from `agents.models`, preferring project choices over plugin defaults. An explicit human override applies to that dispatch. Read the runtime key or plain value; `inherit` omits the model. When `agents.effort` has a value for the role, pass it as the reasoning effort of that dispatch; a missing key leaves the runtime default. Engineers use their persona key; E2E fixes use `qa-wylie-run`. Show the chosen model in the dispatch. Each dispatch is announced with the Dispatch announcement of `templates/chat-reports.md` at the effective output (`## Output`).
3. When an engineer reports with a clean typecheck, record the agent ID, code identity and returned tests on the bead and close it as delivered, so its dependents are ready at once. Dispatch them in the same turn. No review is dispatched for a single delivery and no dependent waits for one. Delivered means written and type-clean; the proof is phase 2. A report with a typecheck error stays in progress with its engineer.
4. A delivery that fails in phase 2 reopens its original bead. Send fix-ups to the original engineer by agent ID when resumable, otherwise hand off the latest diff and evidence to a replacement on the same bead. Create a new bead for independent work. Surface PRD misses and blockers to the human while other ready work continues.
5. Hightower (`dba-hightower`) checks a delivery against the approved DB_CHANGES and plan only when its changed paths contain a migration, backfill or production seed. That check runs beside the delivery's dependents and its findings join the fix round of phase 2. A wording or documentation question about DB_CHANGES is answered from the document, with no dispatch. A necessary change to the agreed schema updates both docs and requires re-approval. After application, Hightower updates `.hele/DATABASE.md`.

Record dispatch IDs, the dispatch time and the pending step in bead notes as work starts. On restart, reconcile live agents and saved results before retrying that step. Finish any existing review or fix beads from older builds in place; open no new review bead for a delivery. Follow the open-channel dispatch contract and end the turn.
</phase>

<phase name="2-verify">
Runs when every delivery bead of the build scope is delivered. This is the only place the increment is tested and reviewed.

1. Scenario coverage check, before the final checks and QA. Lisbon (the conductor, no test run) compares the TS IDs and assertions the engineers returned with the increment's required stubs. This is a list comparison. Re-dispatch only that stub to its owning engineer for a missing one, then compare again. QA starts only when every required stub has a returned assertion or a recorded reason.
2. In one turn, dispatch the final checks and the review in parallel.
   - **Final checks.** Use one `BUILD: affected checks` bead and background Lisbon (`staff-lisbon-run`). Collect increment changes against the base, then run affected engineer-owned tests, typecheck and lint. Run the whole engineer-owned suite for shared config, lockfile, test setup/helper or schema changes, or when affected selection is unavailable. This is the first run of the tests the engineers wrote. Record the scope and reusable evidence: per test file, the command, the result and code identity.
   - **One review.** Use one `REVIEW: increment NNN` bead and background Lisbon (`staff-lisbon-run`) over the whole increment diff: code and PRD conformance, with one verdict and findings named per delivery. The reviewer runs no test; the final checks own execution. Use `staff-lisbon` when the diff touches auth, permissions, tenant isolation, payments, PII or migrations and the plan has no Jane task for that surface. When the plan has a Jane task, her review is the dedicated security review and Lisbon adds none for the same surface.
3. One fix round. When both reports are in, group every reached failing check and every review finding by owning engineer and send each engineer one message with all of his, at once. When the fixes are in, one background Lisbon (`staff-lisbon-run`) reruns the checks that failed plus the checks the fix diff reaches, and confirms each review finding against the fix diff in that same run. No separate recheck dispatch per finding or per delivery. Repeat only while a reached check or a finding stays open.
4. A failing check the increment's changes do not reach is recorded on the `BUILD: affected checks` bead as pre-existing, with its name and an error excerpt. It does not block green and it is never routed to a delivery bead or triaged. A failing check the changes do reach goes to the owning delivery bead in the fix round. A reached failing check its owner cannot explain stops for the "Unexplained failure" stop in `templates/chat-reports.md` before anyone else is called; nobody is dispatched until the human answers.
5. Never build a worktree at a previous revision, install dependencies for one, or start a second environment to attribute a failure unless the human chose "compare" for this delivery. Then dispatch only Wylie (`qa-wylie-run`), for that one check.
6. On green on the full path, close the check and review beads, mark the plan built, and close the epic when its work is done. Built is engineering evidence only; it does not mean QA or human acceptance. The recorded final-check evidence goes to QA as current evidence: nobody runs those tests again on the same code.
</phase>

<phase name="3-pm-report">
When the suite is green on the full path (phase 2 already set the plan `built`):
1. Emit a short report — Report/Scope and Field/Value only (outcome, done, decisions needed: none). Files, if any, are clickable links. No Actions table. Never draw `─`/`═` divider lines. Never wrap the report in a markdown code fence.
2. Immediately read `${CLAUDE_PLUGIN_ROOT}/skills/hele-qa/SKILL.md` and execute it in this same turn. Auto-verify is not a sign-off.

If the increment is blocked on a human decision, do not start QA. Ask that question and keep other ready tasks moving.
</phase>

<rules>
- Persist build progress in Beads. Plan and PRD changes go through their own skills.
- Mid-loop build-until-pass requests use `templates/build-until-pass.md` to dispatch Summer, then resume the increment.
</rules>
