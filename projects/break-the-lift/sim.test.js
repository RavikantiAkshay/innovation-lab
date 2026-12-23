'use strict';

const assert = require('node:assert');
const { FAULTS, FIXES, DEMO_SCENARIO, runScenario } = require('./sim.js');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL: ${name}`);
    console.error(`  ${err.stack || err.message}`);
  }
}

const EXPECTED_ACTORS = [
  'Door safety curtain',
  'Overload switch',
  'Normal travel',
  'ARD rescue device',
  'Backup generator',
  'Levelling check',
  'Alarm / intercom',
];

function assertValidTimeline(res) {
  assert.strictEqual(res.timeline.length, 7, 'timeline must contain all 7 safeguards');
  assert.deepStrictEqual(
    res.timeline.map((e) => e.actor),
    EXPECTED_ACTORS,
    'timeline must preserve safeguard chain order'
  );
  for (let i = 0; i < res.timeline.length; i += 1) {
    const ev = res.timeline[i];
    assert.strictEqual(ev.step, i + 1);
    assert.strictEqual(typeof ev.time, 'number');
    if (i > 0) {
      assert.ok(ev.time > res.timeline[i - 1].time, 'timeline times must strictly increase');
    }
    assert.ok(
      ['acted', 'failed', 'not-needed'].includes(ev.result),
      `invalid result: ${ev.result}`
    );
    assert.ok(typeof ev.action === 'string' && ev.action.length > 0);
  }
}

// 1. Metadata shape
test('defines exactly 5 faults and 5 matching fixes', () => {
  assert.strictEqual(FAULTS.length, 5);
  assert.strictEqual(FIXES.length, 5);
  const faultIds = new Set(FAULTS.map((f) => f.id));
  for (const fix of FIXES) {
    assert.ok(faultIds.has(fix.fixesFault), `fix ${fix.id} maps to unknown fault`);
  }
  assert.deepStrictEqual(Array.from(DEMO_SCENARIO.faults), [
    'power-cut',
    'dead-rescue-battery',
  ]);
  assert.strictEqual(DEMO_SCENARIO.recommendedFix, 'new-ard-battery');
});

// 2. Deterministic replay (deep equality)
test('deterministic replay produces deep-equal outputs for identical inputs', () => {
  const run1 = runScenario(['power-cut', 'dead-rescue-battery'], null);
  const run2 = runScenario(['power-cut', 'dead-rescue-battery'], null);
  assert.deepStrictEqual(run1, run2);

  const replay1 = runScenario(['power-cut', 'dead-rescue-battery'], 'new-ard-battery');
  const replay2 = runScenario(['power-cut', 'dead-rescue-battery'], 'new-ard-battery');
  assert.deepStrictEqual(replay1, replay2);
});

// 3. Zero faults baseline
test('zero faults runs a normal successful journey', () => {
  const res = runScenario([], null);
  assertValidTimeline(res);
  assert.strictEqual(res.outcome, 'not-trapped');
  assert.strictEqual(res.journey, 'succeeded');
  assert.strictEqual(res.tripHazard, false);
  assert.strictEqual(res.doorReopen, false);
  assert.strictEqual(res.overloadBuzzer, false);
});

// 4. Named reference scenario (original)
test('reference scenario power-cut + dead-rescue-battery traps passengers and names dead ARD battery', () => {
  const res = runScenario(['power-cut', 'dead-rescue-battery'], null);
  assertValidTimeline(res);
  assert.strictEqual(res.outcome, 'trapped');
  assert.strictEqual(res.journey, 'interrupted');
  assert.match(res.turningPoint, /dead ard|rescue battery/i);
  assert.match(res.explanation, /dead ard|rescue battery/i);
  assert.match(res.explanation, /power cut alone/i);
  assert.strictEqual(res.timeline[3].id, 'ard-rescue');
  assert.strictEqual(res.timeline[3].result, 'failed');
  assert.strictEqual(res.timeline[6].id, 'alarm-intercom');
  assert.strictEqual(res.timeline[6].result, 'acted');
});

// 5. One fix changes the outcome (new-ard-battery)
test('reference scenario with new-ard-battery yields not-trapped and ARD acted', () => {
  const res = runScenario(['power-cut', 'dead-rescue-battery'], 'new-ard-battery');
  assertValidTimeline(res);
  assert.strictEqual(res.outcome, 'not-trapped');
  assert.strictEqual(res.journey, 'interrupted');
  const ard = res.timeline.find((e) => e.id === 'ard-rescue');
  assert.ok(ard);
  assert.strictEqual(ard.result, 'acted');
});

// 6. Generator backup overrides power-cut regardless of dead ARD battery
test('generator-backup restores power even when ARD battery is dead', () => {
  const res = runScenario(['power-cut', 'dead-rescue-battery'], 'generator-backup');
  assertValidTimeline(res);
  assert.strictEqual(res.outcome, 'not-trapped');
  assert.strictEqual(res.journey, 'succeeded');
  const gen = res.timeline.find((e) => e.id === 'generator-backup');
  assert.strictEqual(gen.result, 'acted');
});

// 7. Single-fault behaviors
test('single fault: dusty-door-curtain -> not-trapped, failed, doors reopen', () => {
  const res = runScenario(['dusty-door-curtain'], null);
  assertValidTimeline(res);
  assert.strictEqual(res.outcome, 'not-trapped');
  assert.strictEqual(res.journey, 'failed');
  assert.strictEqual(res.doorReopen, true);
  assert.strictEqual(res.timeline[0].result, 'failed');
  assert.match(res.turningPoint, /curtain/i);
});

test('single fault: overload -> not-trapped, journey failed, overload switch acted (buzzer/refusal)', () => {
  const res = runScenario(['overload'], null);
  assertValidTimeline(res);
  assert.strictEqual(res.outcome, 'not-trapped');
  assert.strictEqual(res.journey, 'failed');
  assert.strictEqual(res.overloadBuzzer, true);
  const overloadEv = res.timeline.find((e) => e.id === 'overload-switch');
  assert.ok(overloadEv, 'overload-switch event must exist');
  assert.strictEqual(overloadEv.result, 'acted');
  assert.match(overloadEv.action, /correctly|refused|buzzer/i);
  const travelEv = res.timeline.find((e) => e.id === 'normal-travel');
  assert.strictEqual(travelEv.result, 'not-needed');
  assert.match(res.turningPoint, /overload/i);
  assert.match(res.explanation, /buzzer/i);
});

test('single fault: power-cut alone -> not-trapped via ARD', () => {
  const res = runScenario(['power-cut'], null);
  assertValidTimeline(res);
  assert.strictEqual(res.outcome, 'not-trapped');
  assert.strictEqual(res.journey, 'interrupted');
  const ard = res.timeline.find((e) => e.id === 'ard-rescue');
  assert.strictEqual(ard.result, 'acted');
  assert.match(res.turningPoint, /ARD/i);
});

test('single fault: dead-rescue-battery alone -> normal journey', () => {
  const res = runScenario(['dead-rescue-battery'], null);
  assertValidTimeline(res);
  assert.strictEqual(res.outcome, 'not-trapped');
  assert.strictEqual(res.journey, 'succeeded');
  assert.strictEqual(res.tripHazard, false);
  const ard = res.timeline.find((e) => e.id === 'ard-rescue');
  assert.strictEqual(ard.result, 'not-needed');
});

test('single fault: mis-levelling alone -> not-trapped, trip hazard flagged', () => {
  const res = runScenario(['mis-levelling'], null);
  assertValidTimeline(res);
  assert.strictEqual(res.outcome, 'not-trapped');
  assert.strictEqual(res.tripHazard, true);
  const lev = res.timeline.find((e) => e.id === 'levelling-check');
  assert.strictEqual(lev.result, 'failed');
  assert.match(res.turningPoint, /levelling/i);
});

// 8. Each fix neutralises strictly its matching fault and nothing else
test('irrelevant fix does not prevent trapping in reference scenario', () => {
  for (const wrongFix of ['clean-curtain', 'offload-passengers', 'relevel-drive']) {
    const res = runScenario(['power-cut', 'dead-rescue-battery'], wrongFix);
    assertValidTimeline(res);
    assert.strictEqual(res.outcome, 'trapped', `${wrongFix} must not fix power-cut + dead ARD`);
  }
});

test('each matching fix resolves its own single fault cleanly', () => {
  assert.strictEqual(runScenario(['dusty-door-curtain'], 'clean-curtain').journey, 'succeeded');
  assert.strictEqual(runScenario(['overload'], 'offload-passengers').journey, 'succeeded');
  assert.strictEqual(runScenario(['power-cut'], 'generator-backup').journey, 'succeeded');
  assert.strictEqual(runScenario(['mis-levelling'], 'relevel-drive').tripHazard, false);
});

// 9. Fault ordering preserved & deduplicated; invalid inputs rejected
test('preserves fault addition order and deduplicates repeated IDs', () => {
  const res = runScenario(['overload', 'power-cut', 'overload'], null);
  assert.deepStrictEqual(res.faults, ['overload', 'power-cut']);
});

test('accepts a Set of faults and rejects unknown IDs', () => {
  const res = runScenario(new Set(['power-cut', 'dead-rescue-battery']), null);
  assert.strictEqual(res.outcome, 'trapped');
  assert.throws(() => runScenario(['not-a-fault'], null), /Unknown fault ID/);
  assert.throws(() => runScenario(['power-cut'], 'not-a-fix'), /Unknown fix ID/);
});

// 10. Combined precedence: dusty curtain blocks before overload; ARD + mis-levelling flags hazard
test('dusty curtain blocks before overload check, and ARD rescue with mis-levelling keeps tripHazard true', () => {
  const blocked = runScenario(['overload', 'dusty-door-curtain'], null);
  assert.strictEqual(blocked.doorReopen, true);
  assert.strictEqual(blocked.overloadBuzzer, false);
  assert.strictEqual(blocked.timeline[0].result, 'failed');
  assert.strictEqual(blocked.timeline[1].result, 'not-needed');

  const ardStep = runScenario(['power-cut', 'mis-levelling'], null);
  assert.strictEqual(ardStep.outcome, 'not-trapped');
  assert.strictEqual(ardStep.tripHazard, true);
  assert.strictEqual(ardStep.timeline[3].result, 'acted');
  assert.strictEqual(ardStep.timeline[5].result, 'failed');
});

// 11. BUILD-004 Fix 2: safeguard semantics (acted = did its job, failed = needed but unable, not-needed = untriggered)
test('safeguard semantics: untriggered safeguards are not-needed and unused alarm is never failed', () => {
  const baseline = runScenario([], null);
  const ard = baseline.timeline.find((e) => e.id === 'ard-rescue');
  const gen = baseline.timeline.find((e) => e.id === 'generator-backup');
  const alarm = baseline.timeline.find((e) => e.id === 'alarm-intercom');
  assert.strictEqual(ard.result, 'not-needed');
  assert.strictEqual(gen.result, 'not-needed');
  assert.strictEqual(alarm.result, 'not-needed');

  const demo = runScenario(['power-cut', 'dead-rescue-battery'], null);
  const demoArd = demo.timeline.find((e) => e.id === 'ard-rescue');
  const demoAlarm = demo.timeline.find((e) => e.id === 'alarm-intercom');
  assert.strictEqual(demoArd.result, 'failed');
  assert.strictEqual(demoAlarm.result, 'acted');

  const fixedDemo = runScenario(['power-cut', 'dead-rescue-battery'], 'new-ard-battery');
  const fixedArd = fixedDemo.timeline.find((e) => e.id === 'ard-rescue');
  const fixedAlarm = fixedDemo.timeline.find((e) => e.id === 'alarm-intercom');
  assert.strictEqual(fixedArd.result, 'acted');
  assert.strictEqual(fixedAlarm.result, 'not-needed');

  for (const faults of [
    [],
    ['power-cut'],
    ['dusty-door-curtain'],
    ['dead-rescue-battery'],
    ['overload'],
    ['mis-levelling'],
    ['power-cut', 'dead-rescue-battery'],
  ]) {
    const res = runScenario(faults, null);
    const ev = res.timeline.find((e) => e.id === 'alarm-intercom');
    assert.notStrictEqual(ev.result, 'failed', 'unused alarm must never be marked failed');
  }
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
