# Innovation Lab — Architecture v1

Status: PREDEFINED v1.4 (2026-12-22 — lock + plain English + IDEA GUARANTEE). v1.3 quality gate superseded: it made shifts return nothing (Shifts 4-6), so Akshay had nothing to decide on. Fixed at his instruction. Every shift runs exactly this architecture. No improvising the org chart, spawn order, handoffs, or gates. Changes to this file require Akshay's approval and a version bump.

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

## 1A. Single-project lock + Akshay final acceptance (absolute)

Example: Akshay approves "SOC estimation of EV using DL" -> task pushed -> Antigravity builds -> Antigravity labels it DONE and pushes code -> Muse/QA runs and tests it locally. **None of that makes it done.**

- Only Akshay can declare a task/project DONE (or killed). Antigravity's DONE label means only `BUILDER_CLAIMED_DONE`. QA PASS/NEEDS WORK/FAIL is only a recommendation to Akshay.
- From Gate G1 approval until Akshay says done/kill, the Lab is **LOCKED** on that one project: no next shift, no new opportunity hunt, no new project task, at any cost. `Lab on` during lock is refused with a status report naming the locked project and what Akshay needs to decide.
- Reason: parallel projects would collide in Antigravity/repo and mix codebases. One active project, one active TASK_ID, ever.
- Fix rounds are **not capped** (the old max-2 rule is deleted). Loop: build -> QA recommendation -> Akshay decides fix / done / kill -> repeat until Akshay closes it. Each fix is a new TASK_ID for the SAME project; lock stays on.
- Shift stays open (not IDLE, no final report) until G5. Interim reports are allowed; closing is not.
- Lock states: `SHIFT_RUNNING -> AWAITING_G1 -> TASK_READY -> BUILDING -> BUILDER_CLAIMED_DONE -> QA_REVIEW -> AWAITING_AKSHAY_FINAL -> (FIX_REQUESTED -> BUILDING ... ) -> AKSHAY_DONE / AKSHAY_KILLED -> IDLE`.

## Presentation standard — write for Akshay, not for a database (v1.2, 2026-12-22)
Every opportunity, report, verdict and task shown to Akshay must read like a smart human explaining it in chat. Banned: ALL-CAPS field dumps (PROBLEM/EVIDENCE/EXISTING/INVENTION), compressed jargon chains, unexplained acronyms, raw URL walls, verdicts buried mid-paragraph.
Required shape for each opportunity:
1. **Title — one-line plain-English hook** (what it is, no buzzwords)
2. **The problem:** 2-3 sentences a non-specialist understands. Who hurts, when, how often.
3. **Why we believe it:** evidence in plain words with links inline; say honestly if evidence/market is weak.
4. **What exists today:** named tools + prices, and the specific gap in one sentence.
5. **What we'd build:** what Akshay will actually see/run, in concrete terms. Then non-goals in one line.
6. **How we'll know it works:** one measurable success test.
7. **Biggest risk:** one honest sentence.
8. **Challenger score + recommendation** in plain words.
Same rule for shift reports, QA verdicts and build tasks: short sentences, concrete nouns, define any technical term first use, numbers with meaning. If Akshay has to decode it, the department failed — orchestrator rewrites before presenting.

