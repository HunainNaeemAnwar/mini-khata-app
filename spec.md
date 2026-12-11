# spec.md: WHAT we are building

## Goal
A small shopkeeper in Karachi writes udhaar (credit) in a paper khata and makes mistakes.
We are building **Mini Khata**: one simple page that shows who owes him how much.

## Who uses it
One shopkeeper, on one device in one browser. The data belongs to that device only.

## Workflow (how the shopkeeper uses it)
1. A new customer arrives → the shopkeeper adds the customer (name, phone, udhaar limit).
2. A customer takes goods on credit → the shopkeeper adds udhaar (amount and date).
3. A customer pays some money → the shopkeeper records a payment (amount and date).
4. Anytime → the page shows every customer with their balance.
5. The shopkeeper refreshes or closes the page → the data is still there.

## Product
A single page with three input areas (add customer, add udhaar, add payment) and one
customer list. When an action is refused, the page shows a clear message.

## Features
- F1: Add a customer (name, phone, udhaar limit).
- F2: Add udhaar for a customer.
- F3: Receive a payment from a customer.
- F4: Show every customer with their phone number and balance.
- F5: Keep the data after a page refresh.
- F6: Show a clear message when an action is refused.

## Rules
- R1: A customer needs a name, a phone number and an udhaar limit (whole rupees, above 0).
  Two customers cannot have the same phone number.
- R2: Udhaar and payment amounts are whole rupees, more than 0.
- R3: Balance = all udhaar minus all payments. Each customer has a separate balance.
- R4: New udhaar cannot take the balance above the limit. Exactly at the limit is allowed.
- R5: A payment cannot be more than the balance.
- R6: If something is refused, nothing changes and the page shows a clear message.
- R7: The data is still there after refreshing the page.

## Edge cases
- E1 (R1): name empty or only spaces → refused with a clear message.
- E2 (R1): phone empty or only spaces → refused with a clear message.
- E3 (R1): limit is 0, negative, a decimal (e.g. 500.5), or not a number → refused.
- E4 (R1): the phone number already belongs to another customer → refused (T3).
- E5 (R2): udhaar or payment amount is 0, negative, a decimal, or not a number → refused,
  the balance does not change (T4).
- E6 (R4): balance 4000 with limit 5000, new udhaar 1000 → accepted, balance becomes 5000 (T5).
- E7 (R4): balance 5000 with limit 5000, new udhaar 1 → refused, balance stays 5000 (T6).
- E8 (R5): balance 1000, payment 1001 → refused, balance stays 1000 (T7).
- E9 (R3): udhaar 1500 then payment 500 → balance 1000 (T1, T2).
- E10 (R3): two customers keep separate balances (T8).
- E11 (R6): after any refusal no customer, udhaar or payment is added or changed.
- E12 (R6, D5): udhaar or payment for a phone number that does not exist → refused with the
  message "No user found — add the customer first", and the add-customer form's phone field
  is pre-filled with that same number. Nothing is created automatically.
- E13 (R3): `getBalance` for a phone number that does not exist → returns 0, does not throw.
- E14 (R7): the saved data is missing, corrupt, or in an unknown shape → the app starts
  empty and does not crash.
- E15 (R3): a customer with no accepted udhaar or payment has a balance of exactly 0.
- E16 (R3): `getBalance` returns a JavaScript number, never a string, so `1500` and `"1500"`
  are not the same thing.
- E17 (R1): each `createKhata()` call keeps its own separate data — two khatas never share
  it. Calling `createKhata()` with no argument does not throw.

## Decisions we made with the client
- D1: The `date` is stored exactly as given. It is not validated. (Q3, answered)
- D2: A phone number that does not exist is refused with "No user found". (Q1, answered)
- D3: `getBalance` of an unknown phone returns 0. (Q2, assumed)
- D4: A later client change (possible `R8`) is out of scope for this version. (Q4, deferred)
- D5: When a phone number does not exist, the refusal message tells the shopkeeper to add
  the customer first, and the add-customer form's phone field is pre-filled with that
  number. No customer is created automatically — R1 still needs a name and an udhaar limit.

## Not included
- Login, online payment, SMS (as stated by the client).
- Anything not in `Features` above: no editing, no deleting, no export or reports,
  no multi-shop, no multi-device sync — the client did not ask for it.

## Change log
- Version 1: first version, written from `client-brief.md` before any client change.
- Version 2: added D5 (unknown-phone hint + pre-fill) and E15–E17 (balance is 0 with no
  entries, `getBalance` returns a number, each khata keeps its own data).
