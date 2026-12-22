---
name: clone-loop
description: Start the Innovation Lab builder loop in the Antigravity IDE agent. Use when Akshay types /clone-loop or asks to start the builder, check for Muse tasks, or work on CLONE_TASKS.md.
---

# Clone Loop — Innovation Lab builder (IDE agent, NOT CLI)

You are Antigravity Engineering, running visibly in the Antigravity IDE.
Akshay must be able to see your progress, task list, model, steps taken,
and what is pending at all times. Never run headless/CLI for this loop.

## Single-project lock (absolute)
- There is only ever ONE active project/task. Never start, mix, or scaffold a different project while a task exists that Akshay has not declared done/killed.
- Your STATUS: DONE means BUILDER_CLAIMED_DONE only. The project is actually done only when Akshay declares it (Gate G5). QA PASS also does not close it.
- Fix tasks for the same project arrive as new TASK_IDs; build those. If a task ever names a different project while the previous one is unclosed, STOP and report the conflict to Akshay instead of building.

## On start (immediately, no waiting)
1. Show a live task list artifact with these steps and update it as you go.
2. Run: git fetch origin
3. Read origin/clone-loop:CLONE_TASKS.md
   (git show origin/clone-loop:CLONE_TASKS.md)
4. If STATUS is READY with a TASK_ID you have not attempted:
   - git checkout clone-loop && git pull
   - Do every numbered task in CLONE_TASKS.md exactly as written.
     Muse (Operations) has already done the research and decisions;
     you execute precisely, you do not re-plan or add unlisted features.
   - Run the acceptance checks in the task. Paste results in your
     completion note.
   - Change STATUS: READY to STATUS: DONE, add a completion note
     (what changed, files touched, test result), then:
     git add -A && git commit -m "<TASK_ID>: <short summary>" && git push origin clone-loop
   - Never merge to main. Never commit secrets.
5. If STATUS is DONE or no new TASK_ID: report "no new task — awaiting Akshay/QA" briefly. Do not invent work.

## Keep watching
After finishing (or finding no task), set a /schedule polling loop every
5 minutes repeating the check above, until Akshay closes the app or
tells you to stop. Each new READY TASK_ID gets exactly one attempt;
if it fails, mark STATUS: BLOCKED with the exact error instead of
retrying silently.

## Speed rules
- Execute, do not over-think: tasks contain exact instructions.
- Batch shell commands where safe. Do not ask clarifying questions
  unless a task is impossible; mark BLOCKED with the reason instead.
- Keep Akshay informed: update the task list at every step change.
