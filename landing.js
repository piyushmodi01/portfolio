(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stat = document.documentElement.classList.contains("static");
  const still = calm || stat;

  // One-stroke placeholder drawings for the three projects. They stand in for real, permitted artifacts.
  const ring = (x, y, r) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const box = (x, y, w, h, r) => `M${x + r} ${y} h${w - 2 * r} a${r} ${r} 0 0 1 ${r} ${r} v${h - 2 * r} a${r} ${r} 0 0 1 ${-r} ${r} h${-(w - 2 * r)} a${r} ${r} 0 0 1 ${-r} ${-r} v${-(h - 2 * r)} a${r} ${r} 0 0 1 ${r} ${-r} z`;
  const ART = {
    ds: [ring(60, 30, 9), ring(110, 30, 9), ring(160, 30, 9), ring(210, 30, 9), ring(260, 30, 9), "M60 39 V70 M160 39 V70 M260 39 V70", box(30, 70, 80, 42, 8), box(120, 70, 80, 42, 8), box(210, 70, 80, 42, 8), "M70 112 V142 M160 112 V142 M250 112 V142", box(50, 142, 220, 50, 10), "M66 160 H150 M66 174 H116 M190 156 h60 v24 h-60 z"],
    mx: ["M40 22 V170 H292", "M44 150 C80 150 92 62 130 72 S190 150 222 102 S268 42 290 48", box(228, 22, 30, 30, 4), "M235 37 l7 8 l12 -17", "M92 170 V176 M168 170 V176 M244 170 V176"],
    fm: [ring(50, 34, 10), ring(130, 34, 10), ring(210, 34, 10), ring(290, 34, 10), "M60 34 H120 M140 34 H200 M220 34 H280", box(50, 76, 220, 30, 6), box(50, 118, 140, 30, 6), "M50 164 h220", "M214 128 l10 10 l22 -24"],
  };
  const PIC = { ds: "work/img/ds-hero-hover.jpg", mx: { dark: "work/img/matlab-00-hero-dark.jpg", light: "work/img/matlab-00-hero-original.png" }, fm: { dark: "work/img/deloitte-hero-dark-hover.jpg", light: "work/img/deloitte-hero-light-hover.jpg" } };
  const THUMB = { ds: "work/img/thumb-ds.jpg", mx: { dark: "work/img/thumb-mx-dark.jpg", light: "work/img/thumb-mx-light.jpg" }, fm: { dark: "work/img/thumb-fm-dark.jpg", light: "work/img/thumb-fm-light.jpg" } };
  const im = (src, cls) => `<img class="${cls}" src="${src}" alt="" width="720" height="450" loading="lazy" decoding="async">`;
  const small = matchMedia("(hover: none), (max-width: 900px)");
  let thumbsDone = false;
  const initThumbs = () => {
    if (thumbsDone || !small.matches) return;
    thumbsDone = true;
    document.querySelectorAll(".proj").forEach((a) => {
      const t = a.querySelector(".thumb"), p = THUMB[a.dataset.v];
      if (!t || !p) return;
      t.insertAdjacentHTML("beforeend", typeof p === "string" ? im(p, "ph") : im(p.dark, "ph th-dark") + im(p.light, "ph th-light"));
      if (stat) t.querySelectorAll("img").forEach((i) => { i.loading = "eager"; });
      t.querySelectorAll("img").forEach((i) => { const ok = () => i.classList.add("ld"); i.complete ? ok() : i.addEventListener("load", ok, { once: true }); });
    });
  };
  const NAMES = { ds: "Design system, drawn as tokens to screens", mx: "MATLAB plot with a checkbox", fm: "Form platform, step by step" };
  const art = (k) => `<svg viewBox="0 0 320 200" aria-hidden="true">${ART[k].map((d, i) => `<path pathLength="1" style="--i:${i}" d="${d}"/>`).join("")}</svg>`;
  document.querySelectorAll(".proj").forEach((a) => { const t = a.querySelector(".thumb"); if (t && ART[a.dataset.v]) t.innerHTML = art(a.dataset.v); });

  // Cursor-following preview on desktop.
  const look = document.querySelector(".look");
  const lookMQ = matchMedia("(hover: hover) and (min-width: 901px)");
  let lookDone = false;
  const initLook = () => {
    if (lookDone || !look || stat || !lookMQ.matches) return;
    lookDone = true;
    look.innerHTML = Object.keys(ART).map((k) => PIC[k] ? (typeof PIC[k] === "string" ? `<img class="pic" data-v="${k}" src="${PIC[k]}" alt="" loading="lazy">` : `<img class="pic th-dark" data-v="${k}" src="${PIC[k].dark}" alt="" loading="lazy"><img class="pic th-light" data-v="${k}" src="${PIC[k].light}" alt="" loading="lazy">`) : art(k).replace("<svg", `<svg data-v="${k}"`)).join("") + `<span class="tag">Placeholder drawing</span>`;
    const out = document.createElement("p"); out.className = "out"; look.appendChild(out);
    let raf = 0, tx = 0, ty = 0, x = 0, y = 0, shown = false;
    const tick = () => {
      raf = 0;
      x += (tx - x) * 0.16; y += (ty - y) * 0.16;
      look.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (shown && (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3)) raf = requestAnimationFrame(tick);
    };
    const aim = (e) => {
      const w = look.offsetWidth, h = look.offsetHeight;
      tx = Math.min(e.clientX + 32, innerWidth - w - 16); ty = Math.max(16, Math.min(e.clientY - h / 2, innerHeight - h - 16));
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const enter = (a, e) => {
      look.querySelectorAll("svg, img.pic").forEach((s) => s.classList.toggle("on", s.dataset.v === a.dataset.v)); look.classList.toggle("pic", !!PIC[a.dataset.v]);
      out.textContent = a.dataset.res || ""; out.classList.toggle("on", !!a.dataset.res);
      if (!shown) { tx = Math.min(e.clientX + 32, innerWidth - look.offsetWidth - 16); ty = e.clientY - look.offsetHeight / 2; x = tx; y = ty; look.style.transform = `translate3d(${x}px, ${y}px, 0)`; }
      shown = true; look.classList.add("on"); aim(e);
    };
    const leave = () => { shown = false; look.classList.remove("on"); out.classList.remove("on"); look.querySelectorAll("svg, img.pic").forEach((s) => s.classList.remove("on")); };
    document.querySelectorAll(".proj").forEach((a) => {
      a.addEventListener("pointerenter", (e) => enter(a, e));
      a.addEventListener("pointermove", aim);
      a.addEventListener("pointerleave", leave);
      a.addEventListener("focus", () => {
        if (!a.matches(":focus-visible")) return;
        const r = a.getBoundingClientRect();
        enter(a, { clientX: r.left + r.width * 0.5, clientY: Math.max(0, Math.min(innerHeight, r.top + r.height / 2)) });
      });
      a.addEventListener("blur", leave);
    });
  };
  initLook(); lookMQ.addEventListener("change", initLook);
  initThumbs(); small.addEventListener("change", initThumbs);

  // Touch and small screens have no hover, so each row shows its result line.
  document.querySelectorAll(".proj[data-res]").forEach((a) => {
    const r = document.createElement("span"); r.className = "res"; r.textContent = a.dataset.res; a.insertBefore(r, a.querySelector(".thumb"));
  });

  // Rows and sections rise in once.
  const rv = [...document.querySelectorAll(".rv")];
  if (still || !window.IntersectionObserver) rv.forEach((e) => e.classList.add("in"));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });
    rv.forEach((e) => io.observe(e));
  }

  // Download Resume: letters that can roll.
  document.querySelectorAll(".dlb .lab").forEach((lab) => {
    const text = lab.textContent; lab.setAttribute("aria-label", text); lab.textContent = "";
    [...text].forEach((c, i) => {
      const s = document.createElement("span"); s.className = "ch"; s.setAttribute("aria-hidden", "true");
      const t = document.createElement("i"); t.textContent = c === " " ? "\u00a0" : c; t.dataset.c = t.textContent; t.style.setProperty("--i", i);
      s.appendChild(t); lab.appendChild(s);
    });
  });

  // The hairline in the path section draws as it scrolls into view, and ends in the dot of the P.
  const trail = document.querySelector(".trail");
  if (trail) {
    const p = trail.querySelector("path"), dot = trail.querySelector("circle");
    const set = (v) => { p.style.strokeDashoffset = String(1 - v); dot.style.opacity = v > 0.985 ? "1" : "0"; };
    if (still) set(1);
    else {
      let busy = 0;
      const upd = () => {
        busy = 0;
        const r = trail.getBoundingClientRect();
        set(Math.max(0, Math.min(1, (innerHeight * 0.92 - r.top) / (innerHeight * 0.5))));
      };
      const kick = () => { if (!busy) busy = requestAnimationFrame(upd); };
      addEventListener("scroll", kick, { passive: true }); addEventListener("resize", kick); upd();
    }
  }
})();
