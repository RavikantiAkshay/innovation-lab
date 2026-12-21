STATUS: DONE
TASK_ID: TEST-004
BRANCH: clone-loop

# Hello world test — IDE agent via /clone-loop skill

Execute visibly in the Antigravity IDE agent (not CLI), updating your task list at each step.

1. git checkout clone-loop && git pull
2. Create HELLO2.md with exactly one line: Hello World from the IDE agent TEST-004.
3. Edit CLONE_TASKS.md: STATUS: READY -> STATUS: DONE, add completion note.
4. git add HELLO2.md CLONE_TASKS.md && git commit -m "TEST-004: create HELLO2.md and mark DONE" && git push origin clone-loop
5. Do not merge to main.

Acceptance: HELLO2.md exists on origin/clone-loop; CLONE_TASKS.md says STATUS: DONE.

## Completion note (TEST-004)
- **What changed:** Created `HELLO2.md` containing the exact single line `Hello World from the IDE agent TEST-004.` and updated `CLONE_TASKS.md` from `STATUS: READY` to `STATUS: DONE`.
- **Files touched:** `HELLO2.md`, `CLONE_TASKS.md`
- **Build/tests:** No project test suite or build exists in this repository.
- **Acceptance checks (pre-push):** `HELLO2.md` has 1 line matching `Hello World from the IDE agent TEST-004.`; `CLONE_TASKS.md` header says `STATUS: DONE`. Pushing to `origin/clone-loop` next (not merging to `main`).
