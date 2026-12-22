# Innovation Lab — Architecture v1

Status: PREDEFINED. Every shift runs exactly this architecture. No improvising the org chart, spawn order, handoffs, or gates. Changes to this file require Akshay's approval and a version bump.

Owner/CEO: Akshay. Operations: Muse (orchestrator). Engineering: Antigravity IDE agent (visible, via `/clone-loop`). Source of truth: this repo + Innovation Lab Space. Discussion home: Innovation Lab chat.

---

## 1. How a shift starts (exact)

Akshay says one of:
- `Lab on` — open-ended, default budget 60 minutes
- `Lab on, <domain>, <budget>` — e.g. `Lab on, student tools, 1 hour`
- `Lab on, <domain>, till I say off`
- Presses **Lab on** in the Innovation Lab Space (dispatches Muse with the same protocol)

`Lab off` / `pause` at any time: orchestrator stops spawning, closes running subagents, saves state to Space + shift file, reports where things stand, sets status IDLE. Nothing pushes after Lab off.

Steering mid-shift (`drop that`, `dig deeper here`, `only free tools`) is applied at the next phase boundary and logged in the shift file.

No shift ever starts without Akshay saying so. No schedule exists unless Akshay creates one.

## 2. The org chart (predefined agents)

| # | Agent | Type | One job |
|---|-------|------|---------|
| 0 | Orchestrator | Muse main agent | Runs the shift, spawns departments in order, owns gates, state, report. Never does department work itself when a department exists for it. |
| 1 | Scout A — Complaints | Subagent | Finds real problems people complain about (forums, reviews, social, GitHub issues). |
| 2 | Scout B — Manual/Expensive Workflows | Subagent | Finds manual, slow, or overpriced workflows people pay/work around. |
| 3 | Scout C — Change Radar | Subagent | Finds what changed recently (new APIs, models, platforms, rules) that makes a previously impossible thing possible. |
| 4 | Investigator | Subagent (one per candidate, parallel) | Verifies evidence, maps existing solutions, prices, gaps, why incumbents fail. |
| 5 | Inventor / Product | Subagent | Turns verified problems into 3 concrete product concepts with scope for a 1-build prototype. |
| 6 | Challenger | Subagent (independent) | Attacks the 3 concepts: fake problem? already solved? unbuildable? no distribution? Scores with the rubric. |
| 7 | Builder Liaison (Clone) | Subagent | Writes the exact Antigravity build task: spec, files, acceptance criteria, do-not-touch list. Muse never fixes code. |
| 8 | QA Verifier | Subagent (independent of Builder/Challenger) | After Antigravity pushes: runs/tests as a human product tester, verdict PASS / NEEDS WORK / FAIL with evidence. |
| 9 | Standards & Learning | Subagent | Extracts lessons, updates STANDARDS.md proposals, checks the shift obeyed this architecture. |

Department definitions (mission, inputs, process, output schema, forbidden actions) live in `departments/`. The orchestrator pastes the relevant definition into every spawn brief — subagents never guess their job.

Rules for all departments:
- Evidence or it didn't happen. Every claim carries a source link or a reproduced observation.
- No external actions: no posting, emailing, signing up, spending, merging to `main`. Ever. Those need Akshay.
- No secrets in any file, task, or report.
- Stay in your lane: a Scout does not design products; the Inventor does not grade its own work; QA does not fix code.
- Return only your defined output schema. The orchestrator rejects malformed handoffs and re-spawns once with the schema attached.

## 3. Shift pipeline (spawn sequence)

