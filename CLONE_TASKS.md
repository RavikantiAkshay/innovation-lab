STATUS: READY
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
