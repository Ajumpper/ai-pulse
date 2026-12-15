// All client behaviour for the site. Vanilla JS, loaded as a deferred module.
// Everything here is progressive enhancement: pages read fine without it.

const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Dates ---------- */
const istToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const daysBetween = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);

function markDates() {
  const today = istToday();

  // "Closes in 3 days" on opportunity cards. Computed here so a static build never goes stale.
  for (const el of $$("[data-deadline]")) {
    const left = daysBetween(el.dataset.deadline, today);
    if (left < 0) {
      el.textContent = "Closed";
      el.classList.remove("tag--soon");
      el.closest(".opp")?.setAttribute("data-closed", "");
    } else if (left === 0) el.textContent = "Closes today";
    else if (left === 1) el.textContent = "Closes tomorrow";
    else if (left <= 7) el.textContent = `Closes in ${left} days`;
    else continue;
    el.hidden = false;
  }

  // "New" on anything posted in the last two days.
  for (const el of $$("[data-posted]")) {
    const age = daysBetween(today, el.dataset.posted);
    if (age >= 0 && age <= 2) el.hidden = false;
  }

  // The latest issue is only called "today's" when it really is.
  for (const el of $$("[data-issue-date]")) {
    if (el.dataset.issueDate === today) el.textContent = el.dataset.todayLabel || "Today";
  }
}

/* ---------- Chip filters (opportunities by type, films by tool) ----------
   Markup: [data-filter] wraps radios named "filter" and items carrying
   data-tags="A|B". Optional: [data-filter-count], [data-filter-empty]. */
function initFilter(box) {
  const items = $$("[data-tags]", box);
  const count = box.querySelector("[data-filter-count]");
  const empty = box.querySelector("[data-filter-empty]");
  const noun = box.dataset.noun || "items";

  const apply = () => {
    const picked = box.querySelector('input[name="filter"]:checked');
    const value = picked?.value || "All";
    const label = picked?.dataset.label || value;
    let shown = 0;
    for (const el of items) {
      const ok = value === "All" || el.dataset.tags.split("|").includes(value);
      el.hidden = !ok;
      if (ok) shown += 1;
    }
    if (count) count.textContent = value === "All" ? `${shown} ${noun}` : `${shown} in ${label}`;
    if (empty) {
      empty.hidden = shown > 0;
      for (const el of $$("[data-filter-label]", empty)) el.textContent = label;
      const field = empty.querySelector('input[type="hidden"][name="interest"]');
      if (field) field.value = value;
    }
  };

  // Pre-select from the URL, e.g. /opportunities/?type=Filmmaking
  const wanted = new URLSearchParams(location.search).get(box.dataset.param || "type");
  const radio = wanted && $$('input[name="filter"]', box).find((r) => r.value === wanted);
  if (radio) radio.checked = true;

  box.addEventListener("change", (e) => e.target.name === "filter" && apply());
  apply();
}

/* ---------- Forms (subscribe, submit a film) ---------- */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const YOUTUBE = /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch\?\S*v=|shorts\/|live\/)|youtu\.be\/)[\w-]{11}/i;

function check(input) {
  const value = input.value.trim();
  const name = input.dataset.name || "this field";
  if (input.required && !value) return `Enter ${name}.`;
  if (!value) return "";
  if (input.type === "email" && !EMAIL.test(value))
    return "That does not look like an email address. Check it and try again.";
  if (input.dataset.kind === "youtube" && !YOUTUBE.test(value))
    return "Enter a YouTube link, for example https://youtu.be/…";
  return "";
}

function initForm(form) {
  const inputs = $$("input:not([type=hidden])", form);
  const done = form.parentElement.querySelector("[data-done]");
  const button = form.querySelector('button[type="submit"]');
  const demo = form.hasAttribute("data-demo");
  const errorOf = (input) => document.getElementById(`${input.id}-error`);

  const show = (input, message) => {
    errorOf(input).textContent = message;
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  };

  const succeed = () => {
    // The switch in the button slides to "on", then the confirmation appears.
    if (!form.hasAttribute("data-not-open")) button.classList.add("is-on");
    setTimeout(
      () => {
        form.hidden = true;
        done.hidden = false;
        done.classList.add("is-in");
        done.focus();
      },
      reduceMotion ? 0 : 420,
    );
  };

  for (const input of inputs) {
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true" && !check(input)) show(input, "");
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let first;
    for (const input of inputs) {
      const message = check(input);
      show(input, message);
      if (message && !first) first = input;
    }
    if (first) return first.focus();

    // DEMO MODE: no PUBLIC_SUBSCRIBE_ACTION is configured, so nothing is sent
    // or stored anywhere. We only show the success state.
    if (demo) return succeed();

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

/* ---------- Click-to-load YouTube player ----------
   Nothing is requested from YouTube's player until the visitor clicks.
   The iframe comes from youtube-nocookie.com. */
function initPlayer(box) {
  const button = box.querySelector("button");
  button?.addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(box.dataset.yt)}?autoplay=1&rel=0`;
    frame.title = box.dataset.title || "Video player";
    frame.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    box.replaceChildren(frame);
    frame.focus();
  });
}

/* ---------- Course progress ----------
   Which lessons are done is kept in this browser only (localStorage).
   Nothing is sent anywhere. If storage is unavailable the buttons stay hidden. */
function initProgress() {
  const KEY = "aif-lessons-done";
  let done;
  try {
    done = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
  } catch {
    return;
  }

  const paint = () => {
    for (const el of $$("[data-lesson-id]")) {
      const is = done.has(el.dataset.lessonId);
      el.classList.toggle("is-done", is);
      const text = el.querySelector("[data-done-text]");
      if (text) text.hidden = !is;
    }
    for (const el of $$("[data-course-progress]")) {
      const ids = el.dataset.courseProgress.split("|").filter(Boolean);
      const n = ids.filter((id) => done.has(id)).length;
      el.hidden = n === 0;
      el.textContent = n === ids.length ? "Course done" : `${n} of ${ids.length} done`;
    }
    for (const btn of $$("[data-done-toggle]")) {
      const is = done.has(btn.dataset.doneToggle);
      btn.hidden = false;
      btn.classList.toggle("is-done", is);
      btn.setAttribute("aria-pressed", String(is));
      btn.querySelector("[data-done-label]").textContent = is ? "Done" : "Mark as done";
    }
  };

  for (const btn of $$("[data-done-toggle]")) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.doneToggle;
      if (!done.delete(id)) done.add(id);
      try {
        localStorage.setItem(KEY, JSON.stringify([...done]));
      } catch {
        // Storage is full or blocked: the tick still shows for this visit.
      }
      paint();
    });
  }
  paint();
}

markDates();
initProgress();
$$("[data-filter]").forEach(initFilter);
$$("form[data-form]").forEach(initForm);
$$("[data-yt]").forEach(initPlayer);
