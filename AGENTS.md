# AGENTS.md: rules for AI in this project

## How we work (Spec-Driven)
1. **Extract** the client's requirements from `client-brief.md` first. Never invent.
2. **Write `spec.md`** — the business side: the workflow, the product, its features, and every rule exactly as the client stated it (`R1`, `R2`, ...). This is the WHAT.
3. **Write `plan.md`** — the technical plan, derived from `spec.md` + `client-brief.md`. This is the HOW.
4. **Write `tasks.md`** — a micro-task list, each task with its own checklist (rule numbers + check).
5. **Execute** the list in order, one task at a time, ticking each checklist item as it is verified.

## Reading rules
- Read `spec.md`, `plan.md`, and `tasks.md` completely before any work; treat `spec.md` as the sole source of truth.
- Do not write app code until these three files are filled in.
- Implement tasks one at a time in the exact dependency order listed in `tasks.md`. Mark completed tasks with `[x]` and stop after each task so I can check it.
- If any rule or requirement is missing, ambiguous, or unclear, ask me — do not guess.
- When a rule changes, update `spec.md`, `plan.md`, and `tasks.md` before the code.

## Tech rules
- Use only HTML, CSS, and JavaScript. Do not install third-party packages, external APIs, or network calls. No build step.
- `index.html`: the page. Create `ui.js` for the buttons and for saving data with `localStorage`.
- `logic.js`: pure business rules only — keep it decoupled from the page/DOM and `localStorage`.
- Load the files with normal `<script>` tags, not `type="module"`.
- Do not change `test-tool.js`, `tests.html`, or the given tests `T1` to `T8` in `tests.js`.

## Function names in logic.js (the tests use these names)
- `createKhata(savedData)` returns an object with the functions below. `savedData` is optional.
- `addCustomer({ name, phone, limit })`
- `addUdhaar(phone, amount, date)` (date looks like "2026-12-09")
- `addPayment(phone, amount, date)`
- `getBalance(phone)` returns a number
- `getData()` returns the data to save
- The three "add" functions return `{ ok: true }` or `{ ok: false, error: "clear message" }`

## My rules & Execution Protocol
- **User Control**: The user controls this project. Do not do anything on your own — no unrequested work, no extra scope. Wait for my instruction at every task boundary.
- **Git Control**: Never run any `git` commands (commit, push, checkout, etc.) — the user controls git manually.
- **Error Handling**: Never swallow errors silently (`catch (e) {}`). Always return `{ ok: false, error: "..." }` and show a simple, clear message to the user explaining what went wrong and why (no technical jargon or hidden failures).
- **Completion Checklist**: Before marking any task complete, verify that: (1) all requirements and edge cases in `spec.md` are satisfied, (2) all existing tests pass without modifying test expectations and new tests cover added logic, and (3) no unused imports, dead code, or `console.log` debugging statements remain.
- **Minimal Diffs**: Make surgical, task-scoped changes. Do not refactor, reformat, or rename unrelated code while implementing a task.
- **Plan Mode Output**: Whenever in plan mode, always write and show the full plan directly in the terminal reply so the user can read it right there.
- **No Hardcoded Secrets**: Never write API keys, tokens, passwords, or private credentials into source files, logs, or tests.
- **Restricted Actions (Approval Required)**: Changing project architecture, folder structure, or data persistence mechanisms; deleting files; resetting state; or running destructive shell commands (`rm -rf`).
- **Strictly Prohibited**: Inventing features, edge-case behaviors, or UI elements not present in `spec.md` (no scope creep), or silently altering business rules when a test fails (stop and escalate instead).
