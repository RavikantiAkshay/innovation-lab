STATUS: DONE
TASK_ID: BUILD-003
SHIFT: SHIFT-007
OPPORTUNITY: OPP-009
BRANCH: clone-loop
PROJECT: Break the Lift

## Goal

Build **Break the Lift** in `projects/break-the-lift/` in the innovation-lab repo: an animated, educational, local web app set in an Indian residential apartment building. The user stacks faults one by one onto a lift, watches each safeguard act or fail on a timeline, sees whether people get trapped, then replays the **exact same scenario** with only **one fix** changed and sees whether the outcome changes. The result screen explains the turning point in plain English.

This is a simulation for learning. It is not safety certification, not professional advice, and not connected to any live building.

## Hard rules

- You are Antigravity Engineering, building visibly in the IDE. Muse does not build or fix code.
- Build only this project, in `projects/break-the-lift/` only.
- Do not merge to `main`. Work on branch `clone-loop`, commit there, push there.
- No secrets, no API keys, no signups, no payments, no external services or APIs. The app must work fully offline after install.
- No tampering instructions: faults are described as failure conditions for learning, never as how-to instructions for disabling real lift safeguards.
- No scope creep: build exactly the scope below, nothing extra.
- One attempt for TASK_ID BUILD-003. If blocked, mark BLOCKED with the exact error instead of silently retrying.

## Tech choice (exact, do not substitute)

Plain static web app, no build step, no framework, no dependencies:

- `projects/break-the-lift/index.html`
- `projects/break-the-lift/styles.css`
- `projects/break-the-lift/app.js` — UI and rendering
- `projects/break-the-lift/sim.js` — pure deterministic simulation logic, no DOM access, loadable both in the browser and in Node for tests
- `projects/break-the-lift/sim.test.js` — Node test script using only built-in `node:assert`
- `projects/break-the-lift/README.md`

Run command (exact, state this in README):

```bash
cd projects/break-the-lift && python3 -m http.server 8000
```

Then open `http://localhost:8000`. No `npm install`, nothing to download.

Test command (exact):

```bash
cd projects/break-the-lift && node sim.test.js
```

## Simulation model (exact)

The simulation is a deterministic state machine in `sim.js`. Same inputs must always produce the identical outcome and identical timeline. No `Math.random()`, no dates, no timers inside `sim.js` — the animation layer in `app.js` only plays back the timeline `sim.js` returns.

Scenario inputs:

- `faults`: a set of active fault IDs, stacked by the user one by one.
- `fix`: exactly one fix ID applied on replay, or `null` for the original run.

The five faults (all five must exist, each stackable in any combination):

1. `power-cut` — Mains power fails while the lift is between floors.
2. `dusty-door-curtain` — Dust blocks the door safety curtain sensor, so the doors keep reopening and the lift cannot start.
3. `dead-rescue-battery` — The automatic rescue device (ARD) battery is dead, so on power failure the lift cannot move itself to the nearest floor.
4. `overload` — Too many people/boarded load above rated capacity; the overload switch prevents starting.
5. `mis-levelling` — The lift stops noticeably above/below floor level, creating a step at the doorway.

The five matching fixes (each fix neutralises exactly its matching fault and nothing else):

1. `generator-backup` — fixes `power-cut`: backup power restores supply after a short delay.
2. `clean-curtain` — fixes `dusty-door-curtain`: curtain cleaned, doors close normally.
3. `new-ard-battery` — fixes `dead-rescue-battery`: ARD moves the lift to the nearest floor and opens doors on power failure.
4. `offload-passengers` — fixes `overload`: some passengers step out, load within capacity.
5. `relevel-drive` — fixes `mis-levelling`: drive recalibrated, lift stops level with the floor.

Safeguard chain the simulation must model, in order, each producing a timeline event with `time` (simulated seconds, fixed values), `actor`, `action`, and `result` (`acted` / `failed` / `not-needed`):

1. Door safety curtain check before starting.
2. Overload switch check before starting.
3. Normal travel between floors.
4. On power failure: ARD rescue attempt (needs working ARD battery).
5. On power failure: generator/backup supply attempt (if that fix is applied).
6. Levelling check on arrival.
7. Alarm/intercom call for help (always available, always last resort).

Outcome logic (deterministic, exactly this):