## Idea guarantee — every shift delivers ideas to Akshay (v1.4, 2026-12-22)
Akshay decides what to build. He cannot decide from an empty board. Shifts 4-6 returned "nothing build-worthy" — that is an ARCHITECTURE FAILURE, never a successful shift. No field (EE included) has run out of buildable things; v1.3 hunted only for startup-shaped gaps and killed everything else.
1. **Exactly 3 opportunities reach Gate G1 in the Space, every shift** (unless Akshay says Lab off). "Nothing found" is a banned ending.
2. **Wide lenses, always.** Scouts must cover, across the three of them: real problems; manual/expensive workflows; new capabilities/APIs/models; open datasets worth exploring; simulators / explorers / try-to-break-it tools; combinations of two existing things; local/niche workflows. A domain is never only "ML classifier product" or only "complaints" — e.g. AI-in-EE also means datasets, failure explorers, measurement tools, simulators, standards/compliance helpers, lab/education tools.
3. **Existing free tool does NOT kill.** Investigators must name the twist/integration/personal angle, or honestly say the value is learning/demo. DEAD is only for: impossible in one build, data/API actually inaccessible or licence-blocked (verified from the actual files/endpoints, not descriptions), already built by Akshay (check AKSHAY_PROJECTS.md), illegal/unsafe, or generic tracker/planner/MVP. Payer/distribution are NOT required and never kill a candidate.
4. **Mandatory re-scout rounds.** If fewer than 3 candidates survive Phase 2, orchestrator automatically runs Round 2 with different subdomains/angles, then Round 3 broadening to adjacent areas while keeping the domain core — inside the same shift, without asking. Ending empty instead of re-scouting is a violation.
5. **Honest labels, no dressing up.** Inventor always produces 3 from the best available candidates, each labelled Strong / Promising / Experimental with the weakness stated plainly. Weak labelled weak is fine; weak dressed as strong is failure; zero ideas is worse.
6. **Challenger advises, Akshay decides.** No auto-kill, no minimum score, nothing hidden. Challenger scores 1-5: Demo wow, Usefulness, Evidence/data verified, Gap/twist, Buildability in one Antigravity session, Akshay-fit/learn value (/30), gives strongest risk per idea, ranks them, recommends 1. All 3 still reach G1.
7. **Verify before G1.** Data/API access + licence + labels/split (where relevant) checked from actual files/endpoints before recommending. One-session build scope confirmed. (OPP-004 lesson.)
8. Kept bans: generic builds, already-built-by-Akshay, meta-tools about the Lab/builder unless Akshay asks, screenshot/pixel-diff-only detection as core mechanism, Instagram-fixated ideas.
Success for discovery = 3 ideas in the Space at G1 with scores + one recommendation. Akshay killing all 3 is his right and a fine outcome. Returning zero is not.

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
Phase 3  INVENT        Inventor (1 subagent) -> exactly 3 opportunities (re-scout rounds first if <3 survive)
Phase 4  CHALLENGE     Challenger (1 subagent, fresh context) -> scores + kill reasons
GATE G1  AKSHAY        Approve / kill / redirect the recommended opportunity. Shift PAUSES here.
Phase 5  SPEC          Builder Liaison (1 subagent) -> CLONE_TASKS.md task
GATE G2  PUSH          Orchestrator pushes task to clone-loop branch (GitHub approval tap)
Phase 6  BUILD         Antigravity IDE agent (Akshay types /clone-loop). Lab waits; no polling spam.
Phase 7  QA            QA Verifier (1 subagent) tests the pushed result as a human. Verdict is a RECOMMENDATION only.
GATE G5  AKSHAY FINAL  Only Akshay decides a task/project is DONE. Antigravity DONE and QA PASS never close a task.
         └─ Akshay says fix -> Builder Liaison writes fix task (same project, new TASK_ID) -> back to Phase 6. NO cap on fix rounds.
         └─ Akshay says done/kill -> task closes, lock releases.
Phase 8  LEARN+REPORT  Standards & Learning + Orchestrator report, Space update, IDLE. Only after G5.
```

A shift ends discovery at G1 with exactly 3 opportunities in the Space. Akshay may kill all 3 — fine. Challenger never kills ideas away from Akshay, and 'nothing found' is an architecture failure requiring re-scout rounds, not an ending.

Default budget split (60 min): Intake 5, Discover 15, Investigate 15, Invent 10, Challenge 10, Report 5. Build/QA time is Akshay/Antigravity-paced and does not burn the research budget. If budget runs out mid-phase, orchestrator finishes the current handoff, skips to report, and marks unfinished work as next-shift input.

## 4. Phase details

### Phase 0 — Intake (Orchestrator)
1. Read: `ARCHITECTURE.md` (this file), `STANDARDS.md`, `CLONE_TASKS.md`, latest file in `shifts/`, Innovation Lab Space state (`getstate`).
2. Confirm Lab is IDLE and no project lock exists (no approved task awaiting Akshay final acceptance). If locked, refuse the new shift, report the locked project + pending decision. Never start a next shift over an unclosed project.
3. Create shift ID `SHIFT-###` (next number), record domain + budget + start time.
4. Space: `startshift`. Repo: create `shifts/SHIFT-###.md` from `templates/shift-report.md` at report time (not before — no empty files).
5. Tell Akshay in one line: shift started, domain, budget, departments spawning.

