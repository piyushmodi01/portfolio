(() => {
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stat = root.classList.contains("static");

  // Theme switch.
  const themeBtn = document.querySelector(".theme");
  const sync = () => {
    const light = root.dataset.theme === "light";
    themeBtn.setAttribute("aria-label", `Switch to ${light ? "dark" : "light"} theme`);
  };
  sync();
  themeBtn.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem("pm-theme", next); } catch (e) {}
      sync();
      if (next === "light" && !stat && !calm) setTimeout(() => { if (!document.hidden && flyers.length === 0) launch(performance.now()); }, 2000);
    };
    if (calm || !document.startViewTransition) { apply(); return; }
    themeBtn.classList.remove("turn"); void themeBtn.offsetWidth; themeBtn.classList.add("turn");
    const r = themeBtn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const t = document.startViewTransition(apply);
    t.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 850, easing: "cubic-bezier(.6, .05, .15, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(() => {});
  });

  // Phone menu.
  const menuBtn = document.querySelector(".menu"), sheet = document.querySelector(".sheet");
  const setMenu = (open) => {
    sheet.classList.toggle("open", open);
    sheet.setAttribute("aria-hidden", String(!open));
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Menu");
  };
  menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  sheet.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  addEventListener("resize", () => { if (innerWidth > 700) setMenu(false); });

  // Local time.
  const clock = document.querySelector(".clock");
  const paintClock = () => {
    const t = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: clock.dataset.tz }).format(new Date());
    clock.textContent = `Sacramento, CA · ${t}`;
  };
  paintClock();
  setInterval(paintClock, 20000);

  // Copy email.
  document.querySelectorAll(".copy").forEach((copyBtn) => {
    const label = copyBtn.querySelector(".copy-label");
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email, was = label.textContent;
      try { await navigator.clipboard.writeText(email); label.textContent = "Copied"; }
      catch (e) { location.href = `mailto:${email}`; return; }
      setTimeout(() => (label.textContent = was), 1600);
    });
  });

  // The mark draws itself on load and again on hover.
  const mark = document.querySelector(".mark");
  if (mark) {
    const draw = () => { mark.classList.remove("is-drawing"); void mark.offsetWidth; mark.classList.add("is-drawing"); };
    mark.addEventListener("animationend", (e) => { if (e.target.tagName.toLowerCase() === "circle") mark.classList.add("done"); });
    if (!stat && !calm) { setTimeout(draw, 350); mark.addEventListener("pointerenter", draw); mark.addEventListener("focus", draw); }
  }

  // Painting with light: every letter holds the light it is given and lets it go slowly.
  const words = [...document.querySelectorAll(".lead .wd")];
  words.forEach((w, i) => w.style.setProperty("--i", i));
  const chars = [...document.querySelectorAll(".lead .c")].map((el) => ({ el, x: 0, y: 0, e: 0, shown: -1 }));
  if ((stat || calm)) { return; }

  // Hover peeks: Sacramento landmarks, a pen path on the title, a component grid on "design systems".
  const peek = document.querySelector(".peek"), triggers = [...document.querySelectorAll("[data-peek]")];
  if (peek && triggers.length) {
    const views = {
      place: [["bridge", "Tower Bridge"], ["capitol", "State Capitol"]],
    };
    const count = { place: 0 };
    let hideT = 0, cur = "";
    const place = (el, cx) => {
      const r = el.getBoundingClientRect(), w = peek.offsetWidth, hi = document.querySelector(".hi").getBoundingClientRect();
      const first = r.top < hi.bottom + 70;
      const y = first ? Math.max(70, hi.top - peek.offsetHeight - 24) : Math.min(r.bottom + 24, innerHeight - peek.offsetHeight - 70);
      const x = Math.max(12, Math.min(innerWidth - w - 12, cx - w / 2));
      peek.style.transform = `translate3d(${x.toFixed(0)}px, ${y.toFixed(0)}px, 0)`;
    };
    const show = (el, cx) => {
      clearTimeout(hideT);
      const key = el.dataset.peek;
      if (cur === key && peek.classList.contains("on")) { place(el, cx); return; }
      const list = views[key], [view, label] = list[count[key]++ % list.length];
      cur = key;
      peek.querySelectorAll(".pk").forEach((s) => s.classList.toggle("on", s.dataset.peekFor === view));
      peek.classList.remove("on"); void peek.offsetWidth; place(el, cx); peek.classList.add("on");
    };
    const hide = (ms) => { clearTimeout(hideT); hideT = setTimeout(() => { peek.classList.remove("on"); cur = ""; }, ms); };
    triggers.forEach((el) => {
      el.addEventListener("pointerenter", (e) => { show(el, e.clientX); if (e.pointerType === "touch") hide(2600); });
      el.addEventListener("pointermove", (e) => place(el, e.clientX));
      el.addEventListener("pointerleave", () => hide(140));
    });
  }

  // Rare sky moment on "Senior Product Designer": meteors on the dark theme, a paper plane on the light one.
  // Both pass through the headline and light the letters they cross.
  const sky = document.querySelector(".sky"), sctx = sky.getContext("2d");
  let flyers = [], heads = [], dpr = 1, ink = "#fff", flyLast = -1e9;
  const sizeSky = () => { dpr = Math.min(2, devicePixelRatio || 1); sky.width = innerWidth * dpr; sky.height = innerHeight * dpr; };
  sizeSky();
  addEventListener("resize", sizeSky);

  function launch(now) {
    const lr = document.querySelector(".lead").getBoundingClientRect();
    ink = getComputedStyle(root).getPropertyValue("--fg").trim() || "#fff";
    flyLast = now;
    if (root.dataset.theme === "light") {
      const dir = Math.random() < 0.5 ? 1 : -1, lift = (Math.random() - 0.5) * 300, ph = Math.random() * 6.28;
      const y0 = lr.top + lr.height * (0.3 + Math.random() * 0.5), amp = Math.max(40, lr.height * (0.25 + Math.random() * 0.25)), waves = 1.4 + Math.random() * 1.2;
      flyers.push({ kind: "plane", t0: now, dur: 7200, trail: [], at: (k) => ({ x: dir > 0 ? -40 + (innerWidth + 80) * k : innerWidth + 40 - (innerWidth + 80) * k, y: y0 + amp * Math.sin(k * Math.PI * waves + ph) + lift * (k - 0.5) }) });
    } else {
      const n = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) {
        const ang = (24 + Math.random() * 16) * Math.PI / 180, ux = -Math.cos(ang), uy = Math.sin(ang);
        const sx = innerWidth * (0.45 + Math.random() * 0.75), sy = -40 - Math.random() * 60;
        const reach = Math.max((innerHeight + 140) / uy, (sx + 140) / -ux), speed = 0.42 + Math.random() * 0.14;
        flyers.push({ kind: "meteor", t0: now + i * (350 + Math.random() * 450), dur: reach / speed, sx, sy, ux, uy, reach, len: 170 + Math.random() * 90 });
      }
    }
    kick();
  }

  function stepFlyers(now) {
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.clearRect(0, 0, innerWidth, innerHeight);
    heads = [];
    flyers = flyers.filter((f) => now < f.t0 + f.dur);
    for (const f of flyers) {
      const k = (now - f.t0) / f.dur;
      if (k < 0) continue;
      const fade = f.kind === "meteor" ? Math.min(1, k * 10, (1 - k) * 10) : Math.pow(Math.sin(Math.PI * Math.min(1, k)), 0.6);
      if (f.kind === "meteor") {
        const hx = f.sx + f.ux * f.reach * k, hy = f.sy + f.uy * f.reach * k, ux = f.ux, uy = f.uy;
        const g = sctx.createLinearGradient(hx, hy, hx - ux * f.len, hy - uy * f.len);
        g.addColorStop(0, ink); g.addColorStop(1, "transparent");
        sctx.globalAlpha = fade; sctx.strokeStyle = g; sctx.lineWidth = 1.4; sctx.lineCap = "round";
        sctx.beginPath(); sctx.moveTo(hx, hy); sctx.lineTo(hx - ux * f.len, hy - uy * f.len); sctx.stroke();
        heads.push({ x: hx + scrollX, y: hy + scrollY, R: 46, a: fade });
      } else {
        const p = f.at(k), q = f.at(Math.min(1, k + 0.012)), ang = Math.atan2(q.y - p.y, q.x - p.x);
        f.trail.push(p); if (f.trail.length > 70) f.trail.shift();
        sctx.strokeStyle = ink; sctx.lineWidth = 1.1; sctx.lineCap = "round"; sctx.setLineDash([2, 7]);
        for (let i = 1; i < f.trail.length; i++) {
          sctx.globalAlpha = (i / f.trail.length) * 0.55 * fade;
          sctx.beginPath(); sctx.moveTo(f.trail[i - 1].x, f.trail[i - 1].y); sctx.lineTo(f.trail[i].x, f.trail[i].y); sctx.stroke();
        }
        sctx.setLineDash([]);
        const bg = getComputedStyle(root).getPropertyValue("--bg").trim() || "#fff", roll = Math.sin(k * Math.PI * 3.1) * 0.16;
        sctx.save(); sctx.translate(p.x, p.y); sctx.rotate(ang + roll); sctx.scale(1.5, 1.5);
        sctx.globalAlpha = fade; sctx.lineWidth = 1.2; sctx.lineJoin = "round"; sctx.fillStyle = bg;
        sctx.beginPath(); sctx.moveTo(24, -1); sctx.lineTo(-20, -13); sctx.lineTo(-9, 2); sctx.closePath(); sctx.fill(); sctx.stroke();
        sctx.beginPath(); sctx.moveTo(24, -1); sctx.lineTo(-9, 2); sctx.lineTo(-14, 11); sctx.closePath(); sctx.fill(); sctx.stroke();
        sctx.beginPath(); sctx.moveTo(-9, 2); sctx.lineTo(-17, -5); sctx.stroke();
        sctx.restore();
        heads.push({ x: p.x + scrollX, y: p.y + scrollY, R: 58, a: fade });
      }
    }
    sctx.globalAlpha = 1;
    return flyers.length > 0;
  }

  if (!stat && !calm) {
    const arm = (ms) => setTimeout(() => {
      if (!document.hidden && flyers.length === 0) launch(performance.now());
      arm(40000 + Math.random() * 60000);
    }, ms);
    arm(6000 + Math.random() * 8000);
  }

  const lamp = document.querySelector(".lamp");
  const hero = document.querySelector(".hero");
  let pointer = null, soft = { x: 0, y: 0 }, lampA = 0, ripples = [], scripted = null, raf = 0, last = 0;

  function measure() {
    for (const c of chars) {
      const r = c.el.getBoundingClientRect();
      c.x = r.left + scrollX + r.width / 2;
      c.y = r.top + scrollY + r.height * 0.55;
    }
  }
  const brush = () => Math.max(80, Math.min(innerWidth * 0.075, 150));

  // Advance the simulation by dt milliseconds at time `now`.
  function frame(now, dt) {
    const src = scripted ? scripted.pt : pointer;
    if (src) {
      if (lampA < 0.02) { soft.x = src.x; soft.y = src.y; }
      const k = 1 - Math.pow(0.0004, dt / 1000);
      soft.x += (src.x - soft.x) * k; soft.y += (src.y - soft.y) * k;
    }
    lampA += ((src ? 1 : 0) - lampA) * (1 - Math.pow(0.02, dt / 1000));
    lamp.style.opacity = lampA.toFixed(3);
    lamp.style.transform = `translate3d(${(soft.x - scrollX).toFixed(1)}px, ${(soft.y - scrollY).toFixed(1)}px, 0)`;

    const R = brush();
    const decay = Math.pow(0.9, dt / 100);
    ripples = ripples.filter((r) => now - r.t0 < 1700);
    const flying = stepFlyers(now);
    let active = !!src || lampA > 0.02 || ripples.length > 0 || flying;
    for (const c of chars) {
      let target = 0;
      if (src) {
        const d = Math.hypot(c.x - src.x, (c.y - src.y) * 0.85) / R;
        target = Math.exp(-d * d);
      }
      for (const r of ripples) {
        const age = now - r.t0, ring = age * 1.15;
        const d = Math.hypot(c.x - r.x, c.y - r.y);
        const w = Math.exp(-Math.pow((d - ring) / 80, 2)) * (1 - age / 1700);
        if (w > target) target = w;
      }
      for (const h of heads) {
        const d = Math.hypot(c.x - h.x, c.y - h.y) / h.R, w = Math.exp(-d * d) * h.a;
        if (w > target) target = w;
      }
      c.e = Math.max(c.e * decay, target);
      if (c.e < 0.004) c.e = 0;
      if (Math.abs(c.e - c.shown) > 0.004) { c.el.style.setProperty("--e", c.e.toFixed(3)); c.shown = c.e; }
      if (c.e > 0) active = true;
    }
    return active;
  }

  function loop(now) {
    raf = 0;
    const dt = Math.min(64, now - (last || now - 16));
    last = now;
    if (scripted) {
      const k = Math.min(1, (now - scripted.t0) / scripted.dur);
      scripted.pt = scripted.at(k);
      if (k >= 1) scripted = null;
    }
    if (frame(now, dt)) raf = requestAnimationFrame(loop); else last = 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  hero.addEventListener("pointermove", (e) => { scripted = null; pointer = { x: e.pageX, y: e.pageY }; kick(); });
  hero.addEventListener("pointerleave", () => { pointer = null; kick(); });
  hero.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button")) return;
    scripted = null; pointer = { x: e.pageX, y: e.pageY };
    ripples.push({ x: e.pageX, y: e.pageY, t0: performance.now() }); kick();
  });
  addEventListener("pointerup", (e) => { if (e.pointerType === "touch") { pointer = null; kick(); } });
  addEventListener("resize", measure);

  // On load the light paints one slow S through the paragraph, so the effect introduces itself.
  function intro() {
    const xs = chars.map((c) => c.x), ys = chars.map((c) => c.y);
    const x0 = Math.min(...xs) - 60, x1 = Math.max(...xs) + 60;
    const y0 = Math.min(...ys), y1 = Math.max(...ys);
    scripted = {
      t0: performance.now(), dur: 3200, pt: { x: x0, y: y0 },
      at: (k) => {
        const e = k * k * (3 - 2 * k);
        const row = Math.min(2.999, e * 3), r = Math.floor(row), f = row - r;
        const rows = [y0, (y0 + y1) / 2, y1];
        const x = r % 2 === 0 ? x0 + (x1 - x0) * f : x1 - (x1 - x0) * f;
        const y = rows[r] + Math.sin(f * Math.PI) * 6;
        return { x, y };
      },
    };
    kick();
  }

  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => {
    measure();
    setTimeout(intro, 1700);
  });

})();
