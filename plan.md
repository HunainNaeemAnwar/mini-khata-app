# plan.md: HOW we will build it

This plan follows `spec.md` only (AGENTS.md rule).

## Files
- `index.html` — the page: heading, three forms (add customer, add udhaar, add payment),
  a message area for refusals, a balance filter, and the customer list where each customer
  can be opened to show that customer's history. Loads `logic.js` then `ui.js` with normal
  `<script>` tags at the end of `<body>`.
- `logic.js` — the business rules only. No DOM, no `localStorage`, no page globals.
  Exposes one global function `createKhata(savedData)`; its returned object also has
  `getHistory` and `inBalanceRange` (see Functions).
- `ui.js` — reads the DOM, calls `logic.js`, saves with `localStorage`, renders the
  filtered customer list, each customer's history and the refusal message. On an
  unknown-phone refusal it also pre-fills the add-customer phone field (E12, D5).
  All user text goes in with `textContent`/`createElement`, so nothing is injected as HTML.
- `tests.html`, `tests.js`, `test-tool.js` — given. Do not change. Our own tests are
  appended at the bottom of `tests.js` (`T9`–`T19` already there, `T20`–`T23` new);
  `T1`–`T8` stay untouched.
- `spec.md`, `plan.md`, `tasks.md`, `AGENTS.md` — documentation.

## Data
`createKhata` keeps one in-memory state in this shape:

```js
{
  customers: [
    {
      name: "Ahmed",
      phone: "0300-1",
      limit: 5000,
      entries: [
        { type: "udhaar", amount: 1500, date: "2026-12-01" },
        { type: "payment", amount: 500, date: "2026-12-02" }
      ]
    }
  ]
}
```

- `type` is either `"udhaar"` or `"payment"`. `amount` is a positive whole number.
- `date` is stored exactly as given (D1). No validation.
- The balance is **never stored**; it is always computed: sum(udhaar) − sum(payment).
  Because of this, R3 and R6 hold by construction — a refused action simply adds no entry.
- `getData()` returns a JSON-safe deep copy of this state (what `ui.js` saves).
- `createKhata(savedData)` accepts the same shape. If `savedData` is missing, not an object,
  or has no `customers` array → start with `{ customers: [] }` and never throw (E14, E17).
- Every call to `createKhata()` builds its own independent state — two khatas never share
  data, and calling it with no argument does not throw (E17).
- `localStorage` key: `"miniKhata.v1"`. Only `ui.js` touches `localStorage` (R7).
- Every entry already stores `type`, `amount` and `date`, so the history needs **no new
  stored data**. `getHistory(phone)` returns a copy of that customer's `entries`, oldest
  first (add order), and the UI displays it (F7, D8).

## Functions (rule → function)
- `createKhata(savedData)` — R3, R7 (restore), E14, E17
- `addCustomer({ name, phone, limit })` — R1, R6, E1–E4
- `addUdhaar(phone, amount, date)` — R2, R3, R4, R6, E5–E7, E11, E12 (error text exactly `"No user found"`)
- `addPayment(phone, amount, date)` — R2, R3, R5, R6, E5, E8, E11, E12 (error text exactly `"No user found"`)
- `getBalance(phone)` — R3, always returns a JavaScript number (E13: 0 for an unknown phone,
  E15: 0 for a customer with no entries, E16: a number, never a string)
- `getData()` — R7
- `getHistory(phone)` — F7, E18, E19. Returns a **deep copy** of that customer's entries as
  `[{ type, amount, date }]` in add order. A phone number that does not exist → `[]`.
  Never returns the internal array, so the UI cannot change the khata through it.
- `inBalanceRange(balance, range)` — F8, R8, E21. `range` is one of `"all"`,
  `"under1000"`, `"1000to2000"`, `"above2000"`. Boundaries: `< 1000`, `1000–2000`
  (both included), `> 2000`. An unknown range key → `false`, never throws.

Filtering is a pure rule, so `inBalanceRange` lives in `logic.js`; `ui.js` only passes the
selected range key and the computed balance. History is shown oldest first and is never
re-sorted by date (D8).