- If `dusty-door-curtain` is active and not fixed: lift never starts, doors keep reopening. Outcome: **not trapped** (people can walk out), but journey failed. Turning point: the curtain.
- Else if `overload` is active and not fixed: lift refuses to start, buzzer sounds. Outcome: **not trapped**, journey failed. Turning point: the overload switch.
- Else the lift starts travelling. If `power-cut` is active and not fixed by `generator-backup`:
  - If `dead-rescue-battery` is also active and not fixed by `new-ard-battery`: ARD cannot move the lift. Outcome: **trapped** between floors until external rescue. Turning point: the dead ARD battery — power cut alone would not have trapped anyone.
  - If the ARD battery works (fault absent or fixed): ARD moves lift to nearest floor, doors open. Outcome: **not trapped**. Turning point: the ARD.
  - If `generator-backup` fix is applied: power returns, normal travel resumes. Outcome: **not trapped** regardless of ARD state. Turning point: backup power.
- If the lift arrives and `mis-levelling` is active and not fixed: doors open with a step at the doorway; outcome **not trapped**, but flagged as a trip hazard. Turning point: levelling.
- If no unfixed fault blocks the journey: normal arrival, doors open level. Outcome: **not trapped**, journey succeeded.

`sim.js` must export a pure function `runScenario(faults, fix)` returning an object with at least: `outcome` (`trapped` / `not-trapped`), `journey` (`succeeded` / `failed` / `interrupted`), `timeline` (ordered array of safeguard events as above), `turningPoint` (plain-English sentence naming the safeguard/fault that decided the outcome), and `explanation` (2–3 plain-English sentences a first-time user can repeat back).

