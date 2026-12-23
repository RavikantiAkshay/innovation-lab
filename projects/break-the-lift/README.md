# Break the Lift

An animated, offline educational web app set in an Indian residential apartment building. Stack lift faults one by one, watch each safeguard act or fail in order along an animated vertical shaft, see whether passengers get trapped, and then replay the exact same scenario with only one fix changed to observe the turning point in plain English.

> **Disclaimer:** Educational simulation only. Not safety certification or professional advice. Never tamper with real lift safeguards — call your lift maintenance provider.
>
> **Context:** In a LocalCircles survey (July 2026), 46% of respondents said they or a family member had been trapped in a lift in the previous 12 months (self-reported).

## Run locally

No `npm install`, no build step, and no external network requests or API keys are required.

```bash
cd projects/break-the-lift && python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Run tests

Uses Node's built-in `node:assert` module only:

```bash
cd projects/break-the-lift && node sim.test.js
```

## How the simulation model works

All logic lives in `sim.js` as a pure, deterministic state machine with no DOM access, no `Math.random()`, no dates, and no timers. Running `runScenario(faults, fix)` twice with the same inputs always produces the identical outcome, timeline, and explanation text. The UI in `app.js` only plays back the timeline returned by `sim.js`.

### Five stackable faults

1. **`power-cut`** — Mains power fails while the lift is between floors.
2. **`dusty-door-curtain`** — Dust blocks the door safety curtain sensor, so the doors keep reopening and the lift cannot start.
3. **`dead-rescue-battery`** — The automatic rescue device (ARD) battery is dead, so on power failure the lift cannot move itself to the nearest floor.
4. **`overload`** — Too many people or load above rated capacity; the overload switch prevents starting.
5. **`mis-levelling`** — The lift stops noticeably above or below floor level, creating a step at the doorway.

### Five matching fixes (one fix per replay)

Each fix neutralises strictly its matching fault and nothing else:

1. **`generator-backup`** → fixes `power-cut` (restores backup supply after a short delay).
2. **`clean-curtain`** → fixes `dusty-door-curtain` (curtain sensor cleared; doors close normally).
3. **`new-ard-battery`** → fixes `dead-rescue-battery` (ARD moves the lift to the nearest floor and opens the doors on power failure).
4. **`offload-passengers`** → fixes `overload` (excess passengers step out; load within capacity).
5. **`relevel-drive`** → fixes `mis-levelling` (drive recalibrated; lift stops level with the floor).

### Seven-step safeguard chain

Every scenario emits all seven safeguard events in fixed order with fixed simulated timestamps (`T+Xs`), marking each event as `acted`, `failed`, or `not-needed`:

1. Door safety curtain check before starting
2. Overload switch check before starting
3. Normal travel between floors
4. ARD rescue attempt on power failure
5. Backup generator supply attempt on power failure
6. Levelling check on arrival
7. Alarm / intercom call for help (always available, always last resort)

### Outcome logic summary

- **Dusty door curtain (unfixed):** doors keep reopening at Ground floor; lift never starts. **Not trapped**, journey failed.
- **Overload (unfixed):** overload buzzer sounds and lift refuses to start at Ground floor. **Not trapped**, journey failed.
- **Power cut (no generator backup) + dead ARD battery (unfixed):** lift stops between Floor 1 and Floor 2 and ARD cannot rescue. **Trapped** until external rescue responds to alarm/intercom. Turning point: the dead ARD rescue battery (a power cut alone would not trap anyone).
- **Power cut (no generator backup) + working ARD battery (absent or fixed):** ARD moves the lift to Floor 1 and opens the doors. **Not trapped**, journey interrupted.
- **Power cut + backup generator fix:** power returns after a short pause and normal travel resumes to Floor 3 regardless of ARD battery state. **Not trapped**, journey succeeded.
- **Mis-levelling (unfixed) upon arrival:** doors open with a visible step at the doorway. **Not trapped**, flagged as a **trip hazard**.
- **Zero unfixed blocking faults:** normal arrival level with Floor 3. **Not trapped**, journey succeeded.

## Named demo scenario

Click **Try the demo: power cut + dead rescue battery** to run `['power-cut', 'dead-rescue-battery']` with no fix (`trapped`), then press **Replay with one fix** with **New ARD rescue battery** selected (`not-trapped`, ARD marked `acted`) to view the side-by-side comparison showing only that single change.

## Files

- `index.html` — static single-page UI layout
- `styles.css` — responsive architectural styling (usable down to 360px width)
- `app.js` — interactive fault stack, shaft animation playback, and one-fix replay UI
- `sim.js` — pure deterministic simulation engine (browser + Node)
- `sim.test.js` — Node unit tests using built-in `node:assert`
- `README.md` — this guide