```
Phase 0  INTAKE        Orchestrator only. No subagents.
Phase 1  DISCOVER      Scout A + B + C in PARALLEL (3 subagents, one message)
Phase 2  INVESTIGATE   1 Investigator per shortlisted candidate, PARALLEL (max 6)
Phase 3  INVENT        Inventor (1 subagent) -> exactly 3 opportunities
Phase 4  CHALLENGE     Challenger (1 subagent, fresh context) -> scores + kill reasons
GATE G1  AKSHAY        Approve / kill / redirect the recommended opportunity. Shift PAUSES here.
Phase 5  SPEC          Builder Liaison (1 subagent) -> CLONE_TASKS.md task
GATE G2  PUSH          Orchestrator pushes task to clone-loop branch (GitHub approval tap)
Phase 6  BUILD         Antigravity IDE agent (Akshay types /clone-loop). Lab waits; no polling spam.
Phase 7  QA            QA Verifier (1 subagent) tests the pushed result as a human.
         └─ NEEDS WORK/FAIL -> Builder Liaison writes fix task -> back to Phase 6. Max 2 fix rounds, then escalate to Akshay.
Phase 8  LEARN+REPORT  Standards & Learning (1 subagent) + Orchestrator writes shift report, updates Space, status IDLE.
```

A shift may legitimately end at G1 (Akshay kills all 3) or Phase 4 (Challenger kills all 3 with evidence). That is a successful shift: report says why, lessons recorded, no build forced.

Default budget split (60 min): Intake 5, Discover 15, Investigate 15, Invent 10, Challenge 10, Report 5. Build/QA time is Akshay/Antigravity-paced and does not burn the research budget. If budget runs out mid-phase, orchestrator finishes the current handoff, skips to report, and marks unfinished work as next-shift input.

## 4. Phase details

### Phase 0 — Intake (Orchestrator)
1. Read: `ARCHITECTURE.md` (this file), `STANDARDS.md`, `CLONE_TASKS.md`, latest file in `shifts/`, Innovation Lab Space state (`getstate`).
2. Confirm no other shift is ON SHIFT and no build task is READY/building. If one is, report that instead of starting.
3. Create shift ID `SHIFT-###` (next number), record domain + budget + start time.
4. Space: `startshift`. Repo: create `shifts/SHIFT-###.md` from `templates/shift-report.md` at report time (not before — no empty files).
5. Tell Akshay in one line: shift started, domain, budget, departments spawning.

### Phase 1 — Discover (Scouts A/B/C parallel)
Each Scout returns 5–10 raw candidates in the candidate schema (`templates/opportunity.md`, candidate section). Orchestrator deduplicates, drops anything violating STANDARDS (generic tracker/planner/MVP, Instagram-fixated, needs paid APIs without approval), shortlists max 6 by evidence strength + buildability in one Antigravity build.

### Phase 2 — Investigate (Investigators parallel)
One Investigator per shortlisted candidate. Verifies: problem is real (≥3 independent evidence sources), existing solutions + prices + specific gap, who pays/suffers, smallest wedge. Kills candidates whose evidence collapses. Output: investigation schema per candidate.

### Phase 3 — Invent (Inventor)
From surviving candidates, produce exactly 3 opportunities (`OPP-###`): problem, evidence, existing solutions, proposed invention, prototype scope (one build), what it deliberately does NOT do, success signal. Space: `addopportunity` ×3.

### Phase 4 — Challenge (Challenger, fresh context)
Attacks each opportunity and scores 1–5 on: Problem pain, Evidence strength, Gap vs incumbents, Buildability (one build), Distribution path, Akshay-fit (crazy/useful, not generic). Total /30. Must give a kill reason attempt for each. Recommends 1, or kills all with reasons. Space: `addqaverdict` (challenge verdict) per opportunity.

### Gate G1 — Akshay decides
Orchestrator presents: 3 opportunities, scores, recommendation, prototype scope. Akshay: approve / kill / redirect (Space buttons or chat). Shift pauses. No spec, no push before approval.

### Phase 5 — Spec (Builder Liaison)
Writes one build task (`TASK-###`) in `CLONE_TASKS.md` format: goal, exact scope, files/areas, acceptance criteria (testable), do-not-touch, how to verify, mark-DONE + commit + push instructions. Space: `addbuildtask`, status ready.

