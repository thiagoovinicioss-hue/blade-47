const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const ROOT = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const js = fs.readFileSync(path.join(ROOT, "js/main.js"), "utf8");

const dom = new JSDOM(html, {
  url: "http://localhost/",
  runScripts: "outside-only",
  pretendToBeVisual: true,
});

const { window } = dom;
const { document } = window;

// Stubs for browser APIs not present in jsdom
class MockIO {
  constructor(cb) {
    this.cb = cb;
    this.observed = [];
  }
  observe(el) {
    this.observed.push(el);
    // fire immediately as "in view"
    this.cb([{ isIntersecting: true, target: el }], this);
  }
  unobserve() {}
  disconnect() {}
}
window.IntersectionObserver = MockIO;
window.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
window.scrollTo = () => {};

let errors = [];
window.addEventListener("error", (e) => errors.push(e.message));
window.console.error = (...a) => errors.push(a.join(" "));

try {
  window.eval(js);
  console.log("Script executed without top-level errors.");
} catch (e) {
  errors.push("SCRIPT THREW: " + e.stack);
}

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERT FAIL: " + msg);
}

// --- Tests ---
function run() {
  // 1. Hero split lines created
  const lines = document.querySelectorAll(".hero__line span[data-split]");
  assert(lines.length === 2, "hero line split spans should be 2, got " + lines.length);
  console.log("PASS: hero title split into reveal spans");

  // 2. Scroll animation classes added (immediate via mock IO)
  const animated = document.querySelectorAll("[data-anim].in-view").length;
  assert(animated > 0, "expected >0 in-view elements");
  console.log("PASS: " + animated + " elements marked in-view");

  // 3. Drawer toggle
  document.getElementById("navBurger").click();
  assert(
    document.getElementById("navDrawer").classList.contains("open"),
    "drawer should open"
  );
  console.log("PASS: mobile drawer opens");
  assert(document.body.classList.contains("modal-open"), "body locked when drawer open");
  document.getElementById("navBurger").click();
  assert(!document.getElementById("navDrawer").classList.contains("open"), "drawer closes");
  console.log("PASS: mobile drawer closes");

  // 4. Booking modal opens
  document.querySelector(".js-book").click();
  assert(
    document.getElementById("bookingModal").classList.contains("open"),
    "modal should open on js-book"
  );
  assert(document.body.classList.contains("modal-open"), "body locked");
  console.log("PASS: booking modal opens via CTA");

  // 5. Prevent focus issue: form visible
  assert(document.getElementById("bookingForm").hidden === false, "form visible");
  assert(document.getElementById("bookingSuccess").hidden === true, "success hidden initially");
  console.log("PASS: form shown, success hidden");

  // 6. Validation: submit empty -> errors shown, modal stays open
  document.getElementById("bookingForm").dispatchEvent(
    new window.Event("submit", { bubbles: true, cancelable: true })
  );
  const errCount = document.querySelectorAll(".error-msg").length;
  assert(errCount > 0, "expected validation errors, got " + errCount);
  console.log("PASS: empty submit surfaces " + errCount + " validation errors");

  // 7. Fill form valid and submit
  const setVal = (name, val) => {
    const el = document.querySelector('select[name="' + name + '"], input[name="' + name + '"]');
    el.value = val;
    el.dispatchEvent(new window.Event("input", { bubbles: true }));
  };
  setVal("servico", "Corte Clássico — R$ 85 / 40 min");
  setVal("barbeiro", "Rafael Moreira");
  setVal("nome", "Teste Usuario");
  setVal("telefone", "11987654321");
  // date: tomorrow
  const d = new Date();
  d.setDate(d.getDate() + 3);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  setVal("data", `${d.getFullYear()}-${mm}-${dd}`);
  setVal("horario", "10:30");

  document.getElementById("bookingForm").dispatchEvent(
    new window.Event("submit", { bubbles: true, cancelable: true })
  );
  assert(document.getElementById("bookingForm").hidden === true, "form hidden after submit");
  assert(document.getElementById("bookingSuccess").hidden === false, "success shown after submit");
  const msg = document.getElementById("successMessage").textContent;
  assert(/Corte Clássico/.test(msg) && /Rafael Moreira/.test(msg), "success message content");
  console.log("PASS: valid submit -> success panel; message = \"" + msg + "\"");

  // 8. Close modal
  document.querySelector(".modal__close").click();
  assert(!document.getElementById("bookingModal").classList.contains("open"), "modal closes");
  assert(!document.body.classList.contains("modal-open"), "body unlocked");
  console.log("PASS: modal closes");

  // 9. Reopen resets form
  document.querySelector(".js-book").click();
  assert(document.getElementById("bookingForm").hidden === false, "form reset on reopen");
  assert(document.getElementById("bookingSuccess").hidden === true, "success hidden on reopen");
  console.log("PASS: reopen resets booking form to fresh state");
  document.querySelector(".modal__close").click();

  // 10. ESC closes modal
  document.querySelector(".js-book").click();
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape" }));
  assert(!document.getElementById("bookingModal").classList.contains("open"), "esc closes");
  console.log("PASS: Escape closes modal");

  // 11. Date min attribute set to today
  const today = new Date();
  const tmm = String(today.getMonth() + 1).padStart(2, "0");
  const tdd = String(today.getDate()).padStart(2, "0");
  const expected = `${today.getFullYear()}-${tmm}-${tdd}`;
  const dateEl = document.querySelector('input[name="data"]');
  assert(dateEl.min === expected, "date min should be today, got " + dateEl.min);
  console.log("PASS: date input min set to today");

  // 12. Phone mask strips invalid chars
  const telInput = document.querySelector('input[name="telefone"]');
  telInput.value = "abc1198765!@#$4321xyz";
  telInput.dispatchEvent(new window.Event("input", { bubbles: true }));
  assert(/^[\d()\-+ ]*$/.test(telInput.value), "phone only digits/format chars: " + telInput.value);
  console.log("PASS: phone input sanitized -> \"" + telInput.value + "\"");

  assert(errors.length === 0, "no console errors, but got: " + errors.join(" | "));
  console.log("PASS: no console errors during interaction tests");
}

try {
  run();
  console.log("\nALL INTERACTION TESTS PASSED ✓");
} catch (e) {
  console.error("\nTEST FAILURE:", e.message);
  process.exitCode = 1;
}
