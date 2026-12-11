# tasks.md: small steps in the exact dependency order

No app code until Tasks 0–3 are done and approved.

## Task 0 — AGENTS.md (done)
- [x] Execution protocol (extract → spec → plan → tasks → execute) written
- [x] My rules & Execution Protocol written (incl. user controls git)
- [x] Check: rules match what the user asked for

## Task 1 — spec.md (done)
- [x] Goal, Who uses it, Workflow, Product, Features F1–F6 written
- [x] R1–R7 copied with the client's exact numbers
- [x] Edge cases E1–E17 written
- [x] Client decisions D1–D5 recorded
- [x] Check: nothing in spec.md that is not in client-brief.md or a recorded decision

## Task 2 — plan.md (done)
- [x] Files, Data shape, Functions → Rules, UI behaviour, test plan written
- [x] Check: every R1–R7 maps to at least one function or UI step

## Task 3 — tasks.md (done)
- [x] Micro tasks in dependency order, each with its rules and its own checklist
- [x] Check: every R1–R7 and every E1–E17 appears in at least one task

## Task 4 (R1, R3, R7, E1–E4, E13–E17) — logic.js core
Depends on: Task 3
- [x] Create state `{ customers: [] }` inside `createKhata(savedData)`; every call gets its own separate state (E17)
- [x] Invalid or missing `savedData` → start empty, never throw (E14); `createKhata()` with no argument does not throw (E17)
- [x] `findCustomer(phone)` and `isPositiveWholeRupee(value)` helpers
- [x] `addCustomer`: refuse empty name (E1), empty phone (E2), limit not a whole number > 0 (E3), duplicate phone (E4) — each with a clear message
- [x] `addCustomer` success returns `{ ok: true }` and stores the customer
- [x] `getBalance(phone)`: udhaar − payment, returns a JavaScript number (E16), 0 with no entries (E15) and 0 for an unknown phone (E13)
- [x] `getData()` returns a JSON-safe copy (R7)
- [x] Check: `tests.html` → T3 passes (T8 needs Task 5's `addUdhaar`)
- [x] Check: `logic.js` has no `document`, no `window`, no `localStorage`, no `console.log`

## Task 5 (R2, R3, R4, R6, E5–E7, E11, E12) — addUdhaar
Depends on: Task 4
- [x] Refuse an unknown phone with the exact error `"No user found"` (E12)
- [x] Refuse amount 0, negative, decimal, non-number (R2, E5)
- [x] Refuse when `getBalance(phone) + amount > limit`; allow exactly at the limit (R4, E6, E7)
- [x] Every refusal returns `{ ok: false, error }` and changes nothing (R6, E11)
- [x] Success pushes one `{ type: "udhaar", amount, date }` entry and returns `{ ok: true }`
- [x] Check: `tests.html` → T1, T4, T5, T6, T8 pass

## Task 6 (R2, R3, R5, R6, E5, E8, E11, E12) — addPayment
Depends on: Task 5
- [x] Refuse an unknown phone with the exact error `"No user found"` (E12)
- [x] Refuse amount 0, negative, decimal, non-number (R2, E5)
- [x] Refuse `amount > getBalance(phone)` (R5, E8)
- [x] Every refusal returns `{ ok: false, error }` and changes nothing (R6, E11)
- [x] Success pushes one `{ type: "payment", amount, date }` entry and returns `{ ok: true }`
- [x] Check: `tests.html` → T1–T8 all green

## Task 7 (F1–F6, R6, R7, E12, E14, D5) — index.html + ui.js
Depends on: Task 6
- [x] `index.html`: three forms, message area, customer list, then `<script src="logic.js">` and `<script src="ui.js">`
- [x] `ui.js`: on load, read `localStorage` key `"miniKhata.v1"` and create one khata with `createKhata(savedData)`
- [x] `ui.js`: `JSON.parse` inside `try/catch`; corrupt data → empty app, no crash (E14)
- [x] `ui.js`: render every customer with phone and balance (F4)
- [x] `ui.js`: on a refused action show `result.error` in the message area (F6, R6)
- [x] `ui.js`: after an accepted action re-render and save `getData()` to `localStorage` (R7)
- [x] `ui.js`: escape name and phone before rendering
- [x] `ui.js`: on an unknown-phone refusal, show the message plus "— add the customer first" and pre-fill the add-customer phone field; create nothing (E12, D5)
- [x] Check: browser test — add → reload → data still there (R7)
- [x] Check: over-limit udhaar shows the message and the page does not change (R4, R6)
- [x] Check: unknown phone in the udhaar form shows the message and pre-fills the customer phone field (E12, D5)

## Task 8 — our own tests
Depends on: Task 7
- [x] Append `T9`–`T19` at the bottom of `tests.js` for E1, E2, E3, E5 and E12–E17
- [x] Check: T1–T8 untouched and still green
- [x] Check: every new test green in `tests.html`
- [x] Check: no `console.log`, no dead code, nothing outside `spec.md`

## Task 9 (F7, F8, R8, E18–E24, D6–D9) — documentation update
Depends on: Task 8
- [x] `spec.md`: F7, F8, R8, E18–E24, D6–D9, D4 marked as resolved, Change log Version 3
- [x] `plan.md`: new functions `getHistory` and `inBalanceRange`, filter and history UI
      behaviour, test plan `T20`–`T23`
- [x] `tasks.md`: Task 9–12 added in dependency order
- [x] Check: R1–R7 unchanged; nothing added outside the client's request

## Task 10 (F7, R8, E18, E19, E21) — logic.js history and filter
Depends on: Task 9
- [ ] `getHistory(phone)`: deep copy of that customer's entries, add order, `{ type, amount, date }` only
- [ ] `getHistory` unknown phone → `[]`, no throw (E19)
- [ ] `getHistory` customer with no entries → `[]` (E18)
- [ ] Changing the returned array or an entry does not change `getData()` or `getBalance()`
- [ ] `inBalanceRange(balance, range)`: `"all"`, `"under1000"` (< 1000), `"1000to2000"`
      (1000–2000 included), `"above2000"` (> 2000) (R8, E21)
- [ ] Unknown range key → `false`, no throw
- [ ] Append `T20`–`T23` at the bottom of `tests.js`; `T1`–`T19` untouched
- [ ] Check: `tests.html` → T1–T23 all green
- [ ] Check: `logic.js` has no `document`, no `localStorage`, no `console.log`

## Task 11 (F7, F8, R6, R7, E20, E22–E24, D8, D9) — index.html + ui.js
Depends on: Task 10
- [ ] `index.html`: balance filter `<select>` with label and four options above the customer list
- [ ] `index.html`: each customer row is a `<details>`/`<summary>` with a history list inside
- [ ] `ui.js`: rebuild the list with `inBalanceRange(khata.getBalance(phone), selectedRange)`
- [ ] `ui.js`: history lines show "Udhaar"/"Payment", "Rs X", date as stored, "No date" when empty (E23)
- [ ] `ui.js`: empty history shows "No entries yet." (E18)
- [ ] `ui.js`: keep expanded histories open across re-renders (set of phones)
- [ ] `ui.js`: empty state switches between "No customers yet." and "No customers in this range." (E20)
- [ ] `ui.js`: filter changes only re-render; the filter is never saved and resets to All on reload (E22, D9)
- [ ] Check: manual list in Task 12 passes

## Task 12 — manual browser checks for F7/F8
Depends on: Task 11
- [ ] Open a customer's history: entries appear oldest first, correct type, amount and date (D8)
- [ ] Balances 999, 1000, 2000, 2001 land in the right filter bucket (E21)
- [ ] A filter with no matches shows "No customers in this range." (E20)
- [ ] Filter active + add udhaar → data saved and the filter stays applied (E22)
- [ ] Reload → data still there (R7), filter back to All (D9), history closed
- [ ] Unknown phone in the udhaar form still shows the E12 message and pre-fills the customer phone
- [ ] Check: no `console.log`, no dead code, no rule changed silently
