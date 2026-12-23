STATUS: READY
TASK_ID: BUILD-004
SHIFT: SHIFT-007
OPPORTUNITY: OPP-009
BRANCH: clone-loop
PROJECT: Break the Lift (fix round)

## Goal
Fix exactly the three QA issues in the existing **Break the Lift** app in `projects/break-the-lift/`. Core demo already works: power cut + dead rescue battery = **TRAPPED**, replay with one fix (new ARD battery) = **NOT TRAPPED**. Do not rebuild or change the concept. Educational simulation only — not safety certification, not professional advice, no live buildings.

## Hard rules
- Antigravity Engineering fixes code visibly in the IDE via `/clone-loop`. Muse does not build or fix code.
- Work only in `projects/break-the-lift/`, plus `CLONE_TASKS.md` status/completion note at the end.
- Commit and push **directly to branch `clone-loop`**. No pull requests. Never merge to `main`, never push to `main`.
- No secrets, API keys, signups, payments, external services/APIs/network calls. Fully offline once served locally.
- No tampering instructions anywhere. No scope creep: only the three QA fixes plus their tests/evidence. No new features/faults/fixes/pages/dependencies/build tooling.
- One attempt for BUILD-004; if blocked, mark BLOCKED with exact error.
- Fix rounds are uncapped; project stays locked until Akshay declares done/killed at Gate G5. DONE = BUILDER_CLAIMED_DONE only; further fix rounds may follow.

## Preserve
Plain static structure: index.html, styles.css, app.js, sim.js, sim.test.js, README.md in `projects/break-the-lift/`.
Run: `cd projects/break-the-lift && python3 -m http.server 8000` → http://localhost:8000
Test: `cd projects/break-the-lift && node sim.test.js`
All BUILD-003 criteria keep passing: deterministic sim, demo trapped → not-trapped one-fix, five stackable faults, safeguard timeline, plain-English explanation, disclaimer + LocalCircles 46% self-reported line, 360px no horizontal scroll, offline, tests pass.

## Fix 1 — Changing faults invalidates the old result
QA: after a run, toggling faults can leave old result/timeline/replay comparison visible for a stack it doesn't match.
Required:
1. Any fault-stack change after a completed or in-progress run (toggle on/off, remove, clear/reset, load demo preset) immediately invalidates the previous result.
2. Clear/hide stale: trapped/not-trapped result, journey outcome, turning-point/explanation, old timeline events, original-vs-replay comparison, replay-fix outcome based on old stack.
3. Shaft returns to neutral pre-run state or clearly marked invalidated; never keep old trapped/arrived state as if current.
4. Visible prompt where old result was, e.g. "Faults changed — run the scenario again to see the new result."
5. Replay-with-one-fix disabled after invalidation until fresh run + playback fully completes.
6. No silent re-run; user presses Run again. Demo preset load also clears previous result/comparison first.
7. Fault change during playback: stop/cancel cleanly, invalidate partial result, no leftover timers repainting old timeline/result or enabling Replay.

## Fix 2 — Safeguard labels: acted = did its job
QA: overload active → overload switch correctly refuses start but timeline labels it FAILED. Backwards.
Semantics everywhere: `acted` = triggered and correctly did its job; `failed` = needed but unable/dead; `not-needed` = not triggered.
Required:
1. Overload active, not fixed: overload-switch event = `acted`, wording = correctly refused/buzzer/prevented travel. Outcome stays not trapped, journey failed.
2. Audit all safeguard events (door curtain, overload, travel/power, ARD, generator/backup, levelling, alarm/intercom) for same semantics. Examples: dusty curtain obstructed = `failed`; ARD working = `acted`; ARD dead battery = `failed`; generator restoring power = `acted`; untriggered = `not-needed`; unused alarm never `failed`.
3. Fix sim logic, timeline, UI mapping, explanation, tests asserting wrong labels. Do not change outcome logic to make labels pass.
4. sim.test.js assertions at minimum: overload alone → not trapped, journey failed, overload event `acted`; demo trapped → ARD event `failed`; demo + `new-ard-battery` → not trapped, ARD event `acted`; at least one genuinely untriggered safeguard = `not-needed`. Assertions must specifically identify the overload/ARD events.

