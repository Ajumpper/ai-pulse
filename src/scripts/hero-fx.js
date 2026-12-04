// Hero background: particles and binary glyphs drift down the canvas, link to
// their neighbours, and react to the pointer. Decorative only.
//
// Rules this file keeps:
// - prefers-reduced-motion: draw one still frame, no animation, no reaction.
// - Stop drawing when the hero is off screen or the tab is hidden.
// - Cap device pixel ratio and particle count so phones stay smooth.

const canvas = document.querySelector("[data-hero-fx]");

if (canvas) {
  const host = canvas.parentElement;
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const css = getComputedStyle(canvas);
  const DOT = css.getPropertyValue("--fx-dot").trim() || "#8f8e87";
  const HOT = css.getPropertyValue("--fx-hot").trim() || "#ff6a57";

  const LINK = 130; // px: particles closer than this are joined
  const REACH = 190; // px: pointer influence
  const pointer = { x: 0, y: 0, on: false };
  let w = 0;
  let h = 0;
  let parts = [];
  let raf = 0;
  let last = 0;
  let visible = true;

  const rand = (a, b) => a + Math.random() * (b - a);

  function make() {
    return {
      x: rand(0, w),
      y: rand(0, h),
      vx: rand(-0.12, 0.12),
      vy: rand(0.1, 0.42),
      r: rand(1, 2.2),
      a: rand(0.35, 0.85),
      glyph: Math.random() < 0.38 ? (Math.random() < 0.5 ? "0" : "1") : "",
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = host.clientWidth;
    h = host.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(150, Math.max(38, (w * h) / 7500)));
    while (parts.length < count) parts.push(make());
    parts.length = count;
    if (reduce || !raf) draw();
  }

  function step(k) {
    for (const p of parts) {
      if (pointer.on) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < REACH) {
          const push = (1 - d / REACH) * 1.6 * k;
          p.x += (dx / d) * push;
          p.y += (dy / d) * push;
        }
      }
      p.x += p.vx * k;
      p.y += p.vy * k;
      if (p.y > h + 12) {
        p.y = -12;
        p.x = rand(0, w);
      }
      if (p.x < -12) p.x = w + 12;
      else if (p.x > w + 12) p.x = -12;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;

    // Links between neighbours
    ctx.strokeStyle = DOT;
    for (let i = 0; i < parts.length; i++) {
      const a = parts[i];
      for (let j = i + 1; j < parts.length; j++) {
        const b = parts[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        if (dx > LINK || dx < -LINK || dy > LINK || dy < -LINK) continue;
        const d = Math.hypot(dx, dy);
        if (d >= LINK) continue;
        ctx.globalAlpha = (1 - d / LINK) * 0.36;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    // Links to the pointer, in the accent
    if (pointer.on) {
      ctx.strokeStyle = HOT;
      for (const p of parts) {
        const d = Math.hypot(p.x - pointer.x, p.y - pointer.y);
        if (d >= REACH) continue;
        ctx.globalAlpha = (1 - d / REACH) * 0.75;
        ctx.beginPath();
        ctx.moveTo(pointer.x, pointer.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    }

    // Particles and glyphs
    ctx.font = '500 12px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const p of parts) {
      const near = pointer.on && Math.hypot(p.x - pointer.x, p.y - pointer.y) < REACH * 0.6;
      ctx.fillStyle = near ? HOT : DOT;
      ctx.globalAlpha = near ? 1 : p.a;
      if (p.glyph) {
        ctx.fillText(p.glyph, p.x, p.y);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    const k = Math.min(3, (now - last) / 16.7); // 1 = one 60fps frame
    last = now;
    step(k);
    draw();
    raf = requestAnimationFrame(frame);
  }

  function play() {
    if (reduce || raf || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  new ResizeObserver(resize).observe(host);
  resize();

  if (!reduce) {
    host.addEventListener("pointermove", (e) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
      pointer.on = true;
    });
    host.addEventListener("pointerleave", () => (pointer.on = false));
    host.addEventListener("pointercancel", () => (pointer.on = false));

    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? play() : pause();
    }).observe(host);
    document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));
    play();
  }
}
