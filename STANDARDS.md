# Lab Standards (living — updated every shift)

- Every project has a README with how to run it and `.env.example` if it needs keys. No real secrets in git.
- Every build must pass its build/typecheck before DONE is marked.
- Every feature needs acceptance criteria in CLONE_TASKS.md before building.
- Every dependency must have a reason recorded in the shift report.
- UI is judged like a human user: polish, empty/error states, mobile — not just "it compiles".
- Generated content is judged on quality: meaningful, reasonable, answerable — not just present.
- Repeated mistakes become a new standard here + a check that catches them.

## Lessons log
- 2026-12-21 (FocusGuard round 1): fake regeneration and a fake fallback quiz destroyed trust faster than any bug. Lesson: never ship a control that pretends to work.
