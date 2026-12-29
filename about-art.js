(() => {
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const still = calm || root.classList.contains("static");
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (t) => t * t * (3 - 2 * t);

  // Reading by light: a paragraph goes from the muted tone to full contrast as it nears the middle of the screen.
  // It never drops below the muted tone, which already passes contrast.
  const lits = [...document.querySelectorAll(".lit")];
  const paintLit = () => {
    const mid = innerHeight * 0.52;
    lits.forEach((p) => {
      const r = p.getBoundingClientRect(), c = r.top + r.height / 2;
      const d = Math.abs(c - mid) / (innerHeight * 0.5 + r.height / 2);
      p.style.setProperty("--lit", still ? "1" : clamp(1.25 - d * 1.4).toFixed(3));
    });
  };

  // Untangling line: a loose scribble straightens into a line, ending in the dot of the P, as you scroll.
  const tangle = document.querySelector(".tangle");
  let drawTangle = () => {};
  if (tangle) {
    const path = tangle.querySelector(".tl"), dot = tangle.querySelector(".td");
    const N = 260, X0 = 120, W = 1000, Y = 120;
    const draw = (p) => {
      const m = Math.pow(clamp(1 - p), 1.35), pts = [];
      for (let i = 0; i <= N; i++) {
        const s = i / N, th = s * Math.PI * 2 * 7.5 + Math.sin(s * 9) * 1.1;
        const r = 92 * m * (0.55 + 0.45 * Math.sin(s * 11 + 1.3) * Math.cos(s * 5 + 0.4) + 0.2);
        pts.push([X0 + W * s - Math.sin(th) * r * 1.35, Y + Math.cos(th) * r * 0.95 * (1 + 0.25 * Math.sin(s * 7))]);
      }
      let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; d += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`; }
      path.setAttribute("d", d);
      dot.setAttribute("cx", (X0 + W + 16).toFixed(1)); dot.setAttribute("cy", Y);
      dot.style.opacity = p > 0.97 ? "1" : "0";
    };
    drawTangle = () => draw(still ? 1 : clamp((scrollY - 10) / (innerHeight * 0.45)));
  }

  // A drawing that travels its route once when it comes into view.
  const travel = (svg, dur, scale, turns) => {
    const route = svg.querySelector(".route"), glyph = svg.querySelector(".glyph"), len = route.getTotalLength();
    const place = (k) => {
      const e = ease(k), pt = route.getPointAtLength(e * len), pb = route.getPointAtLength(Math.min(len, e * len + 2)), pa = route.getPointAtLength(Math.max(0, e * len - 2));
      const ang = Math.atan2(pb.y - pa.y, pb.x - pa.x) * 180 / Math.PI;
      route.style.strokeDashoffset = String(1 - e);
      const [cx, cy] = turns;
      glyph.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${scale}) translate(${-cx} ${-cy})`);
      glyph.style.opacity = "1";
    };
    if (still) { place(1); return; }
    glyph.style.opacity = "0";
    let started = false;
    const run = () => {
      if (started) return; started = true;
      const t0 = performance.now();
      const step = (now) => { const k = clamp((now - t0) / dur); place(k); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    new IntersectionObserver((es, io) => es.forEach((e) => { if (e.isIntersecting) { run(); io.disconnect(); } }), { threshold: 0.6 }).observe(svg);
  };

  // Cats and the bridge draw themselves once.
  const once = (els, cls, th) => {
    if (still) { els.forEach((e) => e.classList.add(cls)); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add(cls); io.unobserve(e.target); } }), { threshold: th });
    els.forEach((e) => io.observe(e));
  };
  once([...document.querySelectorAll(".cat")], "go", 0.5);
  once([...document.querySelectorAll(".skyline")], "go", 0.3);
  once([...document.querySelectorAll(".say")], "hi", 0.9);
  document.querySelectorAll(".catfig").forEach((f) => f.addEventListener("click", () => f.classList.toggle("open")));

  // Three small diagrams for "What I care about". Each is driven by how far its paragraph has scrolled in.
  const prog = (el) => still ? 1 : ease(clamp((innerHeight * 0.88 - el.getBoundingClientRect().top) / (innerHeight * 0.42)));
  const goals = document.querySelector(".goals"), time = document.querySelector(".time"), craft = document.querySelector(".craft");
  const drawGoals = () => {
    if (!goals) return;
    const p = prog(goals), N = 80, X0 = 20, X1 = 520, Y = 70;
    const build = (sign) => {
      let d = "";
      for (let i = 0; i <= N; i++) {
        const s = i / N, blend = ease(clamp((s - 0.22 - (1 - p) * 0.95) / 0.32)), wave = Math.sin(s * 7 + (sign > 0 ? 0 : 2)) * 7 * (1 - blend);
        const y = Y + sign * 44 * (1 - blend) + wave * (1 - 0.6 * blend);
        d += `${i ? "L" : "M"}${(X0 + (X1 - X0) * s).toFixed(1)} ${y.toFixed(1)}`;
      }
      return d;
    };
    goals.querySelector(".gc").style.opacity = String(clamp((p - 0.1) / 0.25) * (1 - clamp((p - 0.7) / 0.25)));
    goals.querySelector(".gl").style.opacity = String(clamp((p - 0.2) / 0.25) * (1 - clamp((p - 0.6) / 0.2)));
    goals.querySelector(".ga").setAttribute("d", build(-1)); goals.querySelector(".gb").setAttribute("d", build(1));
    const dot = goals.querySelector(".gd"); dot.setAttribute("cx", X1 + 18); dot.setAttribute("cy", Y); dot.style.opacity = p > 0.97 ? "1" : "0";
  };
  const why = document.querySelector(".why");
  const drawWhy = () => {
    if (!why) return;
    const p = prog(why);
    why.querySelector(".ws").style.strokeDashoffset = String((1 - p).toFixed(3));
    why.querySelectorAll(".wq").forEach((t, i) => { t.style.opacity = p > (i + 0.4) / 5.6 ? "1" : "0"; });
    why.querySelector(".wr").style.opacity = p > 0.97 ? "1" : "0";
    why.querySelector(".wd").style.opacity = p > 0.97 ? "1" : "0";
  };
  const SQ = [[40, -16, -9], [140, 14, 11], [240, -10, 7], [340, 18, -12], [440, -6, 10]];
  const drawCraft = () => {
    if (!craft) return;
    const p = prog(craft), q = 1 - p;
    craft.querySelectorAll(".sq").forEach((g, i) => {
      const [x, dy, rot] = SQ[i], bx = x + 4 * 0, y = 104 - 58;
      g.setAttribute("transform", `translate(${(bx + 40 * q * (i % 2 ? 1 : -1)).toFixed(1)} ${(y + dy * q).toFixed(1)}) rotate(${(rot * q).toFixed(1)} 29 29)`);
    });
    craft.querySelector(".base").style.opacity = String(0.2 + 0.8 * p);
  };

  const upd = () => { paintLit(); drawTangle(); drawGoals(); drawWhy(); drawCraft(); };
  const kick = upd;
  addEventListener("scroll", kick, { passive: true }); addEventListener("resize", kick);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(kick);
  upd();
})();
