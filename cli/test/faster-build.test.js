import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

function read(rel) {
  return fs.readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8');
}

// The text of one `<phase name="...">` element of a skill.
function phase(text, name) {
  const open = text.indexOf(`<phase name="${name}">`);
  assert.ok(open >= 0, `phase ${name} not found`);
  return text.slice(open, text.indexOf('</phase>', open));
}

const build = read('skills/hele-build/SKILL.md');
const loop = phase(build, '1-dispatch-loop');
const verify = phase(build, '2-verify');
const plan = read('skills/hele-plan/SKILL.md');
const planTemplate = read('templates/execution-plan.md');

describe('guided-delivery BR-4: few, large deliveries that stand alone', () => {
  test('TS-075: one task per owner and area by default, split only for a named reason', () => {
    assert.match(plan, /few, large deliveries/i);
    assert.match(plan, /one task per owner and area/i);
    assert.match(plan, /Split a task only for a reason the plan names/);
    assert.match(plan, /no docs-only task/i);
    assert.match(planTemplate, /one task per owner and area/i);
  });

  test('TS-075: every task carries its tests and the files to read first', () => {
    assert.match(plan, /`<context>` \(the files to read first/);
    assert.match(plan, /No task without a `<tests>` field and a `<context>` field/);
    assert.match(planTemplate, /<context>files to read first/);
  });

  test('the plan no longer makes a failing test first the contract', () => {
    assert.doesNotMatch(plan, /TDD is the team contract/);
    assert.doesNotMatch(planTemplate, /<tests>TDD/);
  });
});

describe('guided-delivery BR-7: the dispatch carries the work and dependents do not wait', () => {
  test('TS-011: the prompt is the context pack and the engineer does not search the plan', () => {
    assert.match(loop, /The prompt is the context pack/);
    assert.match(loop, /does not open `EXECUTION_PLAN\.md`, `TEST_STUBS\.md` or the PRD/);
    assert.match(loop, /Given\/When\/Then of each TS ID/);
  });

  test('TS-010: a delivered bead frees its dependents at once, with no review in between', () => {
    assert.match(loop, /close it as delivered, so its dependents are ready at once/);
    assert.match(loop, /No review is dispatched for a single delivery and no dependent waits for one/);
  });

  test('TS-078: a worker silent for 30 minutes is named to the human', () => {
    const channel = read('templates/open-channel.md');
    assert.match(channel, /Stale worker/);
    assert.match(channel, /30 minutes after its dispatch time/);
    assert.match(channel, /keep waiting, stop it, or dispatch it again/);
    assert.match(loop, /the dispatch time/);
    assert.match(read('.claude/rules/hele-session.md'), /Stale worker/);
  });
});

describe('guided-delivery BR-8: the increment is proved once, at the end', () => {
  test('TS-012: engineers write code and tests together and run no suite inside a task', () => {
    assert.match(loop, /Code and tests together, proof at the end/);
    assert.match(loop, /never runs the suite, integration tests against a shared environment, contract tests or E2E/);
    assert.match(loop, /typecheck and lint that reach the changed files/);
    for (const persona of ['agents/backend-cho.md', 'agents/frontend-van-pelt.md']) {
      const text = read(persona);
      assert.match(text, /Code and tests together/);
      assert.doesNotMatch(text, /\*\*TDD:\*\*/);
      assert.doesNotMatch(text, /for independent review/);
    }
  });

  test('TS-076: final checks and one review of the whole diff run in parallel', () => {
    assert.match(verify, /dispatch the final checks and the review in parallel/);
    assert.match(verify, /one `REVIEW: increment NNN` bead/);
    assert.match(verify, /over the whole increment diff/);
    assert.match(verify, /This is the first run of the tests the engineers wrote/);
    assert.match(verify, /The reviewer runs no test/);
  });

  test('TS-076: a security surface is reviewed by Jane when staffed, otherwise by the planning model', () => {
    assert.match(verify, /Use `staff-lisbon` when the diff touches auth, permissions, tenant isolation, payments, PII or migrations and the plan has no Jane task/);
    assert.match(verify, /Lisbon adds none for the same surface/);
  });

  test('TS-077: one fix round, one message per engineer, one rerun, no recheck per finding', () => {
    assert.match(verify, /One fix round/);
    assert.match(verify, /send each engineer one message with all of his/);
    assert.match(verify, /confirms each review finding against the fix diff in that same run/);
    assert.match(verify, /No separate recheck dispatch per finding or per delivery/);
  });

  test('the conductor and Lisbon forbid per-delivery review, recheck and suite runs', () => {
    assert.match(read('skills/hele/SKILL.md'), /Never dispatch a review, a recheck or a suite run for one delivery/);
    assert.match(read('agents/staff-lisbon.md'), /once per increment, over the whole diff/);
  });

  test('Hightower checks only a delivery that contains a migration, backfill or seed', () => {
    assert.match(loop, /only when its changed paths contain a migration, backfill or production seed/);
    assert.match(loop, /answered from the document, with no dispatch/);
  });
});

describe('guided-delivery BR-10: the QA fix round runs the proof once', () => {
  test('TS-015: one message per owner, then phase 2 once on the fix diff', () => {
    const mode = build.slice(build.indexOf('<mode name="--from-qa">'), build.indexOf('</mode>'));
    assert.match(mode, /every finding of one owner in one message/);
    assert.match(mode, /run phase 2 once on the fix diff/);
  });
});

describe('guided-delivery BR-2 and BR-18: fewer workers before the build', () => {
  test('TS-079: corrections at the approval stop are one stub delta, same Wylie', () => {
    assert.match(read('skills/hele/SKILL.md'), /one stub delta per message of corrections/);
    assert.match(read('skills/hele-feature/SKILL.md'), /Never one new Wylie per PRD patch/);
  });

  test('TS-080: one specialist per investigation', () => {
    assert.match(read('skills/hele/SKILL.md'), /One specialist per investigation/);
    assert.match(read('skills/hele/SKILL.md'), /two specialists never study the same files/);
  });
});

describe('behavior-validation BR-17: QA does not repeat the build', () => {
  const qa = read('skills/hele-qa/SKILL.md');

  test('TS-023: final-check evidence is handed to Wylie and passed tests are not run again', () => {
    assert.match(qa, /The build's final checks are current evidence/);
    assert.match(qa, /never runs an engineer-owned test that passed there while the code identity is unchanged/);
    assert.match(qa, /listed as reused, with its original command and result/);
    assert.match(read('agents/qa-wylie.md'), /Reruns an engineer-owned test the final checks already passed on the same code/);
    assert.match(verify, /nobody runs those tests again on the same code/);
  });

  test('TS-023: QA is one Wylie run', () => {
    assert.match(qa, /carries phases 1 to 3 in a single dispatch/);
  });

  test('TS-023: no check is rerun before the pull request on unchanged code', () => {
    assert.match(
      read('skills/hele-verify-work/SKILL.md'),
      /Do not run the suite, typecheck or lint again before the push when the code is the code the final checks and QA passed/,
    );
  });
});

describe('visual-design BR-4: design follows the size of the visual change', () => {
  test('TS-006: unchanged screens and states a pattern covers are named, not redrawn', () => {
    const design = read('skills/hele-design/SKILL.md');
    assert.match(design, /Design what this increment changes, nothing else/);
    assert.match(design, /listed in the spec as `unchanged`, with no artboard and no layout/);
    assert.match(read('agents/design-vega.md'), /Draws an artboard for an unchanged screen/);
    assert.match(read('templates/design-spec.md'), /change="unchanged"/);
  });
});

describe('reasoning effort is opt-in per role', () => {
  test('the build passes agents.effort only when the role has a value', () => {
    assert.match(loop, /When `agents\.effort` has a value for the role, pass it as the reasoning effort of that dispatch; a missing key leaves the runtime default/);
    assert.match(read('.docs/configuration.md'), /### `agents\.effort`/);
    const defaults = JSON.parse(read('core/default-config.json'));
    assert.equal(defaults.agents.effort, undefined);
  });
});
