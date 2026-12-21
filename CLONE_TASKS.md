STATUS: READY
TASK_ID: TEST-003
BRANCH: clone-loop

# Dummy change test retry — create HELLO.md

Execute these exact steps using your shell/terminal tool. Do not just plan; run the commands.

1. Make sure you are on branch clone-loop and up to date: git checkout clone-loop && git pull
2. Create HELLO.md with exactly one line: Hello World from Antigravity TEST-003.
   PowerShell: Set-Content -Path HELLO.md -Value "Hello World from Antigravity TEST-003."
3. Edit CLONE_TASKS.md: change STATUS: READY to STATUS: DONE and add a completion note.
4. Commit and push:
   git add HELLO.md CLONE_TASKS.md
   git commit -m "TEST-003: create HELLO.md and mark DONE"
   git push origin clone-loop
5. Do not merge to main.

Acceptance: HELLO.md exists on origin/clone-loop; CLONE_TASKS.md says STATUS: DONE.