Named reference scenario (must be the app's preset demo button, labelled "Try the demo: power cut + dead rescue battery"):

- Original: faults = [`power-cut`, `dead-rescue-battery`], fix = `null` → outcome **trapped**. Explanation must make clear the power cut alone was survivable and the dead ARD battery is what trapped people.
- Replay with one fix: same faults, fix = `new-ard-battery` → outcome **not trapped**, ARD moves lift to nearest floor. Only the fix differs; everything else identical.

## UI requirements

Single page, three areas, usable at 360px width without horizontal scrolling:

1. **Fault stack panel:** five fault toggles with plain-English names and one-line descriptions. User stacks faults one by one; the stack is visibly listed in the order added. "Run scenario" button. "Try the demo" preset button loading the named reference scenario.
2. **Lift shaft animation:** a vertical shaft with floors, a lift car that moves/stops between floors, doors that open/close/reopen, passengers visible in the car, and a clear visual state for trapped (car stopped between floors, alarm indicator) vs arrived. Animation plays back the timeline from `sim.js`; it must not invent its own logic.
3. **Safeguard timeline + result:** timeline events appear in order as the animation plays, each marked acted/failed/not-needed. Result panel shows trapped/not-trapped, journey outcome, and the plain-English turning-point explanation.
4. **One-fix replay:** after a run, a "Replay with one fix" control lets the user pick exactly one of the five fixes and re-runs the identical fault stack. The UI must show original vs replay outcome side by side (or clearly stacked on mobile) with the single changed fix named, so the difference is unmistakable.
5. **Disclaimer, visible without scrolling on desktop and above the fold on mobile:** "Educational simulation only. Not safety certification or professional advice. Never tamper with real lift safeguards — call your lift maintenance provider." Also one line of context: "In a LocalCircles survey (July 2026), 46% of respondents said they or a family member had been trapped in a lift in the previous 12 months (self-reported)."
6. Empty/error states: running with zero faults shows a normal successful journey (not an error). Replay control is disabled with an explanation until a first run exists.

Visual quality: clean, serious, readable. No lorem ipsum, no placeholder text, no broken layout. Judged like a human user would judge it.

## README requirements

`projects/break-the-lift/README.md` must contain: what the app is, the exact run command above, the exact test command above, how the simulation model works (faults, fixes, safeguard chain, outcome logic summary), the educational disclaimer, and the LocalCircles survey line with its self-reported caveat.

## Do not touch

- Anything outside `projects/break-the-lift/`, except updating `CLONE_TASKS.md` status/completion note at the end.
- `ARCHITECTURE.md`, `AGENTS.md`, `STANDARDS.md`, `departments/`, `templates/`, `shifts/`, `.agents/`.
- Branch `main` — never merge, never push there.
- No new dependencies, no package.json, no build tooling.

## Acceptance criteria (every one testable; verify each yourself)

1. `cd projects/break-the-lift && python3 -m http.server 8000` serves the app at `http://localhost:8000` with no console errors and no network requests to external hosts.
2. All five faults can be stacked in any combination; the stack list shows them in the order added; removing a fault updates the stack.
3. Deterministic replay: running the same fault stack with the same fix twice produces identical outcome, identical timeline events, and identical explanation text. `sim.test.js` asserts this by deep-equality on two `runScenario` calls.
4. Named reference scenario: `runScenario(['power-cut','dead-rescue-battery'], null)` returns outcome `trapped`, and its explanation names the dead ARD/rescue battery as the turning point. Asserted in `sim.test.js`.
5. One fix changes the outcome: `runScenario(['power-cut','dead-rescue-battery'], 'new-ard-battery')` returns outcome `not-trapped` with the ARD event marked `acted`. Asserted in `sim.test.js`. The in-app "Try the demo" preset loads exactly this scenario, and replaying it with the new-ARD-battery fix shows trapped → not-trapped side by side with only that one fix named as changed.
6. Each single fault alone behaves per the outcome logic: dusty curtain → not trapped, journey failed, doors reopen; overload → not trapped, journey failed, buzzer/refusal; power cut alone → not trapped via ARD; dead rescue battery alone (no power cut) → normal journey; mis-levelling alone → not trapped, trip-hazard flagged. Each asserted in `sim.test.js`.
7. Safeguard timeline shows every safeguard in the chain in order, each marked acted/failed/not-needed, synchronised with the shaft animation.
8. Result explanation is plain English: a first-time user can say why people were or were not trapped and which single safeguard decided it.
9. Educational disclaimer and LocalCircles 46% line (with self-reported caveat) are visible in the app and in README.
10. `node sim.test.js` passes with exit code 0. README run/test commands work exactly as written from a clean checkout.
11. Layout works at 360px width with no horizontal scrolling; all controls reachable and labelled.
12. No external APIs, keys, signups, payments, or network calls; app works offline once served locally. No tampering instructions anywhere in UI, code comments, or README.

## Verify before marking DONE

Run these yourself and record the actual results in your completion note:

```bash
cd projects/break-the-lift
node sim.test.js
python3 -m http.server 8000   # open http://localhost:8000, run the demo preset, replay with the ARD fix, check console
```

Completion note must state: test command output summary (pass/fail counts), that the demo preset showed trapped → not-trapped with one fix, that the page loaded with no console errors and no external requests, and any criterion you could not verify, named explicitly.

## Finish protocol

- All acceptance criteria verified: set `STATUS: DONE` in `CLONE_TASKS.md` (this means BUILDER_CLAIMED_DONE only — Akshay alone declares the project done), add the completion note with verification evidence, commit everything to branch `clone-loop`, and push.
- Blocked or a criterion cannot be met: set `STATUS: BLOCKED`, record the exact error or failing criterion, commit, and push. Do not silently retry under the same TASK_ID.
- Never merge to `main`.

## Completion note (BUILD-003 — BUILDER_CLAIMED_DONE)

- **Status:** `BUILDER_CLAIMED_DONE` (awaiting QA verification and Akshay's G5 final acceptance; not merged to `main`).
- **What changed:** Built **Break the Lift** as a plain, offline static web app with no dependencies, no build step, no external APIs, and no tampering instructions. Added pure deterministic simulation engine (`sim.js`), Node test suite (`sim.test.js`), responsive architectural UI (`index.html`, `styles.css`, `app.js`), and `README.md`.
- **Files touched:**
  - `projects/break-the-lift/index.html` (created; includes inline SVG data-URI favicon to prevent 404s)
  - `projects/break-the-lift/styles.css` (created; includes `[hidden] { display: none !important; }` fix caught during visual QA)
  - `projects/break-the-lift/app.js` (created; timeline-synchronized shaft playback, ordered stack, one-fix replay side-by-side comparison)
  - `projects/break-the-lift/sim.js` (created; pure deterministic state machine, no DOM, no randomness, no dates, no timers)
  - `projects/break-the-lift/sim.test.js` (created; built-in `node:assert` only)
  - `projects/break-the-lift/README.md` (created; exact run/test commands, model summary, disclaimer, LocalCircles survey line)
  - `CLONE_TASKS.md` (status updated to `STATUS: DONE` and completion note added)
- **Test command (`cd projects/break-the-lift && node sim.test.js`):**
  - Exit code `0` — **16 passed, 0 failed**.
  - Covers: 5 faults / 5 matching fixes metadata, deep-equality determinism on repeated calls, zero-fault normal journey, reference scenario (`power-cut` + `dead-rescue-battery` → `trapped`, names dead ARD rescue battery and power cut alone survivable), one-fix replay (`new-ard-battery` → `not-trapped`, ARD event `acted`), `generator-backup` override regardless of ARD state, all 5 single-fault outcomes, irrelevant fixes staying `trapped`, each matching fix resolving its single fault, fault order preservation + deduplication, `Set` input + invalid ID rejection, and combined precedence (`dusty-door-curtain` before `overload`; ARD + `mis-levelling` retaining `tripHazard: true`).
- **Live server & browser verification (`python3 -m http.server 8000` + headless Chromium via `agent-browser` CLI):**
  - Note: IDE `browser` subagent could not attach because Chrome remote debugging (`DevToolsActivePort`) was unavailable, so verification ran via `agent-browser` CLI against `http://localhost:8000` and screenshots were visually inspected.
  - **Console & page errors:** 0 console errors, 0 page errors.
  - **Network requests:** Only 4 local requests (`http://localhost:8000/`, `styles.css`, `sim.js`, `app.js` — all HTTP `200`, 0 external hosts, 0 404s after adding inline SVG favicon).
  - **Initial desktop (`1280×800`):** `scrollW: 1265` (`innerW: 1280`, no horizontal scroll), disclaimer container bottom `115px` (fully visible without scrolling), `Replay with one fix` disabled with `"Run a scenario first to unlock one-fix replay."`, `Rewatch original` hidden (`display: none`).
  - **Stacking & zero-fault baseline:** Added `Overloaded lift car` then `Mains power cut` → stack showed `["Overloaded lift car", "Mains power cut"]`; removed first → `["Mains power cut"]`; cleared & ran zero faults → `NOT TRAPPED`, `Journey succeeded`, 7 timeline events.
  - **Demo preset (`Try the demo: power cut + dead rescue battery`):** Car stopped at floor `1–2` with `Power cut` and alarm active (`alarm: true`); timeline showed all 7 steps (`1. Door safety curtain` `ACTED`, `2. Overload switch` `ACTED`, `3. Normal travel` `FAILED`, `4. ARD rescue device` `FAILED`, `5. Backup generator` `NOT NEEDED`, `6. Levelling check` `NOT NEEDED`, `7. Alarm / intercom` `ACTED`); outcome `TRAPPED`, `Journey interrupted`, explanation names dead ARD rescue battery and states power cut alone is survivable.
  - **One-fix replay (`New ARD rescue battery`):** Car descended to floor `1` with `ARD rescue`, doors `open`, alarm `false`; step `4. ARD rescue device` marked `ACTED`; side-by-side comparison showed `ORIGINAL RUN` (`TRAPPED`, `No fix`) vs `ONE-FIX REPLAY` (`NOT TRAPPED`, `Fix: New ARD rescue battery`) with banner: `Power cut + Dead ARD battery: TRAPPED → NOT TRAPPED by changing only "New ARD rescue battery".`
  - **Mobile (`360×640`):** `scrollW: 345` (`innerW: 360`, zero horizontal scroll both initially and with comparison cards rendered); disclaimer bottom `226px` (`mastheadBottom: 237px`, both disclaimer and LocalCircles 46% self-reported line fully visible above the fold).
- **Static checks:** Zero external URLs in HTML/CSS/JS (only `http://localhost:8000` in README); zero `Math.random`, `Date`, `setTimeout`, `setInterval`, `document`, or `window` in `sim.js`; zero tampering instructions found.
- **Criteria not directly verified:** Physical offline mode (OS network disconnected) was not toggled; offline readiness is inferred from 0 external network requests and static scan. Visual verification of the other 4 single-fault animations (reopening dust doors, overload buzzer pill, generator blue cabin, mis-levelling step hazard bar) was not screenshot-checked in browser (their underlying `sim.js` logic and timeline results are covered by `node sim.test.js`). Clean-checkout re-clone run was not executed separately, though exact README commands (`node sim.test.js` and `python3 -m http.server 8000`) ran cleanly from `projects/break-the-lift/`.
