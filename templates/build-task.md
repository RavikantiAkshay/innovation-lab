# Build task schema (CLONE_TASKS.md)
STATUS: READY
TASK_ID: TASK-###
SHIFT: SHIFT-###
OPPORTUNITY: OPP-###

## Goal
One paragraph: what to build and why.

## Exact scope
- Build: ...
- Do NOT build: ...

## Files / areas
- Create/modify: projects/<name>/...
- Do not touch: ARCHITECTURE.md, departments/, templates/, STANDARDS.md, shifts/ (unless task says so)

## Steps
1. ...
2. ...

## Acceptance criteria (each must be testable)
- [ ] ...
- [ ] Builds/runs with: <command>
- [ ] No secrets, no external signup/payment, no merge to main

## When done
Mark STATUS: DONE in CLONE_TASKS.md with a completion note (what was built, how verified), commit, push to branch clone-loop.
If blocked: STATUS: BLOCKED + exact error. One attempt per TASK_ID.
NOTE: Marking DONE means BUILDER_CLAIMED_DONE only. The project is done only when Akshay declares it at Gate G5. Until then the Lab is locked on this project — no other project tasks.