Order inside every `add` function: **validate everything first → then change state → then
return `{ ok: true }` or `{ ok: false, error: "clear message" }`.**

- `addCustomer`: name not empty, phone not empty, duplicate phone refused, limit is a whole
  number greater than 0.
- `addUdhaar`: customer must exist (else "No user found"), amount is a whole number greater
  than 0, and `getBalance(phone) + amount <= limit` (R4).
- `addPayment`: customer must exist (else "No user found"), amount is a whole number greater
  than 0, and `amount <= getBalance(phone)` (R5).

Internal helpers (not exported): `findCustomer(phone)`, `isPositiveWholeRupee(value)`.

## UI behaviour (F1–F8, R6–R8)
- After every accepted action: re-render the customer list (with the filter still applied)
  and save `getData()` to `localStorage` (R7, E22).
- After every refused action: show `result.error` in the message area and do not re-render
  with new data (nothing changed anyway) (R6, F6).
- On page load: read `localStorage`, `JSON.parse` inside `try/catch`, pass the result to
  `createKhata(savedData)`, then render. On a parse error, start empty (E14).
- Insert every user-supplied string (name, phone, date) with `textContent`/`createElement`,
  never as HTML, so nothing can be injected into the page.
- On a refusal caused by an unknown phone (E12, D5): show the `logic.js` error, add the hint
  "— add the customer first", and copy that phone into the add-customer form's phone field.
  Nothing is created automatically; the shopkeeper still enters a name and a limit (R1).
- Balance filter: one `<select>` with a visible label and exactly four options — All,
  Under Rs 1,000, Rs 1,000–2,000, Above Rs 2,000. On change and after an accepted action the
  list is rebuilt using `inBalanceRange(khata.getBalance(phone), selectedRange)`. The filter
  only changes the display: it is never saved and it resets to All on reload (F8, R8, E22, D9).
- History: each customer is a native `<details>`/`<summary>` row; the panel lists that
  customer's entries from `getHistory(phone)`, oldest first. Each line shows "Udhaar" or
  "Payment", the amount as "Rs X", and the date exactly as stored; an empty date shows
  "No date" (F7, E23). There are no edit or delete controls (E24).
- Empty history: the panel shows "No entries yet." (E18).
- Open histories are remembered by phone in a small in-memory set, so a re-render after an
  accepted action does not close a panel the shopkeeper opened.
- Empty list: no customers at all → "No customers yet."; customers exist but the filter
  matches none → "No customers in this range." (E20).

## How we will test
1. Open `tests.html` in a browser: `T1`–`T8` must all be green.
2. Append our own tests at the bottom of `tests.js` (`T9`–`T19` are already there) for
   E1–E5 and E11–E17.
3. Add `T20`–`T23` at the bottom for the new rules:
   - `T20 (F7, E18)`: `getHistory` shows entries in add order with type, amount and date;
     a customer with no entries gives `[]`.
   - `T21 (E19)`: `getHistory` for an unknown phone gives `[]` and does not throw.
   - `T22 (F7)`: `getHistory` returns a copy — changing the returned array or an entry does
     not change `getData()` or `getBalance()`.
   - `T23 (R8, E21)`: `inBalanceRange` boundaries — 999 under, 1000 and 2000 in the middle
     bucket, 2001 above; an unknown range key gives `false`.
4. Manual browser check in `index.html`: add customer → add udhaar → payment → refresh and
   confirm the data is still there (R7); try an over-limit udhaar and confirm the refusal
   message with nothing changed (R4, R6); type an unknown phone and confirm the message
   appears and the add-customer phone field is pre-filled (E12, D5).
5. Manual check for F7/F8: open a customer's history and confirm the entries are oldest
   first; add customers whose balances are 999, 1000, 2000 and 2001 and confirm each one
   lands in the right filter bucket (E21); choose a filter with no matches and confirm
   "No customers in this range." (E20); keep a filter active while adding an udhaar and
   confirm it saves and the filter stays (E22); after a reload the filter is back to All
   (D9) and the data is intact (R7).
6. Each task is checked against its own checklist in `tasks.md` before it is marked `[x]`.
