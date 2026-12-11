// The 8 given tests. Do not change them. Add your own at the bottom.
function shop() { const k = createKhata(); accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer"); return k; }

test("T1 (R3) Udhaar of 1,500 makes the balance 1,500", () => {
  const k = shop(); accepted(k.addUdhaar("0300-1", 1500, "2026-12-01")); equal(k.getBalance("0300-1"), 1500, "Balance");
});
test("T2 (R3) Payment of 500 makes the balance 1,000", () => {
  const k = shop(); k.addUdhaar("0300-1", 1500, "2026-12-01"); accepted(k.addPayment("0300-1", 500, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T3 (R1) The same phone number twice is refused", () => {
  const k = shop(); refused(k.addCustomer({ name: "Sara", phone: "0300-1", limit: 3000 }), "Second customer");
});
test("T4 (R2) Amounts of 0 and -100 are refused", () => {
  const k = shop(); refused(k.addUdhaar("0300-1", 0, "2026-12-01"), "Amount 0"); refused(k.addUdhaar("0300-1", -100, "2026-12-01"), "Amount -100"); equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T5 (R4) Udhaar exactly up to the limit is accepted", () => {
  const k = shop(); k.addUdhaar("0300-1", 4000, "2026-12-01"); accepted(k.addUdhaar("0300-1", 1000, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T6 (R4, R6) Rs 1 above the limit is refused and the balance stays the same", () => {
  const k = shop(); k.addUdhaar("0300-1", 5000, "2026-12-01"); refused(k.addUdhaar("0300-1", 1, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T7 (R5) A payment bigger than the balance is refused", () => {
  const k = shop(); k.addUdhaar("0300-1", 1000, "2026-12-01"); refused(k.addPayment("0300-1", 1001, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T8 (R3) Two customers have separate balances", () => {
  const k = shop(); accepted(k.addCustomer({ name: "Sara", phone: "0300-2", limit: 3000 })); k.addUdhaar("0300-1", 700, "2026-12-01"); k.addUdhaar("0300-2", 200, "2026-12-01");
  equal(k.getBalance("0300-1"), 700, "Ahmed"); equal(k.getBalance("0300-2"), 200, "Sara");
});

// MY TESTS (write these after the client change)
// test("T9 (R8) ...", () => { ... });

test("T9 (E1) An empty name is refused", () => {
  const k = createKhata();
  refused(k.addCustomer({ name: "", phone: "0300-9", limit: 1000 }), "Empty name");
  refused(k.addCustomer({ name: "   ", phone: "0300-9", limit: 1000 }), "Spaces only name");
  equal(k.getData().customers.length, 0, "No customer stored");
});

test("T10 (E2) An empty phone is refused", () => {
  const k = createKhata();
  refused(k.addCustomer({ name: "Ali", phone: "", limit: 1000 }), "Empty phone");
  refused(k.addCustomer({ name: "Ali", phone: "   ", limit: 1000 }), "Spaces only phone");
  equal(k.getData().customers.length, 0, "No customer stored");
});

test("T11 (E3) A limit that is not a whole rupee above 0 is refused", () => {
  const k = createKhata();
  refused(k.addCustomer({ name: "Ali", phone: "0300-9", limit: 0 }), "Limit 0");
  refused(k.addCustomer({ name: "Ali", phone: "0300-9", limit: -5 }), "Limit -5");
  refused(k.addCustomer({ name: "Ali", phone: "0300-9", limit: 500.5 }), "Limit 500.5");
  refused(k.addCustomer({ name: "Ali", phone: "0300-9", limit: "5000" }), "Limit as text");
  equal(k.getData().customers.length, 0, "No customer stored");
});

test("T12 (E5) Decimal and non-number amounts are refused", () => {
  const k = shop();
  refused(k.addUdhaar("0300-1", 100.5, "2026-12-01"), "Udhaar 100.5");
  refused(k.addUdhaar("0300-1", "100", "2026-12-01"), "Udhaar as text");
  refused(k.addUdhaar("0300-1", NaN, "2026-12-01"), "Udhaar NaN");
  k.addUdhaar("0300-1", 1000, "2026-12-01");
  refused(k.addPayment("0300-1", 100.5, "2026-12-02"), "Payment 100.5");
  refused(k.addPayment("0300-1", "100", "2026-12-02"), "Payment as text");
  refused(k.addPayment("0300-1", NaN, "2026-12-02"), "Payment NaN");
  equal(k.getBalance("0300-1"), 1000, "Balance");
});

test("T13 (E12) Udhaar or payment for an unknown phone is refused", () => {
  const k = shop();
  refused(k.addUdhaar("0399-9", 100, "2026-12-01"), "Unknown phone udhaar");
  refused(k.addPayment("0399-9", 100, "2026-12-02"), "Unknown phone payment");
});

test("T14 (E13) The balance of an unknown phone is 0", () => {
  equal(shop().getBalance("0399-9"), 0, "Unknown balance");
});

test("T15 (E15) A customer with no entries has balance 0", () => {
  equal(shop().getBalance("0300-1"), 0, "New customer balance");
});

test("T16 (E16) getBalance returns a number, not a string", () => {
  const k = shop();
  k.addUdhaar("0300-1", 1500, "2026-12-01");
  equal(typeof k.getBalance("0300-1"), "number", "Type of balance");
});

test("T17 (E17) Two khatas keep separate data", () => {
  const a = shop();
  const b = shop();
  a.addUdhaar("0300-1", 500, "2026-12-01");
  equal(a.getBalance("0300-1"), 500, "First khata");
  equal(b.getBalance("0300-1"), 0, "Second khata");
  accepted(createKhata().addCustomer({ name: "Nadia", phone: "0300-7", limit: 100 }), "createKhata() with no argument");
});

test("T18 (R7, E14) Data survives save and load, and bad data starts empty", () => {
  const k = shop();
  k.addUdhaar("0300-1", 1500, "2026-12-01");
  k.addPayment("0300-1", 500, "2026-12-02");
  const restored = createKhata(JSON.parse(JSON.stringify(k.getData())));
  equal(restored.getBalance("0300-1"), 1000, "Restored balance");
  equal(createKhata(null).getData().customers.length, 0, "Null saved data");
  equal(createKhata("nonsense").getData().customers.length, 0, "Text saved data");
  equal(createKhata({}).getData().customers.length, 0, "Empty object");
});

test("T19 (R5) A payment exactly equal to the balance is allowed", () => {
  const k = shop();
  k.addUdhaar("0300-1", 1000, "2026-12-01");
  accepted(k.addPayment("0300-1", 1000, "2026-12-02"), "Full payment");
  equal(k.getBalance("0300-1"), 0, "Balance");
});
