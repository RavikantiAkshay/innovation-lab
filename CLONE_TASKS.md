STATUS: READY
TASK_ID: TEST-002
BRANCH: clone-loop

# Dummy change test — builder on/off control

Goal: prove Akshay can turn the builder on with .\lab.ps1 and it picks up work by itself.

1. Create `DUMMY.md` containing one line: `Dummy change by Antigravity for TEST-002.`
2. Mark this file STATUS: DONE with a one-line completion note.
3. Commit both changes and push to the `clone-loop` branch. Do not merge to main.

Acceptance: DUMMY.md exists on clone-loop; this file says DONE; Muse verifies the push.