## Fix 3 — Replay unlocks only after playback fully completes
QA: Replay can become available before animation/timeline playback finishes.
Required:
1. From Run pressed until animation + timeline fully complete, Replay and its fix selector stay disabled.
2. Replay enables only after final timeline event shown and final result/explanation visible.
3. No double-run: during run/replay playback, Run/Replay cannot start overlapping playback (disable preferred, clear busy state). No duplicate timers/events/mixed results.
4. Same during replay playback for controls that could restart or change comparison mid-playback.
5. Fault toggles during playback: disabled, or cleanly cancel + invalidate per Fix 1. Consistent behaviour, never half-played old result completing later.
6. After normal completion controls return to correct enabled state without refresh. Cancelled playback: no pending callback shows old result, appends events, or enables Replay.
7. Browser-verify and record evidence: scenario run, Replay disabled throughout playback, enabled only after final timeline/result, rapid double-activation created no overlap/duplicates.

## Tests
Extend sim.test.js (built-in node:assert only), keep BUILD-003 tests passing:
- `runScenario(['overload'], null)` → not trapped, journey failed, overload event `acted`.
- `runScenario(['power-cut','dead-rescue-battery'], null)` → trapped, ARD event `failed`.
- `runScenario(['power-cut','dead-rescue-battery'], 'new-ard-battery')` → not trapped, ARD event `acted`.
- Untriggered safeguard = `not-needed` in a genuine case.
- Determinism deep-equal still holds; single-fault/demo outcomes unchanged.

## Acceptance criteria (verify each)
1. After any run, toggling any fault clears/hides old result, explanation, timeline, comparison; "run again" prompt shows; shaft neutral/invalidated; Replay disabled until fresh run completes.
2. Demo preset after previous run clears previous result/comparison.
3. Fault change during playback prevented or cleanly cancels, no later repaint, no Replay from cancelled run.
4. Overload alone: overload switch `acted` with correct-refusal wording; not trapped, journey failed.
5. Labels follow acted/failed/not-needed semantics across full chain.
6. Demo still trapped → one-fix not-trapped, comparison names only that fix.
7. Replay disabled throughout playback, enables only after final timeline/result visible.
8. Rapid Run/Replay activation: no overlap, duplicates, mixed comparisons, wrong results.
9. Controls restore correctly after completion without refresh; after invalidation Replay stays disabled until fresh run completes.
10. `node sim.test.js` exit 0 including new label assertions.
11. Serves via python3 http.server 8000, no console errors, no external requests.
12. Disclaimer + LocalCircles line remain; 360px OK; no tampering instructions.

## Verify before DONE
```bash
cd projects/break-the-lift
node sim.test.js
python3 -m http.server 8000
```
Browser evidence: demo run → toggle fault → stale outputs clear + prompt + Replay disabled; overload alone → acted; Replay disabled during playback, enabled after final event/result; double-activation safe; demo replay trapped → not-trapped; no console errors/external requests. Completion note: test output summary, browser evidence Fixes 1–3, demo confirmation, console check, any unverified criterion named.

## Do not touch
Anything outside `projects/break-the-lift/` except CLONE_TASKS.md finish update. ARCHITECTURE.md, AGENTS.md, STANDARDS.md, departments/, templates/, shifts/, .agents/. Branch main; no PRs; no dependencies/package.json/build tooling.

## Finish protocol
All criteria verified: STATUS: DONE in CLONE_TASKS.md + completion note with evidence, commit, push directly to `clone-loop`. DONE = BUILDER_CLAIMED_DONE only; Akshay alone declares done/killed at G5.
Blocked: STATUS: BLOCKED + exact error/failing criterion, commit, push directly to `clone-loop`. No silent retry under BUILD-004. Never open a PR, never merge/push main.
