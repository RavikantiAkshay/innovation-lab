STATUS: DONE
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

## Completion note (BUILD-004 — BUILDER_CLAIMED_DONE)

- **Status:** `BUILDER_CLAIMED_DONE` (awaiting QA re-check and Akshay's G5 final acceptance; single-project lock stays on **Break the Lift**; pushed directly to `clone-loop`, no PR, not merged to `main`).
- **What changed (exactly the 3 QA fixes + tests/evidence):**
  - **Fix 1 (fault changes invalidate old results):** In `app.js`, any fault-stack change (`toggleFault`, `removeFault`, `Clear all`, or `Demo` preset load) calls `invalidatePreviousRun()`, which cancels any active playback timer (bumping `playbackToken`), clears `originalResult`/`replayResult`, clears and hides stale timeline/result/comparison/rewatch outputs (including clearing their text), resets the shaft to neutral pre-run (`G`, `Mains OK`, `Invalidated`, doors open, `T+0s`), displays `"Faults changed — run the scenario again to see the new result."` (styled with `.empty-callout.is-invalidated` in `styles.css`), and disables Replay until a fresh run + playback completes. Zero silent re-runs; demo preset clears previous result/comparison before running.
  - **Fix 2 (safeguard semantics: `acted` = did its job, `failed` = needed but unable, `not-needed` = untriggered):** Audited all 7 safeguard events across every branch in `sim.js`. Updated `overload-switch` in the unfixed overload branch from `failed` to `acted` with correct-refusal/buzzer wording, and aligned `normal-travel` (`not-needed`), `turningPoint`, and `explanation` wording (keeping outcome `not-trapped`, `journey: 'failed'`, `overloadBuzzer: true`, and keeping `"buzzer"` in `explanation`). Confirmed all other events follow semantics (dusty curtain `failed`, working/new ARD `acted`, dead ARD `failed`, generator restoring power `acted`, untriggered safeguards `not-needed`, unused alarm never `failed`). Updated & extended `sim.test.js`.
  - **Fix 3 (Replay unlocks only after playback completes; no overlapping double-runs):** In `app.js`, added `isPlaying`, `playbackMode`, and monotonic `playbackToken` guards. `originalResult` and `replayResult` are only committed in `finishPlayback()`, so Replay and its fix radios stay disabled throughout playback and unlock only after all 7 events and the final result/explanation are visible. During run/replay/rewatch playback, `Run scenario`, `Demo`, `Replay with one fix`, `Rewatch original`, and the fix radio fieldset are all disabled with busy labels (`Running…` / `Replaying…`). Comparison hides during fresh replay and restores cleanly on completion (including after `Rewatch original`). Mid-playback fault toggles cleanly cancel playback and invalidate with no stale callbacks.
- **Files touched:** `projects/break-the-lift/sim.js`, `projects/break-the-lift/sim.test.js`, `projects/break-the-lift/app.js`, `projects/break-the-lift/styles.css`, `CLONE_TASKS.md`.
- **Test output (`cd projects/break-the-lift && node sim.test.js`):**
  - Exit code `0` — **17 passed, 0 failed**.
  - Includes new/updated assertions: `overload` alone → `not-trapped`, `journey: 'failed'`, `overload-switch` event `acted` (correct-refusal/buzzer wording), `normal-travel` `not-needed`; demo `power-cut` + `dead-rescue-battery` → `trapped`, `ard-rescue` `failed`, `alarm-intercom` `acted`; demo + `new-ard-battery` → `not-trapped`, `ard-rescue` `acted`, `alarm-intercom` `not-needed`; baseline untriggered `ard-rescue`/`generator-backup`/`alarm-intercom` = `not-needed`; unused alarm never `failed` across all baseline/single-fault/demo scenarios; determinism deep-equality holds.
- **Browser QA evidence (`python3 -m http.server 8000` + headless Chromium via `agent-browser` CLI, screenshots visually inspected):**
  - Note: IDE `browser` subagent remains unavailable without Chrome `DevToolsActivePort`, so live QA used headless Chromium via `agent-browser`.
  - **Console & network:** `0` console errors, `0` page errors, `4` local HTTP `200` requests (`/`, `styles.css`, `sim.js`, `app.js`), `0` external hosts, `0` `404`s.
  - **Fix 3 — playback lock & rapid double-activation:**
    - Rapidly clicked `demo-btn` (twice), `run-btn`, and `replay-btn`: at `250ms` mid-playback, `runDisabled: true ("Running…")`, `demoDisabled: true`, `replayFieldsetDisabled: true`, `replayBtnDisabled: true`, `timelineCountMid: 2`, `resultHiddenMid: true`. After completion: `runDisabled: false ("Run scenario")`, `demoDisabled: false`, `replayFieldsetDisabled: false`, `replayBtnDisabled: false`, `timelineCountEnd: 7`, `outcome: "TRAPPED"`, `ardRes: "FAILED"`.
    - Rapidly clicked `replay-btn` (twice) and `run-btn`: at `250ms` mid-replay, `runDisabled: true`, `replayFieldsetDisabled: true`, `replayBtnDisabled: true ("Replaying…")`, `viewOrigDisabled: true`, `compHiddenMid: true`. After completion: all controls restored (`false`), `viewOrigHidden: false`, `timelineCountEnd: 7`, `ardRes: "ACTED"`, comparison banner: `Power cut + Dead ARD battery: TRAPPED → NOT TRAPPED by changing only "New ARD rescue battery".`
  - **Fix 1 — invalidation after completed run/replay:** Toggled `mis-levelling` on → immediately `timelineCount: 0`, `resultHidden: true`, `compHidden: true`, `viewOrigHidden: true`, prompt `"Faults changed — run the scenario again to see the new result."`, shaft `floor: "G"`, `power: "Mains OK"`, `mode: "Invalidated"`, `alarm: "false"`, `replayFieldsetDisabled: true`, `replayBtnDisabled: true`, `runDisabled: false` (verified visually in `build004_fix1_invalidated.png`).
  - **Fix 1 — mid-playback cancel & zero leftover timers:** Started run, at `1000ms` had `midEvents: 3`, `runDisabled: true`, `replayDisabled: true`; toggled `overload` → immediately `afterCancelEvents: 0`, `mode: "Invalidated"`, `runDisabled: false`, `replayDisabled: true`, prompt shown. Waited `5000ms` → still `afterWaitEvents: 0`, `resultHidden: true`, `replayDisabled: true`.
  - **Fix 2 — overload alone in browser:** `NOT TRAPPED`, `Journey failed`, `buzzer: "true"`, `2. Overload switch` = `ACTED` (`"Load exceeds rated capacity. The overload switch correctly detected the overload, sounded the buzzer, kept the doors open, and refused to start the lift."`), `3. Normal travel` = `NOT NEEDED`, `7. Alarm / intercom` = `NOT NEEDED`, `replayUnlocked: true` (verified visually in `build004_fix2_overload_acted.png`).
  - **Fix 1 — demo preset after overload run:** Immediately cleared previous result/comparison (`resultHiddenImmediately: true`, `compHiddenImmediately: true`, `replayDisabledImmediately: true`), loaded `["Mains power cut", "Dead rescue (ARD) battery"]`, and finished as `TRAPPED`, `ardRes: "FAILED"`, `alarmRes: "ACTED"`.
  - **Mobile `360×640`:** `scrollW: 345` (`innerW: 360`, zero horizontal scroll), `noticeBottom: 226` (disclaimer + LocalCircles 46% self-reported line visible above the fold).
- **Criteria not directly verified:** Physical OS offline toggle not performed (offline readiness inferred from 0 external requests). `Rewatch original` button end-to-end click and `Remove` / `Clear all` mid-playback clicks were not separately scripted in this round (all share `invalidatePreviousRun()` / `finishPlayback()`), and `dusty-door-curtain` / `generator-backup` / `mis-levelling` animations remain covered by `sim.test.js` logic assertions rather than new screenshots.
