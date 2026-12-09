![hele — agents with memory](assets/banner.svg)

A feature-delivery harness for agents like Claude Code, Cursor and others. One command: `/hele`. It picks the lane and runs the rest.

📚 **[Full documentation](.docs/README.md)** with introduction, getting started, skills and CLI references · [Changelog](CHANGELOG.md)

**Core belief:** agents have no memory, so we build it for them. Every feature leaves behind documents that explain WHAT it is and WHY it exists, HOW it was built, and HOW to validate it. Future sessions read those documents instead of guessing.

Work is organized in tasks using [beads](https://beads.gascity.com/) (`bd`), [Steve Yegge](https://github.com/steveyegge)'s dependency-aware issue tracker built for agents. Hele runs on it under the hood: on the full path every planned task becomes a beads issue (the direct path for small changes opens none), the build loop dispatches whatever `bd ready` unblocks, and an interrupted session resumes exactly where it stopped, the state lives in beads, not in the chat, allowing work with multiple sub-agents in an organized way.

## How you use it

One command called `/hele <your prompt>`. Agent Lisbon, the Builder, detects the lane and runs the rest:

| Lane             | When                                                                  | What happens                                                                                                                                                                                                     |
| ---------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The Feature Lane | The product does not do this yet. This part of the app doesn't exist. | Investigates first, then one question pack if a question is yours to decide (accept all / one by one / reply in words), then PRD + stubs + increment `001`, design when there is a new screen (optional), and the team plans, builds, and checks coverage and selected E2E on its own, with screenshots when useful. |
| The Fast Lane    | A small addition to what already exists, a product increment.         | Investigates first, the code behind the rules included, then one question pack if a rule would change and the choice is yours. Takes the direct path by default: one engineer proves and fixes with targeted checks, and you get a close with evidence, with no increment, plan or beads. The full path (PRD patch, new increment, plan, build, QA) runs when the ask names an excluded surface or the engineer escalates.                                                                                                          |
| The Bugfix Lane  | Today's behavior is wrong.                                            | Question pack only if the rule text would change. Takes the direct path by default, like the Fast lane: one engineer reproduces, fixes and closes with evidence. It follows the full spine of the Fast lane only when the ask names an excluded surface or the engineer escalates.                                                                                          |
| The Tweak Lane   | Copy, labels, typos, colors, spacing. No rule, no logic.              | One engineer edits and runs only the checks that touch the change, and syncs any PRD quote of the old text. No PRD patch, plan, QA, or manual walk.                                                              |
| The Open Lane    | Research, review, investigation, design exploration, anything else.   | A conversation, with no PRD, until you pick **Let's formalize or say you're done.**                                                                                                                              |

Already have an app? `/hele-absorb` reverse engineer the current snapshot it into `.hele/` after you approval. Read more in the [Absorb](.docs/absorb.md) docs.

## Install

```bash
claude plugin marketplace add guscsales/hele-skills
claude plugin install hele-skills@hele -s project   # this repo, shared with the team
```

Later, `/hele-update` brings that install to the latest version.

## The vision

Everyone is talking about AI and coding agents. After some time reflecting, I reached a surprising conclusion: in terms of software engineering structure, nothing changed. What changed is the scale and who operates that structure. It used to be a boss with **10 humans on the team**. Now it's a programmer with **10 agents on the team**.

See if this looks like your context as a Software Engineer at a tech company:

> There is a task. A product manager understands the what, the why, and how to validate that feature. Along the way they ask a lot of questions to the people involved: sales, the customer themselves, the company's CEO and so on. In many cases they still don't talk to you directly. In the end, the PM consolidate everything into a file known as a *"Product Requirement"*, *"PRD"*, *"Product Scope"*, *"Epic"*. It has plenty of fancy names.
>
> Once that exists, the staff engineer (or the engineering manager) picks up the file, understands it (or goes back to product with questions) and, together with the team, splits the work across frontend, backend, design, infra - whatever it takes. Now the group has its tasks and executes like a conductor coordinating an orchestra. When someone gets stuck, it escalates to the manager, the staff engineer, or product. If that person can't solve it either, they go find the answers and come back with direction. The cycle repeats until what needs to be done is finally done.
>
> At the end, a QA person (or the CI itself) validates what was built: opens the browser, tests it. The product person does that job too. Bottom line: input ↔ output. Feature delivered.
>
> The next step is talking about it. The famous retrospective. Like any decent agile team, at the end of the cycle everyone sits together and reviews what worked, what didn't, which instruction was ambiguous, which step caused rework, and plenty more. Everyone leaves knowing a bit more than when they came in, and the next cycle costs less.
>
> We repeat it from the beginning.

Going back to the world of AI and agents. My question is: why should this flow be any different? It shouldn't. The difference is that now that whole team is you and several Claude Codes (or other code agents) running together.

Hele Skills Solves That. Welcome to you next level of creation.

## The flow — one command, `/hele`. The rest comes from the agent.

```
 ╭─ You ──────────────────────────────────────── START ─╮
 │ /hele "what you need"                                │
 │ One command. It picks the lane and runs the rest.    │
 ╰──────────────────────────────────────────────────────╯
    │
    ▼
 ╭─ It detects the lane ────────────────────────────────╮
 │ Feature   questions, then PRD + stubs + 001          │
 │ Fast      direct; asks when a rule would change      │
 │ Bugfix    direct; asks only when the rule changes    │
 │ Tweak     copy/style only: no PRD, plan or QA        │
 │ Open      research, review, investigation, design    │
 ╰──────────────────────────────────────────────────────╯
    │  feature — /hele runs the full spine below
    │  tweak: one engineer, related checks only → close
    │  fast / bugfix / fix: direct → one engineer, targeted proof → close
    │    no plan, no beads, close with evidence
    │  an excluded surface, named or found → escalates to the full spine below
    ▼
 ╭─ questions ─────────────────────────────────── STOP ─╮
 │ Agent Lisbon                                         │
 │ ▸ investigate first, code too; ask only your calls   │
 │ ▸ 1 accept all · 2 one by one · 3 reply in words     │
 │ ▸ a recommendation is an option, not a rule          │
 ╰──────────────────────────────────────────────────────╯
    │  zero unanswered product questions
    ▼
 ╭─ PRD + stubs ──────────────────────────── SAME STOP ─╮
 │ Agent Lisbon + Agent Wylie                           │
 │ ▸ PRODUCT_DESCRIPTION.md + TEST_STUBS.md             │
 │ ▸ behavior first, then coverage recommendations     │
 │ ▸ decided without a question: listed, you can change │
 ╰──────────────────────────────────────────────────────╯
    │
    ▼
 ╭─ design (only if new screens) ──────────────── STOP ─╮
 │ Agent Vega · skipped when no new screens / no design │
 │ ▸ DESIGN_SPEC.md                                     │
 ╰──────────────────────────────────────────────────────╯
    │  approved PRD, and design when this stop happened
    ▼
 ╭─ agents ─────────── plan · build · auto-verify ──────╮
 │ Lisbon · EXECUTION_PLAN.md + beads · no sign-off     │
 │ Cho, Van Pelt, Jane, Rigsby · code + passing tests   │◄──┐
 │ Wylie · coverage review + justified E2E journeys    │   │
 │ ▸ reuse build evidence; run affected regressions    │   │
 │ ▸ test-only gaps closed in QA; optional screenshots │   │
 ╰──────────────────────────────────────────────────────╯   │
    │ report ready                                          │
    │     ╭─ QA red / generate-fixes-report ───────────╮    │
    │     │ approve fixes → build + auto-verify again  │────┘
    │     ╰────────────────────────────────────────────╯
    ▼
 ╭─ QA report ─────────────────── YOUR NEXT PROMPT ─────╮
 │ Evidence + CI impact; continue or fix bugs           │
 ╰──────────────────────────────────────────────────────╯
    │ continue
    ▼
 ╭─ manual verify ──────────────────────────────────────╮
 │ Agent Wylie + you                                    │
 │ ▸ tables: how to open, the data, each step           │
 │ ▸ QA_REPORT → short flows in VERIFY.md               │
 │ ▸ no human flow applies → normal close              │
 ╰──────────────────────────────────────────────────────╯
    │
    ▼
 ╭─ close ────────────────────────────────────────────╮
 │ 1 ready PR · 2 draft PR · 3 close, no PR           │
 │ 4 fix something: direct if small, else the PRD     │
 ╰────────────────────────────────────────────────────╯

 ╭─ existing-suite audit (standalone) ─────────────────╮
 │ /hele-fix-e2e → Wylie → E2E_AUDIT.md               │
 │ Keep / replace / remove / optimize, with evidence  │
 │ Audit writes a report; no tests or CI changed      │
 ╰────────────────────────────────────────────────────╯

 ╭─ always ───────────────────────────────────────────╮
 │ Product work in a new repo → init runs itself     │
 │ Stops: questions, PRD, design, DB schema,          │
 │ QA report, verify, close. Plan is for agents.      │
 │ A verify fix: a small fix goes direct,             │
 │ a larger one goes back to the PRD phase            │
 │ Flow runs again. Passed walks stay passed          │
 │ Open lane stays a conversation until formalize     │
 │ Never compares against an older revision           │
 │ unless you choose it.                              │
 ╰────────────────────────────────────────────────────╯
```

### Output Is Everything: instead of skills you have "stops"

All the outputs are well defined, you're not walking blindly, you know what's happening. It can be a question, it can be reviewing the PRD or the QA Report. Most importantly, you know what your next decision is.

Real stops end in numbered options: `1` approves and starts the next phase; `2` is tell me what you need; and other dynamic options are generated according the context. The question stop is different: `1` accepts every recommendation, `2` answers one by one, `3` is an open reply. When you finish a open lane the close stops include **Work done**, in case you don't want to continue or **Let's formalize in a real PRD**, in case you want to transform that research in something real.

Wylie writes a human-readable `QA_REPORT.md` with current evidence for each behavior: test level, assertions, result links, gaps, affected regressions, and CI/runtime impact. He reuses valid build evidence and adds E2E only for connections smaller tests do not prove. Screenshots are optional; zero E2E can be the right outcome. When that report is ready, you choose: continue to the manual walk, or fix something you saw.

In manual verification you check short grouped flows for the changed experience, with Open, Data, and Steps tables. The report distinguishes executed walks from prepared ones. Screenshots are optional; backend-only changes may go straight to the normal close after QA. Every file in a chat table is a clickable link. The label is the file name. The target is the absolute path, on one line. If it's correct, you move to the next verification, if need fix you tell and verify again, until the loop is completed. A flow you already marked pass is not shown again.

### "hmm, I forgot this actually"

Already past build and you found something you did not plan for? You can open a new PR, but sometimes you just want to fix at time.

Still under `/hele`, a correction that fits the direct path is delivered directly: one engineer fixes it, sets that flow back to pending in `VERIFY.md`, and you walk it again without a rebuilt plan or QA report. A larger correction, or one that touches an excluded surface, makes Agent Lisbon go back to the PRD on that same increment, update it, and run the flow again. Not a new Feature lane, a complement, even when you discover this in the middle of the manual verification. What you already marked pass stays passed, unless that fix changed it.

## Testing and existing E2E suites

Run `/hele-run-report` manually for local build metrics, review and QA findings, and experiments for the next build. See [Compare build usage](.docs/testing.md#compare-build-usage).

Wylie recommends the smallest sufficient proof before build, then checks actual evidence afterward. Engineers own unit/component/integration tests; Wylie owns justified API/browser E2E. A stub is an acceptance scenario, not a mandate for a browser test. Existing affected journeys still run even when no new E2E is added. CI uses an explicit execution map with conservative fallbacks; upgrading Hele does not silently change existing gates.

Use `/hele-fix-e2e` to audit a slow or overgrown suite. It works without Hele documents and writes a ranked `E2E_AUDIT.md`: what to keep, consolidate, replace, remove, optimize, or investigate, with linked coverage evidence and prerequisites. It does not delete tests or edit CI. See [Testing and E2E](.docs/testing.md) for the flow, migration behavior and audit output.

## The agent team

You talk to Lisbon in the main session. She is the Builder: product manager and staff engineer. The heavy work like review, the suite, artifacts, reading code goes to background subagents. Here's the team:

| Agent | Role |
| --- | --- |
| Lisbon | The Builder. Owns the PRD and chases delivery. Takes care of the plan, dispatches the team and obeys the defined rules. |
| Vega | The Designer. UI spec when there is a new screen, you can connect to Figma, Paper or even use some frontend skill to create screens. It's also optional. |
| Cho | The Backend Engineer, it codes all the backend side of the feature. |
| Van Pelt | The Frontend Engineer, it codes all the frontend from the design spec. |
| Hightower | The DBA. A schema change stops and asks for your approval before any migration. |
| Jane | The Security Engineer. Threat model on risky increments using specific skills of security. |
| Rigsby | The Infra Engineer. Takes care of CI, deploys, YAML files and similar. |
| Wylie | The QA Engineer. Defines acceptance coverage, checks current test evidence, owns justified E2E journeys and suite audits, and guides human verification. |
| Summer | The "Build until pass" agent. Fixes the project compile until it is green, fixing typescript issues and things related. |

Agents ask questions during planning phases, the human answers what agents cannot, unblocks the real world, provide the most creative part, and picks the numbered options. You drive the creation, the agents transform in reality.

See [Configuration](.docs/configuration.md) for model defaults. Claude Code uses Sonnet for engineering and the increment review by default. A high-risk increment review uses Lisbon's planning model.

How much of each report appears in chat follows the `output` setting (`compact` by default; `hele config set output.preset detailed` for full tables). Failures, gaps, questions and decisions always show. See [Configuration](.docs/configuration.md#output).

Tip: check the whole configuration in [Configuration](.docs/configuration.md).

## Project layout (created by /hele-init)

```
.hele/
  settings.json            # project settings; see Configuration
  index.json               # registry of ALL features (slug, aliases, versions)
  DESIGN_SYSTEM.md         # Vega's compact map of the design system (when one exists)
  DATABASE.md              # Hightower's living schema map (mermaid ER, kept current)
  features/
    <slug>/
      PRODUCT_DESCRIPTION.md   # living doc — current state, patch versions only
      TEST_STUBS.md            # living doc — written with the PRD; coverage recommendations + evidence
      increments/
        001-<name>/
          EXECUTION_PLAN.md    # per-increment, for the agents
          DESIGN_SPEC.md       # per-increment, when UI is involved
          DB_CHANGES.md        # per-increment, when the DB is touched — blocking approval
          QA_REPORT.md         # coverage evidence, selected E2E, CI impact
          VERIFY.md            # short changed-experience flows
          screenshots/         # optional; up to 10 (qa.maxScreenshots); 1920×1080, sharp palette, no downscale
```

There is no `state.json`. The feature is the folder. The increment is the folder this run is building. Beads hold the open tasks.

## Versioning rules

- Docs carry `version` in frontmatter plus a `## Changelog` section. **Patch-only** (1.0 → 1.1 → 1.2).
- A ground-up rebuild is **a new feature folder**, never a major bump.
- Derived docs carry `based_on: PRODUCT_DESCRIPTION vX.Y`. When the PRD moves, the next plan or spec reconciles before it builds.
- `PRODUCT_DESCRIPTION` is written as **state, not history**: superseded rules are rewritten, not appended. History lives in the changelog and git. Sections are `## What`, `## Why`, `## Flows`, `## Business rules`, and so on.
- A document can be `draft` until you approve it (the PRD, a design spec, a schema change). That is the signature on the file. It is not a status board for the feature.

## Finding features (anti-duplicate)

Skills never grep ad hoc. They search through `hele find` against `index.json` (slug, title, aliases in EN/PT, summary) with content fallback, and the Feature lane has a hard gate: no new feature is created before searching and confirming with the human that it is not an update to an existing one.

## Working from local clone (contributors)

```bash
claude plugin marketplace add /path/to/hele-skills
claude plugin install hele-skills@hele -s project
```

## CLI

Node CLI built with [commander](https://github.com/tj/commander.js) — Claude Code runs on Node, so every hele user already has the runtime. The bundle (`cli/dist/hele.cjs`) is committed: the plugin needs no `npm install` at runtime.

```
hele ai [skill]          understand the AI workflow — skills, agents, artifacts
hele find <query...>     search the feature index (agents MUST use this, never ad-hoc grep)
hele find --list         list all registered features
hele config get|set|add|unset|list|effective  read/write .hele/settings.json by dot path
hele install [--check]   install bd if needed, then init the project database
hele --help              banner + full listing
```

Use it directly in your terminal:

```bash
cd cli && npm link        # dev setup — `hele <command>` anywhere
# once published: npm i -g hele-cli
```

Contributing: edit `cli/src/`, then rebuild and commit `cli/dist/hele.cjs` (`cd cli && npm run build`). CI fails if that bundle is stale. The plugin skills live in `skills/` / `agents/` / `templates/` — Claude Code only.