### Phase 1 — Discover (Scouts A/B/C parallel)
Each Scout returns 5–10 raw candidates. Across Scouts, all v1.4 lenses must be covered (problems, workflows, new capabilities, open datasets, simulators/explorers, combinations, local/niche). Orchestrator deduplicates, drops STANDARDS violations, shortlists max 6 by demo value + evidence + one-build buildability.

### Phase 2 — Investigate (Investigators parallel)
One Investigator per shortlisted candidate. Verifies evidence, existing solutions + twist, and ACTUAL data/API access + licence. Verdict BUILDABLE / BUILDABLE-WITH-TWIST / DEAD (DEAD only per v1.4 rule 3; existing free tool and no payer/distribution never kill). If <3 survive, orchestrator runs mandatory re-scout Round 2/3 with new angles before Phase 3.

### Phase 3 — Invent (Inventor)
Produce EXACTLY 3 opportunities (`OPP-###`) from the best available candidates, labelled Strong/Promising/Experimental honestly: problem, evidence, existing solutions + twist, proposed invention, prototype scope (one build), non-goals, success signal. Space: `addopportunity` ×3.

### Phase 4 — Challenge (Challenger, fresh context)
Scores each 1–5 on: Demo wow, Usefulness, Evidence/data verified, Gap/twist, Buildability (one build), Akshay-fit/learn value. Total /30. Gives strongest risk per idea, ranks all 3, recommends 1. Advisory only — no auto-kill, no minimum bar, all 3 reach Akshay. Space: `addqaverdict` per opportunity.

### Gate G1 — Akshay decides
Orchestrator presents: 3 opportunities, scores, recommendation, prototype scope. Akshay: approve / kill / redirect (Space buttons or chat). Shift pauses. No spec, no push before approval.

### Phase 5 — Spec (Builder Liaison)
Writes one build task (`TASK-###`) in `CLONE_TASKS.md` format: goal, exact scope, files/areas, acceptance criteria (testable), do-not-touch, how to verify, mark-DONE + commit + push instructions. Space: `addbuildtask`, status ready.

### Gate G2 — Push
Orchestrator pushes `CLONE_TASKS.md` (STATUS: READY) to `clone-loop` branch. GitHub write approval tap from Akshay. Then tells Akshay: "Task TASK-### pushed. Open Antigravity, type /clone-loop." If PC is off, task queues in GitHub — that is normal, not an error.

### Phase 6 — Build (Antigravity)
Visible IDE agent only. No headless CLI, no watcher auto-start. Antigravity builds, runs acceptance checks, marks DONE/BLOCKED with exact error, commits, pushes to `clone-loop`. Never merges to `main`.

### Phase 7 — QA (QA Verifier)
Orchestrator checks repo when Akshay says built / task shows DONE. QA Verifier clones/pulls, builds, runs, and tests as a human product tester: does it work, is output quality meaningful, UI/UX polish, edge cases, acceptance criteria one by one. Verdict PASS / NEEDS WORK / FAIL with evidence — a recommendation to Akshay, never a closure. Space: `addqaverdict`. Then Gate G5: Akshay decides fix / done / kill. Fix rounds uncapped, same project, lock retained.

### Gate G5 — Akshay final acceptance
Orchestrator presents QA verdict + evidence + how to try it. Akshay replies done / fix: <what> / kill. Only done/kill releases the lock. Silence = still locked; never assume done.

### Phase 8 — Learn + Report (Standards + Orchestrator, only after G5)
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
| G5 | Akshay | **Final acceptance: task/project is DONE or killed. Only Akshay. Releases the single-project lock.** |

## 7. Failure handling

- Subagent returns malformed/empty: re-spawn once with schema; second failure → orchestrator does that phase itself and logs an architecture lesson.
- Fewer than 3 candidates survive: mandatory re-scout rounds with different angles/subdomains, then adjacent broadening, until 3 opportunities exist. Never end a shift with zero ideas.
- Antigravity BLOCKED: QA/Liaison reads exact error, presents to Akshay; corrected task (new TASK_ID, same project) only within the lock. Fix rounds uncapped until Akshay closes the project.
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

Akshay declared done/kill at G5 + report delivered + Space updated + shift file pushed + status IDLE + open decisions listed. Before G5 the shift is open and locked, however complete Antigravity/QA claim it is. A shift that only researched and never reported is not done.