### Gate G2 — Push
Orchestrator pushes `CLONE_TASKS.md` (STATUS: READY) to `clone-loop` branch. GitHub write approval tap from Akshay. Then tells Akshay: "Task TASK-### pushed. Open Antigravity, type /clone-loop." If PC is off, task queues in GitHub — that is normal, not an error.

### Phase 6 — Build (Antigravity)
Visible IDE agent only. No headless CLI, no watcher auto-start. Antigravity builds, runs acceptance checks, marks DONE/BLOCKED with exact error, commits, pushes to `clone-loop`. Never merges to `main`.

### Phase 7 — QA (QA Verifier)
Orchestrator checks repo when Akshay says built / task shows DONE. QA Verifier clones/pulls, builds, runs, and tests as a human product tester: does it work, is output quality meaningful, UI/UX polish, edge cases, acceptance criteria one by one. Verdict PASS / NEEDS WORK / FAIL with evidence. Space: `addqaverdict`. NEEDS WORK/FAIL → fix task via Builder Liaison, max 2 rounds, then escalate.

### Phase 8 — Learn + Report (Standards + Orchestrator)
Standards agent: lessons, proposed STANDARDS.md additions, architecture violations if any. Orchestrator: writes `shifts/SHIFT-###.md`, updates Space (`updateshiftreport`, `addstandard`, `logactivity`, `stopshift`), pushes shift file to `clone-loop`, reports to Akshay: 3 opportunities, scores, decision, build/QA status, lessons, open decisions. Status back to IDLE.

## 5. IDs and state

- Shift: `SHIFT-001`, `SHIFT-002`, … Opportunity: `OPP-001`… Build task: `TASK-001`… (also the `TASK_ID` in CLONE_TASKS.md). QA verdicts reference TASK/OPP IDs.
- Space is the live state (status, opportunities, tasks, verdicts, standards, decisions). Repo is the permanent record (architecture, standards, tasks, shift reports, project code). Chat is discussion. If they disagree, repo wins for history, Space wins for live status, and the orchestrator reconciles at intake.
- `CLONE_TASKS.md` states: IDLE (no task), READY (Antigravity may build), DONE, BLOCKED (exact error recorded). One attempt per TASK_ID; a fix is a new TASK_ID.

## 6. Approval gates (never skip)

| Gate | Who | For what |
|------|-----|----------|
| G0 | Akshay | Starting a shift (`Lab on`) |
| G1 | Akshay | Approving the opportunity to build |
| G2 | Akshay | GitHub push approval tap |
| G3 | Akshay | Starting Antigravity (`/clone-loop`) |
| G4 | Akshay | Merge to `main`, anything external (post/email/spend/signup) |

## 7. Failure handling

- Subagent returns malformed/empty: re-spawn once with schema; second failure → orchestrator does that phase itself and logs an architecture lesson.
- Evidence collapses for all candidates: end shift at Phase 4 with kill report. Do not invent opportunities.
- Antigravity BLOCKED: QA/Liaison reads exact error, writes corrected task (new TASK_ID), max 2 rounds, then Akshay decides.
- Repo/Space disagreement or dirty state: stop, reconcile, report. Never force-push, never merge to main to "fix" state.
- Budget exhausted: finish current handoff, report, IDLE. Unfinished candidates carry to next shift intake.

## 8. Repo layout (only instructions / clone / project files — no test artifacts)

```
ARCHITECTURE.md          this file
AGENTS.md                agent rules summary
STANDARDS.md             quality standards + lessons (grows every shift)
CLONE_TASKS.md           current build task (IDLE/READY/DONE/BLOCKED)
README.md
departments/             one definition file per department
templates/               opportunity, build-task, qa-verdict, shift-report schemas
shifts/                  SHIFT-###.md reports
projects/                built prototypes (created by Antigravity tasks)
.agents/skills/clone-loop/SKILL.md   Antigravity builder skill
```

## 9. What "done" means for a shift

Report delivered + Space updated + shift file pushed + status IDLE + open decisions listed for Akshay. A shift that only researched and never reported is not done.
