// logic.js — pure business rules for Mini Khata.
// No DOM, no page storage, no page globals. Only createKhata() is exposed.

function createKhata(savedData) {
  // E17: every call gets its own separate state. Nothing is shared between khatas.
  var state = { customers: [] };

  function findCustomer(phone) {
    for (var i = 0; i < state.customers.length; i++) {
      if (state.customers[i].phone === phone) return state.customers[i];
    }
    return null;
  }

  // A whole number of rupees above 0 (R1 for the limit, R2 for amounts).
  function isPositiveWholeRupee(value) {
    return typeof value === "number" && isFinite(value) && value > 0 && Math.floor(value) === value;
  }

  function isFilledText(value) {
    return typeof value === "string" && value.trim() !== "";
  }

  // E14: missing, corrupt or unknown saved data starts empty and never throws.
  function load(data) {
    if (!data || typeof data !== "object" || !Array.isArray(data.customers)) return;

    for (var i = 0; i < data.customers.length; i++) {
      var saved = data.customers[i];
      if (!saved || typeof saved !== "object") continue;
      if (!isFilledText(saved.name) || !isFilledText(saved.phone)) continue;
      if (!isPositiveWholeRupee(saved.limit)) continue;
      if (findCustomer(saved.phone)) continue;

      var entries = [];
      if (Array.isArray(saved.entries)) {
        for (var j = 0; j < saved.entries.length; j++) {
          var entry = saved.entries[j];
          if (!entry || typeof entry !== "object") continue;
          if (entry.type !== "udhaar" && entry.type !== "payment") continue;
          if (!isPositiveWholeRupee(entry.amount)) continue;
          entries.push({ type: entry.type, amount: entry.amount, date: entry.date });
        }
      }

      state.customers.push({
        name: saved.name,
        phone: saved.phone,
        limit: saved.limit,
        entries: entries
      });
    }
  }

  // R1, R6
  function addCustomer(customer) {
    if (!customer || typeof customer !== "object") {
      return { ok: false, error: "Please enter the customer's details." };
    }

    var name = customer.name;
    var phone = customer.phone;
    var limit = customer.limit;

    if (!isFilledText(name)) return { ok: false, error: "Please enter the customer's name." };
    if (!isFilledText(phone)) return { ok: false, error: "Please enter the customer's phone number." };
    if (!isPositiveWholeRupee(limit)) {
      return { ok: false, error: "The udhaar limit must be a whole number of rupees above 0." };
    }
    if (findCustomer(phone)) {
      return { ok: false, error: "This phone number already belongs to another customer." };
    }

    state.customers.push({ name: name, phone: phone, limit: limit, entries: [] });
    return { ok: true };
  }

  // R3: all udhaar minus all payments. E13/E15: 0 when unknown or with no entries.
  // E16: always a JavaScript number, never a string.
  function getBalance(phone) {
    var customer = findCustomer(phone);
    if (!customer) return 0;

    var total = 0;
    for (var i = 0; i < customer.entries.length; i++) {
      var entry = customer.entries[i];
      if (entry.type === "udhaar") total += entry.amount;
      else total -= entry.amount;
    }
    return total;
  }

  // R2, R3, R4, R6, E12
  function addUdhaar(phone, amount, date) {
    var customer = findCustomer(phone);
    if (!customer) return { ok: false, error: "No user found" };

    if (!isPositiveWholeRupee(amount)) {
      return { ok: false, error: "Udhaar must be a whole number of rupees above 0." };
    }

    var balance = getBalance(phone);
    if (balance + amount > customer.limit) {
      return {
        ok: false,
        error: "This udhaar would go above the limit of Rs " + customer.limit + "."
      };
    }

    customer.entries.push({ type: "udhaar", amount: amount, date: date });
    return { ok: true };
  }

  // R2, R3, R5, R6, E12
  function addPayment(phone, amount, date) {
    var customer = findCustomer(phone);
    if (!customer) return { ok: false, error: "No user found" };

    if (!isPositiveWholeRupee(amount)) {
      return { ok: false, error: "Payment must be a whole number of rupees above 0." };
    }

    var balance = getBalance(phone);
    if (amount > balance) {
      return {
        ok: false,
        error: "The payment cannot be more than the balance of Rs " + balance + "."
      };
    }

    customer.entries.push({ type: "payment", amount: amount, date: date });
    return { ok: true };
  }

  // R7: a JSON-safe copy of the data, for ui.js to save.
  function getData() {
    var copy = { customers: [] };

    for (var i = 0; i < state.customers.length; i++) {
      var customer = state.customers[i];
      var entries = [];

      for (var j = 0; j < customer.entries.length; j++) {
        var entry = customer.entries[j];
        entries.push({ type: entry.type, amount: entry.amount, date: entry.date });
      }

      copy.customers.push({
        name: customer.name,
        phone: customer.phone,
        limit: customer.limit,
        entries: entries
      });
    }

    return copy;
  }

  load(savedData);

  return {
    addCustomer: addCustomer,
    addUdhaar: addUdhaar,
    addPayment: addPayment,
    getBalance: getBalance,
    getData: getData
  };
}
