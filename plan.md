# plan.md: HOW we will build it

This plan follows `spec.md` only (AGENTS.md rule).

## Files
- `index.html` — the page: heading, three forms (add customer, add udhaar, add payment),
  a message area for refusals, and the customer list. Loads `logic.js` then `ui.js` with
  normal `<script>` tags at the end of `<body>`.
- `logic.js` — the business rules only. No DOM, no `localStorage`, no page globals.
  Exposes one global function `createKhata(savedData)`.
- `ui.js` — reads the DOM, calls `logic.js`, saves with `localStorage`, renders the customer
  list and the refusal message. On an unknown-phone refusal it also pre-fills the
  add-customer phone field (E12, D5). Escapes all text before putting it into the page.
- `tests.html`, `tests.js`, `test-tool.js` — given. Do not change. Our own tests are
  appended at the bottom of `tests.js`; `T1`–`T8` stay untouched.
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

## Functions (rule → function)
- `createKhata(savedData)` — R3, R7 (restore), E14, E17
- `addCustomer({ name, phone, limit })` — R1, R6, E1–E4
- `addUdhaar(phone, amount, date)` — R2, R3, R4, R6, E5–E7, E11, E12 (error text exactly `"No user found"`)
- `addPayment(phone, amount, date)` — R2, R3, R5, R6, E5, E8, E11, E12 (error text exactly `"No user found"`)
- `getBalance(phone)` — R3, always returns a JavaScript number (E13: 0 for an unknown phone,
  E15: 0 for a customer with no entries, E16: a number, never a string)
- `getData()` — R7

Order inside every `add` function: **validate everything first → then change state → then
return `{ ok: true }` or `{ ok: false, error: "clear message" }`.**

- `addCustomer`: name not empty, phone not empty, duplicate phone refused, limit is a whole
  number greater than 0.
- `addUdhaar`: customer must exist (else "No user found"), amount is a whole number greater
  than 0, and `getBalance(phone) + amount <= limit` (R4).
- `addPayment`: customer must exist (else "No user found"), amount is a whole number greater
  than 0, and `amount <= getBalance(phone)` (R5).

Internal helpers (not exported): `findCustomer(phone)`, `isPositiveWholeRupee(value)`.

## UI behaviour (F1–F6, R6, R7)
- After every accepted action: re-render the customer list and save `getData()` to
  `localStorage` (R7).
- After every refused action: show `result.error` in the message area and do not re-render
  with new data (nothing changed anyway) (R6, F6).
- On page load: read `localStorage`, `JSON.parse` inside `try/catch`, pass the result to
  `createKhata(savedData)`, then render. On a parse error, start empty (E14).
- Escape every user-supplied string (name, phone) before inserting it into the page.
- On a refusal caused by an unknown phone (E12, D5): show the `logic.js` error, add the hint
  "— add the customer first", and copy that phone into the add-customer form's phone field.
  Nothing is created automatically; the shopkeeper still enters a name and a limit (R1).

## How we will test
1. Open `tests.html` in a browser: `T1`–`T8` must all be green.
2. Append our own tests at the bottom of `tests.js` (`T9` onwards) for E1–E5 and E11–E17.
3. Manual browser check in `index.html`: add customer → add udhaar → payment → refresh and
   confirm the data is still there (R7); try an over-limit udhaar and confirm the refusal
   message with nothing changed (R4, R6); type an unknown phone and confirm the message
   appears and the add-customer phone field is pre-filled (E12, D5).
4. Each task is checked against its own checklist in `tasks.md` before it is marked `[x]`.
