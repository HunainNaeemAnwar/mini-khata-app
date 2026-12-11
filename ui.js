// ui.js — the page, the buttons and saving with localStorage.
// No business rules here: every check lives in logic.js.

(function () {
  var STORAGE_KEY = "miniKhata.v1";

  var messageBox = document.getElementById("message");
  var customerList = document.getElementById("customer-list");
  var emptyState = document.getElementById("empty-state");

  var customerForm = document.getElementById("customer-form");
  var customerName = document.getElementById("customer-name");
  var customerPhone = document.getElementById("customer-phone");
  var customerLimit = document.getElementById("customer-limit");

  var udhaarForm = document.getElementById("udhaar-form");
  var udhaarPhone = document.getElementById("udhaar-phone");
  var udhaarAmount = document.getElementById("udhaar-amount");
  var udhaarDate = document.getElementById("udhaar-date");

  var paymentForm = document.getElementById("payment-form");
  var paymentPhone = document.getElementById("payment-phone");
  var paymentAmount = document.getElementById("payment-amount");
  var paymentDate = document.getElementById("payment-date");

  // E14: missing or corrupt saved data gives null, and logic.js starts empty.
  function loadSaved() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  var khata = createKhata(loadSaved());

  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(khata.getData()));
      return true;
    } catch (e) {
      return false;
    }
  }

  function showMessage(text) {
    messageBox.textContent = text || "";
  }

  function toNumber(value) {
    if (typeof value !== "string") return NaN;
    var text = value.trim();
    if (text === "") return NaN;
    return Number(text);
  }

  function formatRupees(amount) {
    return "Rs " + amount.toLocaleString();
  }

  function render() {
    var customers = khata.getData().customers;

    customerList.innerHTML = "";

    for (var i = 0; i < customers.length; i++) {
      var customer = customers[i];

      var row = document.createElement("li");

      var who = document.createElement("span");
      who.className = "who";

      var name = document.createElement("span");
      name.className = "name";
      name.textContent = customer.name;
      who.appendChild(name);

      var phone = document.createElement("span");
      phone.className = "phone";
      phone.textContent = customer.phone;
      who.appendChild(phone);

      var amount = document.createElement("span");
      amount.className = "amount";
      amount.textContent = formatRupees(khata.getBalance(customer.phone));

      row.appendChild(who);
      row.appendChild(amount);
      customerList.appendChild(row);
    }

    emptyState.hidden = customers.length > 0;
  }

  function afterAcceptedChange() {
    var saved = save();

    render();

    if (!saved) {
      showMessage("Your data could not be saved on this device.");
      return;
    }

    showMessage("");
  }

  // E12, D5: an unknown phone gets a hint and a pre-filled customer phone field.
  function afterRefusal(error, phone) {
    if (error === "No user found") {
      customerPhone.value = phone;
      customerName.focus();
      showMessage(error + " — add the customer first.");
      return;
    }

    showMessage(error);
  }

  customerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var result = khata.addCustomer({
      name: customerName.value,
      phone: customerPhone.value,
      limit: toNumber(customerLimit.value)
    });

    if (!result.ok) {
      showMessage(result.error);
      return;
    }

    customerForm.reset();
    afterAcceptedChange();
  });

  udhaarForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var result = khata.addUdhaar(
      udhaarPhone.value,
      toNumber(udhaarAmount.value),
      udhaarDate.value
    );

    if (!result.ok) {
      afterRefusal(result.error, udhaarPhone.value);
      return;
    }

    udhaarForm.reset();
    afterAcceptedChange();
  });

  paymentForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var result = khata.addPayment(
      paymentPhone.value,
      toNumber(paymentAmount.value),
      paymentDate.value
    );

    if (!result.ok) {
      afterRefusal(result.error, paymentPhone.value);
      return;
    }

    paymentForm.reset();
    afterAcceptedChange();
  });

  render();
})();
