// All client behaviour for the site. Vanilla JS, loaded as a deferred module.
// Everything here is progressive enhancement: pages read fine without it.

const CITY_KEY = "afn-city";
const DEFAULT_CITY = "Mumbai";
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- City choice (localStorage only: no geolocation, no IP lookup) ---------- */
function readCity() {
  try {
    return localStorage.getItem(CITY_KEY) || DEFAULT_CITY;
  } catch {
    return DEFAULT_CITY;
  }
}

function writeCity(city) {
  try {
    localStorage.setItem(CITY_KEY, city);
  } catch {
    /* storage blocked: the choice simply lasts for this page view */
  }
}

/* ---------- Dates ---------- */
const istToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const daysBetween = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);

function stampDates() {
  const today = istToday();

  // "CLOSES IN 3 DAYS" on tickets. Computed here so a static build never goes stale.
  for (const el of $$("[data-deadline]")) {
    const left = daysBetween(el.dataset.deadline, today);
    if (left < 0) {
      el.textContent = "Closed";
      el.classList.add("stamp--ink");
      el.closest(".ticket")?.setAttribute("data-closed", "");
    } else if (left === 0) el.textContent = "Closes today";
    else if (left === 1) el.textContent = "Closes tomorrow";
    else if (left <= 7) el.textContent = `Closes in ${left} days`;
    else continue;
    el.hidden = false;
  }

  // "NEW" on anything posted in the last two days.
  for (const el of $$("[data-posted]")) {
    const age = daysBetween(today, el.dataset.posted);
    if (age >= 0 && age <= 2) el.hidden = false;
  }

  // The latest issue is only stamped TODAY when it really is today's.
  for (const el of $$("[data-issue-date]")) {
    if (el.dataset.issueDate === today) el.textContent = "Today";
  }
}

/* ---------- Home: "Near you" ---------- */
function applyNear(city) {
  for (const box of $$("[data-near]")) {
    const limit = Number(box.dataset.limit) || 4;
    const items = $$("[data-opp]", box);
    const local = items.filter((el) => el.dataset.city === city);
    const remote = city === "Remote" ? [] : items.filter((el) => el.dataset.city === "Remote");
    const show = new Set([...local, ...remote].slice(0, limit));
    for (const el of items) el.hidden = !show.has(el);
    const empty = box.querySelector("[data-near-empty]");
    if (empty) empty.hidden = local.length > 0;
  }
  for (const el of $$("[data-city-label]")) el.textContent = city;
}

/* ---------- Opportunities board ---------- */
function applyBoard() {
  const board = document.querySelector("[data-board]");
  if (!board) return;
  const picked = (name) => board.querySelector(`input[name="${name}"]:checked`)?.value || "All";
  const city = picked("city");
  const type = picked("type");
  let shown = 0;
  for (const el of $$("[data-opp]", board)) {
    const ok =
      (city === "All" || el.dataset.city === city) && (type === "All" || el.dataset.type === type);
    el.hidden = !ok;
    if (ok) shown += 1;
  }
  const where = city === "All" ? "any city" : city;
  const what = type === "All" ? "opportunities" : `${type.toLowerCase()} listings`;
  const count = board.querySelector("[data-board-count]");
  if (count) {
    count.textContent =
      shown === 0 ? `Nothing listed for ${where}` : `${shown} ${shown === 1 ? what.replace(/s$/, "").replace(/ie$/, "y") : what} in ${where}`;
  }
  const empty = board.querySelector("[data-board-empty]");
  if (empty) {
    empty.hidden = shown > 0;
    for (const el of $$("[data-empty-what]", empty)) el.textContent = what;
    for (const el of $$("[data-empty-where]", empty)) el.textContent = where;
    const field = empty.querySelector('input[name="city"][type="hidden"]');
    if (field) field.value = city;
  }
}

function setBoardCity(city) {
  const radio = document.querySelector(`[data-board] input[name="city"][value="${CSS.escape(city)}"]`);
  if (radio) radio.checked = true;
}

function initCity() {
  const apply = (city) => {
    for (const sel of $$("[data-city-select]")) sel.value = city;
    applyNear(city);
    setBoardCity(city);
    applyBoard();
  };

  apply(readCity());

  for (const sel of $$("[data-city-select]")) {
    sel.addEventListener("change", () => {
      writeCity(sel.value);
      apply(sel.value);
    });
  }

  const board = document.querySelector("[data-board]");
  board?.addEventListener("change", (e) => {
    const input = e.target;
    if (input.name === "city" && input.type === "radio" && input.value !== "All") {
      writeCity(input.value);
      for (const sel of $$("[data-city-select]")) sel.value = input.value;
      applyNear(input.value);
    }
    applyBoard();
  });
}

/* ---------- Subscribe forms ---------- */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function initSubscribe(form) {
  const input = form.querySelector('input[type="email"]');
  const error = form.querySelector("[data-error]");
  const done = form.parentElement.querySelector("[data-done]");
  const demo = form.hasAttribute("data-demo");

  const fail = (message) => {
    error.textContent = message;
    input.setAttribute("aria-invalid", "true");
    input.focus();
  };

  const succeed = () => {
    form.hidden = true;
    done.hidden = false;
    done.querySelector(".stamp")?.classList.add("stamp--press");
    done.focus();
  };

  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true" && EMAIL.test(input.value.trim())) {
      input.removeAttribute("aria-invalid");
      error.textContent = "";
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const value = input.value.trim();
    if (!value) return fail("Enter your email address.");
    if (!EMAIL.test(value)) return fail("That does not look like an email address. Check it and try again.");
    input.removeAttribute("aria-invalid");
    error.textContent = "";

    // DEMO MODE: no PUBLIC_SUBSCRIBE_ACTION is configured, so nothing is sent
    // or stored anywhere. We only show the success state.
    if (demo) return succeed();

    const button = form.querySelector("button");
    button.disabled = true;
    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(String(res.status));
      succeed();
    } catch {
      // The platform may not allow cross-origin fetch: fall back to a normal post.
      form.submit();
    } finally {
      button.disabled = false;
    }
  });
}

stampDates();
initCity();
$$("form[data-subscribe]").forEach(initSubscribe);
