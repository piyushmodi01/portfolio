(() => {
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stat = root.classList.contains("static");

  const themeBtn = document.querySelector(".theme");
  const sync = () => {
    const light = root.dataset.theme === "light";
    themeBtn.setAttribute("aria-label", `Switch to ${light ? "dark" : "light"} theme`);
  };
  sync();
  themeBtn.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    const apply = () => { root.dataset.theme = next; try { localStorage.setItem("pm-theme", next); } catch (e) {} sync(); };
    if (calm || !document.startViewTransition) { apply(); return; }
    themeBtn.classList.remove("turn"); void themeBtn.offsetWidth; themeBtn.classList.add("turn");
    const r = themeBtn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 850, easing: "cubic-bezier(.6, .05, .15, 1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(() => {});
  });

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

  const clock = document.querySelector(".clock");
  const paintClock = () => {
    const t = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: clock.dataset.tz }).format(new Date());
    clock.textContent = `Sacramento, CA · ${t}`;
  };
  paintClock(); setInterval(paintClock, 20000);

  const copyBtn = document.querySelector(".copy"), label = copyBtn.querySelector(".copy-label");
  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email, was = label.textContent;
    try { await navigator.clipboard.writeText(email); label.textContent = "Copied"; } catch (e) { location.href = `mailto:${email}`; return; }
    setTimeout(() => (label.textContent = was), 1600);
  });

  const mark = document.querySelector(".mark");
  if (mark && !stat && !calm) {
    const draw = () => { mark.classList.remove("is-drawing"); void mark.offsetWidth; mark.classList.add("is-drawing"); };
    mark.addEventListener("animationend", (e) => { if (e.target.tagName.toLowerCase() === "circle") { mark.classList.add("done"); mark.classList.remove("is-drawing"); } });
    setTimeout(draw, 250); mark.addEventListener("pointerenter", () => { if (scrollY < 6) draw(); });
  }

  // The journey: a freeform line that moves with the page. A bright comet of ink marks where you are
  // in time; what you left behind fades up and away. A year counter runs backwards as you go.
  const stops = [...document.querySelectorAll(".stop")];
  const SVGNS = "http://www.w3.org/2000/svg";
  const rail = document.querySelector(".rail"), doc = rail.querySelector(".rail-doc"), svg = rail.querySelector(".rail-svg");
  const ticksEl = rail.querySelector(".ticks");
  const link = document.querySelector(".lcomet"), lbase = document.querySelector(".lbase"), logo = document.querySelector(".mark svg");
  const logoPath = logo.querySelector("path"), logoDot = logo.querySelector("circle");
  const ghost = logoPath.cloneNode(); ghost.setAttribute("class", "ghost"); ghost.removeAttribute("style"); logo.insertBefore(ghost, logoPath);
  const mk = (parent, cls, tag = "path") => { const p = document.createElementNS(SVGNS, tag); p.setAttribute("class", cls); parent.appendChild(p); return p; };
  svg.innerHTML = "";
  const detour = document.querySelector(".detour");
  const railSeg = () => ({ kind: "rail", base: mk(svg, "r-base"), inks: [mk(svg, "r-ink r1"), mk(svg, "r-ink r2"), mk(svg, "r-ink r3")] });
  const detourSeg = (kind) => ({ kind, base: mk(detour, "d-base"), inks: [mk(detour, "d-ink d1"), mk(detour, "d-ink d2"), mk(detour, "d-ink d3")], trail: mk(detour, "d-trail") });

  // Each detour is one stroke: lead-in from the gutter, the drawing, lead-out, and a return line beneath that rejoins the rail.
  const CAR_A = "C40 180 70 206 110 196 S150 192 160 190 A30 30 0 0 1 220 190 A24 24 0 0 1 172 190 A12 12 0 0 1 196 190 C186 180 150 184 124 176 C116 172 112 160 112 144 C110 120 124 100 160 86 C210 62 270 46 340 46 C402 46 444 72 470 100 C440 98 330 98 200 98 C176 96 176 78 204 68 C250 52 330 52 372 54 C414 56 440 76 458 98 C480 104 540 108 558 128 C570 140 568 168 548 180 C536 186 520 188 500 190 A30 30 0 0 0 440 190 A24 24 0 0 0 488 190 A12 12 0 0 0 464 190";
  const CAR_B = "C650 214 672 212 690 198 C740 205 740 245 670 248 C500 262 350 236 240 250 S120 240 0 252";
  const PLANE_A = "C40 146 90 92 160 110 L480 110 C468 102 452 102 440 102 L350 102 L290 28 L266 28 L310 102 L196 102 L156 66 L138 66 L160 110 L138 154 L156 154 L196 118 L310 118 L266 192 L290 192 L350 118 L440 118 C452 118 468 118 480 110";
  const PLANE_B = "C670 108 680 112 690 110 C740 118 740 205 670 208 C500 222 350 196 240 210 S120 200 0 212";
  const DET = [
    { id: "drive", sel: ".trace.car", ey: 196, xy: 252, DX: 180, DX0: 180, farX: 575, A: CAR_A, B: CAR_B, speed: [[150, 70], [168, 90], [184, 60]] },
    { id: "sjsu", sel: ".trace.plane", ey: 124, xy: 212, DX: 180, DX0: 180, farX: 485, A: PLANE_A, B: PLANE_B, speed: [[84, 60], [104, 90], [140, 70]] },
  ];
  const SIGN = "C22 30 32 54 28 68 C25 82 10 84 12 68 C14 52 28 16 46 16 C60 16 58 42 40 44 C32 45 34 37 46 37 C62 37 74 44 92 42 C112 40 120 30 148 32";

  const segs = [railSeg()];
  DET.forEach((d) => { d.seg = detourSeg("detour"); d.after = railSeg(); d.speedEl = mk(detour, "speed", "g"); segs.push(d.seg, d.after); });
  const signSeg = detourSeg("sign"); segs.push(signSeg);
  const signDot = mk(detour, "sign-dot", "circle");
  const probe = mk(detour, "d-probe"); probe.style.display = "none";
  let Ll = 100, sw = 3.8;
  // wheel pixels per pixel of beam while it draws, and wheel pixels the drive itself takes
  const PACE = 0.4, DRIVE = 260;
  const isPh = () => innerWidth <= 700;
  let ph = isPh();
  DET.forEach((d) => { d.tt = -1; d.dy = 0; d.dyShown = 0; d.HLs = 0; });
  const setT = (d, t) => {
    d.tt = t;
    d.dyShown = d.dy;
    const f = d.build(t).full;
    [d.seg.base, ...d.seg.inks, d.seg.trail].forEach((p) => p.setAttribute("d", f));
    d.speedEl.setAttribute("transform", `translate(${(t * d.DX * d.s).toFixed(1)} ${d.dy.toFixed(1)})`);
  };
  // Beam position along the detour for a wheel position inside the hold. Speed starts at the rail's own pace,
  // eases up to the drawing pace, dips while the drawing drives, and eases back down to the rail's pace at the exit.
  const headOf = (d, p) => {
    const x = Math.max(0, Math.min(1, p)) * d.n, i = Math.min(d.n - 1, Math.floor(x));
    return d.tab[i] + (d.tab[i + 1] - d.tab[i]) * (x - i);
  };
  const buildTab = (d) => {
    const n = 240, st = d.HL / n, S = 1 / PACE, R = 140, sd = d.Wd > 0 ? (d.u2 - d.u1) / d.Wd : S;
    const f1 = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const prof = (w, wa) => {
      let v = S;
      if (w < R) v = d.sIn + (S - d.sIn) * f1(w / R);
      if (w > d.HL - R) v = d.sOut + (S - d.sOut) * f1((d.HL - w) / R);
      if (wa !== null && d.Wd > 0) v += (sd - v) * f1((w - wa + 40) / 80) * (1 - f1((w - wa - d.Wd + 40) / 80));
      return v;
    };
    const integ = (wa) => { const t = [0]; for (let i = 1; i <= n; i++) t[i] = t[i - 1] + prof((i - 0.5) * st, wa) * st; return t; };
    let t = integ(null), wa = 0;
    while (wa < d.HL && t[Math.round(wa / st)] < d.u1) wa += st;
    t = integ(wa);
    const k = d.len0 / t[n];
    d.tab = t.map((v) => v * k); d.n = n;
  };
  const yearnow = document.querySelector(".yearnow");
  const years = [2026, ...stops.map((s) => parseInt(s.querySelector(".yr").textContent, 10))];
  const ticks = stops.map((s) => {
    const a = document.createElement("a");
    a.className = "tick"; a.href = `#${s.id}`;
    a.innerHTML = `<i></i><span>${s.querySelector(".yr").textContent}</span>`;
    a.setAttribute("aria-label", `${s.querySelector("h2").firstChild.textContent.trim()}, ${s.querySelector(".yr").textContent}`);
    ticksEl.appendChild(a);
    return a;
  });
  let T = 122, W = 64, cH = 600, centers = [], nodes = [], anchors = [], sy = scrollY, fp = 0, fpTarget = 0, lastT = 0, Lc = 1, raf = 0;

  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const docPos = (el) => { let x = 0, y = 0, e = el; while (e) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
  const catmull = (pts) => {
    let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += ` C${(p1.x + (p2.x - p0.x) / 6).toFixed(1)} ${(p1.y + (p2.y - p0.y) / 6).toFixed(1)} ${(p2.x - (p3.x - p1.x) / 6).toFixed(1)} ${(p2.y - (p3.y - p1.y) / 6).toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  };
  const mapUnits = (src, x0, y0, s) => src.replace(/([CSLA])([^CSLA]*)/g, (m, c, args) => {
    const n = args.trim().split(/\s+/).map(Number);
    if (c === "A") return `A${n[0] * s} ${n[1] * s} ${n[2]} ${n[3]} ${n[4]} ${(x0 + n[5] * s).toFixed(1)} ${(y0 + n[6] * s).toFixed(1)}`;
    return c + n.map((v, i) => (i % 2 ? y0 + v * s : x0 + v * s).toFixed(1)).join(" ");
  });
  const sample = (path) => { const out = [], L = path.getTotalLength(); for (let q = 0; q <= L; q += 6) out.push([path.getPointAtLength(q).y, q]); return out; };
  const sOf = (arr, y) => { let lo = 0, hi = arr.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m][0] < y) lo = m + 1; else hi = m; } return arr[lo] ? arr[lo][1] : 0; };

  let relayout = 0;
  function layout() {
    ph = isPh();
    root.classList.add("measure");
    const rr = rail.getBoundingClientRect();
    T = parseFloat(getComputedStyle(root).getPropertyValue("--railtop")) || 122; W = rr.width; cH = rr.height - T;
    doc.style.height = "0px"; detour.style.height = "0px";
    const docH = document.documentElement.scrollHeight;
    doc.style.height = `${docH}px`; detour.style.height = `${docH}px`; detour.setAttribute("viewBox", `0 0 ${document.documentElement.clientWidth} ${docH}`);
    centers = stops.map((s) => { const p = docPos(s); return p.y + p.h / 2; });
    const mid = W / 2, X = (i) => 4 + rnd(i) * (W - 8);
    nodes = centers.map((y, i) => ({ x: 6 + rnd(i + 3) * (W - 12), y }));
    // geometry of every detour box
    DET.forEach((d) => {
      const i = stops.findIndex((s) => s.id === d.id), cp = docPos(document.querySelector(d.sel));
      d.i = i; d.cp = cp; d.s = cp.w / 640; d.x0 = cp.x; d.y0 = cp.y; d.sE = cp.y - 0.74 * innerHeight; d.sX = cp.y + cp.h - 0.2 * innerHeight;
      const room = (document.documentElement.clientWidth - 16 - (cp.x + d.farX * d.s)) / d.s;
      d.DX = ph ? (room < 40 ? 0 : Math.min(d.DX0, room)) : d.DX0;
      d.hold = document.querySelector(d.sel).parentElement; d.hp = docPos(d.hold);
      d.stick = Math.max(110, (innerHeight - d.hp.h) / 2);
      d.hold.style.setProperty("--stick", `${d.stick.toFixed(0)}px`);
      d.DEX = rr.left + nodes[i].x; d.DEY = cp.y + d.ey * d.s; d.DXX = rr.left + mid; d.exitY0 = cp.y + d.xy * d.s; d.exitY = d.exitY0 + d.HLs;
      nodes[i].y = d.DEY;
    });
    const lists = []; let cur = [{ x: mid, y: T }], prev = T, n = 0;
    nodes.forEach((nd, i) => {
      const id = stops[i].id, det = DET.find((d) => d.id === id);
      const prevId = i ? stops[i - 1].id : "";
      if (!(DET.some((d) => d.id === prevId) && id === "mathworks")) for (let y = prev + 190; y < nd.y - 120; y += 190 + rnd(n * 3) * 90) cur.push({ x: X(++n), y: y + (rnd(n + 40) - 0.5) * 50 });
      cur.push({ x: nd.x, y: nd.y });
      if (det) { lists.push(cur); cur = [{ x: mid, y: det.exitY }]; prev = det.exitY; return; }
      if (id === "deloitte") {
        const cx = Math.max(24, Math.min(W - 24, nd.x));
        for (let t = 0.25; t <= 3.01; t += 0.25) { const r = 22 * (1 - t / 3.5), th = t * Math.PI * 2; cur.push({ x: cx + r * Math.cos(th), y: nd.y + 4 + t * 22 + r * Math.sin(th) * 0.9 }); }
        prev = nd.y + 4 + 3 * 22 + 12;
      } else prev = nd.y;
    });
    lists.push(cur);
    // rail segments
    const railSegs = [segs[0], DET[0].after, DET[1].after];
    railSegs.forEach((g, k) => { const d = catmull(lists[k]); g.base.setAttribute("d", d); g.inks.forEach((p) => p.setAttribute("d", d)); g.len = g.base.getTotalLength(); });
    // detour segments: the drawing drives DX to the right once the beam has traced it, then the beam carries on
    DET.forEach((d) => {
      d.build = (t, dy = d.dy) => {
        const xt = d.x0 + t * d.DX * d.s, sxx = xt - d.DEX, ey = d.DEY + dy, y0 = d.y0 + dy;
        const drop = dy > 0 ? `L${d.DEX.toFixed(1)} ${ey.toFixed(1)} ` : "";
        const pre = `M${d.DEX.toFixed(1)} ${d.DEY.toFixed(1)} ${drop}C${(d.DEX + sxx * 0.4).toFixed(1)} ${(ey + 12).toFixed(1)} ${(d.DEX + sxx * 0.7).toFixed(1)} ${(ey - 12).toFixed(1)} ${xt.toFixed(1)} ${ey.toFixed(1)}`;
        const car = `${pre} ${mapUnits(d.A, xt, y0, d.s)}`;
        const out = `C${(d.x0 - (d.x0 - d.DXX) * 0.4).toFixed(1)} ${(d.exitY + 10).toFixed(1)} ${(d.DXX + (d.x0 - d.DXX) * 0.3).toFixed(1)} ${(d.exitY - 10).toFixed(1)} ${d.DXX.toFixed(1)} ${d.exitY.toFixed(1)}`;
        return { car, full: `${car} ${mapUnits(d.B, d.x0, y0, d.s)} ${out}` };
      };
      d.exitY = d.exitY0;
      probe.setAttribute("d", d.build(0, 0).car); d.u1 = probe.getTotalLength();
      probe.setAttribute("d", d.build(1, 0).car); d.u2 = probe.getTotalLength();
      probe.setAttribute("d", d.build(1, 0).full); d.len0 = probe.getTotalLength();
      d.seg.len = d.len0;
      d.Wd = d.DX > 0 ? DRIVE * d.DX / d.DX0 : 0;
      d.W1 = d.u1 * PACE; d.W3 = (d.len0 - d.u2) * PACE; d.HL = d.W1 + d.Wd + d.W3;
      d.HLs = ph ? d.HL : 0; d.exitY = d.exitY0 + d.HLs; d.seg.len = d.len0 + d.HLs;
      d.dy = 0;
      const held = ph ? d.HL : 0;
      if (Math.abs((d.held || 0) - held) > 0.5) { d.held = held; document.getElementById(d.id).style.setProperty("--hold", `${held.toFixed(0)}px`); relayout++; }
      setT(d, d.tt < 0 ? 0 : d.tt);
      d.speedEl.innerHTML = d.speed.map(([yy, len]) => `<line x1="${(d.x0 + 24 * d.s).toFixed(1)}" y1="${(d.y0 + yy * d.s).toFixed(1)}" x2="${(d.x0 + (24 + len) * d.s).toFixed(1)}" y2="${(d.y0 + yy * d.s).toFixed(1)}"/>`).join("");
    });
    // the big P at the end
    const si = stops.findIndex((s) => s.id === "start"), sp = docPos(document.querySelector(".sign")), k = sp.w / 172;
    const SX = rr.left + nodes[si].x, SY = nodes[si].y, px = sp.x + 12 * k, py = sp.y + 14 * k;
    const dE = `M${SX.toFixed(1)} ${SY.toFixed(1)} C${(SX + 40).toFixed(1)} ${(SY + 40).toFixed(1)} ${(px - 14).toFixed(1)} ${(py - 90).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)} ${mapUnits(SIGN, sp.x, sp.y, k)}`;
    signSeg.base.setAttribute("d", dE); signSeg.inks.forEach((p) => p.setAttribute("d", dE)); signSeg.trail.setAttribute("d", dE); signSeg.len = signSeg.base.getTotalLength();
    signDot.setAttribute("cx", (sp.x + 160 * k).toFixed(1)); signDot.setAttribute("cy", (sp.y + 33 * k).toFixed(1)); signDot.setAttribute("r", (4.8 * k).toFixed(1));
    // offsets along the whole route
    let off = 0; segs.forEach((g) => { g.off = off; off += g.len; });
    const total = off;
    const samples = railSegs.map((g) => sample(g.base));
    const F = T + cH * 0.52;
    anchors = [[F, 0]];
    nodes.forEach((nd, i) => {
      const det = DET.find((d) => d.i === i);
      if (det) {
        det.H = ph ? det.hp.y - det.stick : det.cp.y + det.cp.h - innerHeight * 0.92;
        const a0 = ph ? 0 : -2, a1 = ph ? det.HL : 2;
        anchors.push([det.H + a0 + F, det.seg.off], [det.H + a1 + F, det.seg.off + det.seg.len]);
        return;
      }
      // which rail segment holds this node
      let k2 = 0; DET.forEach((d, q) => { if (i > d.i) k2 = q + 1; });
      anchors.push([centers[i], railSegs[k2].off + sOf(samples[k2], nd.y)]);
    });
    anchors.push([docH - innerHeight + F - 80, total]);
    anchors.sort((p, q) => p[0] - q[0]);
    DET.forEach((d) => {
      const a0 = ph ? 0 : -2, a1 = ph ? d.HL : 2;
      d.sIn = Math.max(0.3, (d.seg.off - routePos(d.H + a0 + F - 80)) / 78);
      d.sOut = Math.max(0.3, (routePos(d.H + a1 + F + 80) - (d.seg.off + d.seg.len)) / 78);
      buildTab(d);
    });
    DET.forEach((d) => { if (ph) { d.prog = d.dprog = Math.max(0, Math.min(1, (scrollY - d.H) / d.HL)); } else if (d.prog === undefined) { d.prog = scrollY > d.H + 2 ? 1 : 0; d.dprog = d.prog; } });
    ticks.forEach((t, i) => { t.style.left = `${nodes[i].x.toFixed(1)}px`; t.style.top = `${nodes[i].y.toFixed(1)}px`; });
    const lr = logo.getBoundingClientRect(), tx = lr.left + lr.width * (148 / 172), ty = lr.top + lr.height * (32 / 96);
    const rx = rr.left + mid, ry = T;
    const cd = `M${tx.toFixed(1)} ${ty.toFixed(1)} C${(tx + 70).toFixed(1)} ${(ty + 6).toFixed(1)} ${(rx + 10).toFixed(1)} ${(ry - 70).toFixed(1)} ${rx.toFixed(1)} ${ry.toFixed(1)}`;
    link.setAttribute("d", cd); lbase.setAttribute("d", cd); Lc = link.getTotalLength();
    Ll = logoPath.getTotalLength() * (lr.width / 172); sw = 7.5 * lr.width / 172;
    link.style.strokeWidth = String(sw);
    segs.forEach((g) => { g.inks[2].style.strokeWidth = String(sw); });
    resync();
    measure();
    root.classList.remove("measure");
    if (relayout) { relayout = 0; layout(); }
  }
  const routePos = (fy) => {
    if (fy <= anchors[0][0]) return anchors[0][1];
    for (let i = 1; i < anchors.length; i++) {
      if (fy <= anchors[i][0]) { const [a0, r0] = anchors[i - 1], [a1, r1] = anchors[i]; return r0 + (r1 - r0) * (fy - a0) / Math.max(1, a1 - a0); }
    }
    return anchors[anchors.length - 1][1];
  };
  let flown = false, lockUntil = 0, lastSf = 0, resync = () => {}, owns = () => false;
  function measure() { fpTarget = scrollY > 6 || flown ? 1 : 0; }

  function render() {
    
    doc.style.transform = `translate3d(0, ${(-scrollY).toFixed(1)}px, 0)`;
    const fy = sy + T + cH * 0.52;
    let sf = routePos(fy);
    DET.forEach((d) => { d.dy = ph ? d.dprog * d.HL : 0; });
    const hd = ph ? null : DET.find((d) => Math.abs(sy - d.H) <= 3);
    if (hd) sf = hd.seg.off + headOf(hd, hd.dprog);
    else {
      const dd = DET.find((d) => d.dprog > 0 && d.dprog < 1);
      if (dd) sf = ph ? dd.seg.off + dd.dy + headOf(dd, dd.dprog) : Math.max(sf, dd.seg.off + headOf(dd, dd.dprog));
    }
    lastSf = sf;
    const e = fp < 0.5 ? 2 * fp * fp : 1 - Math.pow(-2 * fp + 2, 2) / 2;
    const h = Ll + e * (Lc + Math.max(sf, Ll * 1.1));
    // The logo's own stroke is the traveller: it unwinds from the logo, runs the connector and becomes the comet.
    const n0 = Math.max(0, Math.min(Ll, h - Ll)) / Ll, n1 = Math.max(0, Math.min(Ll, h)) / Ll;
    logoPath.style.strokeDasharray = `${Math.max(0.0001, n1 - n0)} 3`;
    logoPath.style.strokeDashoffset = String(-n0);
    logoPath.style.opacity = n1 - n0 > 0.002 ? "1" : "0";
    logoDot.style.opacity = String(1 - Math.max(0, Math.min(1, (h - Ll) / 24)));
    ghost.style.opacity = String(Math.min(1, fp * 5) * 0.28);
    const cs = Math.max(0, Math.min(Lc, h - 2 * Ll)), ce = Math.max(0, Math.min(Lc, h - Ll));
    link.style.strokeDasharray = `${Math.max(0.0001, ce - cs)} ${Lc * 3}`;
    link.style.strokeDashoffset = String(-cs);
    link.style.opacity = ce - cs > 0.5 ? "1" : "0";
    lbase.style.opacity = String(Math.min(1, fp * 4) * 0.2 * Math.max(0, Math.min(1, 1 - (scrollY - 150) / 260)));
    const hr = h - Ll - Lc;
    segs.forEach((g) => {
      const local = hr - g.off;
      g.inks.forEach((p, n) => {
        const L = [520, 250, Ll][n];
        p.style.strokeDasharray = `${L} ${g.len * 3 + L}`;
        p.style.strokeDashoffset = String(-(local - L));
        p.style.opacity = local > 0 && local - L < g.len ? "" : "0";
      });
      if (g.kind === "detour") {
        const d = DET.find((q) => q.seg === g);
        const dy = d.dy, t = Math.max(0, Math.min(1, (local - dy - d.u1) / (d.u2 - d.u1)));
        if (Math.abs(t - d.tt) > 0.0005 || (t !== d.tt && (t === 0 || t === 1)) || Math.abs(dy - d.dyShown) > 0.4) setT(d, t);
        const lit = local > 0 ? Math.max(0, Math.min(1, 1 - (local - dy - d.u2) / 320)) : 0;
        g.trail.style.strokeDasharray = `${Math.max(0.0001, Math.min(dy + d.u1 + t * (d.u2 - d.u1), local))} ${g.len * 3 + dy}`;
        g.trail.style.opacity = String(lit);
        const on = local > d.u1 + dy - 10 && local < d.u2 + dy + 1500;
        if (on !== d.on) { d.on = on; d.speedEl.classList.toggle("go", on); }
      } else if (g.kind === "sign") {
        g.trail.style.strokeDasharray = `${Math.max(0.0001, Math.min(g.len, local))} ${g.len * 3}`;
        g.trail.style.opacity = local > 0 ? "1" : "0";
        signDot.style.opacity = local >= g.len - 2 ? "1" : "0";
      }
    });
    let k = 0;
    for (let i = 0; i < centers.length; i++) if (fy >= centers[i] - 40) k = i;
    ticks.forEach((t, i) => { t.classList.toggle("passed", i < k); t.classList.toggle("here", i === k); });
    stops.forEach((s, i) => s.classList.toggle("here", i === k));
    const sc = sy + innerHeight * 0.5;
    let yv = years[0];
    if (sc > centers[0]) {
      let i = 0; while (i < centers.length - 1 && sc > centers[i + 1]) i++;
      const t = i === centers.length - 1 ? 1 : Math.max(0, Math.min(1, (sc - centers[i]) / (centers[i + 1] - centers[i])));
      yv = i === centers.length - 1 ? years[years.length - 1] : years[i + 1] + (years[i + 2] - years[i + 1]) * t;
    } else {
      yv = years[0] + (years[1] - years[0]) * Math.max(0, Math.min(1, sc / centers[0]));
    }
    yearnow.textContent = String(Math.round(yv));
    yearnow.style.bottom = `${Math.max(24, innerHeight - document.querySelector("footer.foot").getBoundingClientRect().top + 16)}px`;
    const vh = innerHeight;
    stops.forEach((s) => {
      const b = s.getBoundingClientRect();
      s.style.setProperty("--fill", stat ? 1 : Math.max(0, Math.min(1, (vh * 0.7 - b.top) / (vh * 0.3))).toFixed(3));
    });
  }
  function loop(now) {
    raf = 0;
    const dt = lastT ? Math.min(64, now - lastT) : 16; lastT = now;
    sy += (scrollY - sy) * (owns() || ph ? 1 : 0.3);
    if (ph) DET.forEach((d) => { d.prog = Math.max(0, Math.min(1, (scrollY - d.H) / d.HL)); });
    if (Math.abs(scrollY - sy) < 0.3) sy = scrollY;
    DET.forEach((d) => { d.dprog += (d.prog - d.dprog) * (owns() || ph ? 1 : 0.25); if (Math.abs(d.prog - d.dprog) < 0.001) d.dprog = d.prog; });
    if (fp !== fpTarget) { fp += Math.sign(fpTarget - fp) * dt / 1500; if (Math.abs(fpTarget - fp) < dt / 1500) { fp = fpTarget; if (fp === 1) lockUntil = now + 350; } }
    render();
    if (sy !== scrollY || fp !== fpTarget || DET.some((d) => d.dprog !== d.prog)) raf = requestAnimationFrame(loop); else lastT = 0;
  }
  const kick = () => { measure(); if (!raf) raf = requestAnimationFrame(loop); };
  let prevY = scrollY;
  addEventListener("scroll", () => {
    if (scrollY <= 6 && prevY > 6) flown = false;
    prevY = scrollY;
    kick();
  }, { passive: true });
  if (!stat && !calm) {
    // On the first move down the page holds still until the stroke has left the logo and joined the path.
    const intent = () => { if (scrollY <= 6 && !flown) { flown = true; lockUntil = 0; kick(); } };
    const locked = () => flown && scrollY <= 6 && (fp < 1 || performance.now() < lockUntil);
    // A little smoothing on top of the wheel, not full control: the page eases toward where the wheel asked it to go.
    let target = scrollY, cur = scrollY, lastSet = scrollY, smoothRaf = 0;
    const maxY = () => document.documentElement.scrollHeight - innerHeight;
    // One virtual scroll axis: at each drawing the page holds while the wheel keeps running the beam through it.
    const hv = (i) => DET[i].H + DET.slice(0, i).reduce((q, d) => q + d.HL, 0);
    const progsAt = (v) => DET.map((d, i) => Math.max(0, Math.min(1, (v - hv(i)) / d.HL)));
    const yOf = (v) => v - progsAt(v).reduce((q, p, i) => q + p * DET[i].HL, 0);
    const maxV = () => maxY() + DET.reduce((q, d) => q + d.HL, 0);
    const vNow = () => {
      let v = scrollY;
      DET.forEach((d) => { if (scrollY > d.H + 2) v += d.HL; else if (Math.abs(scrollY - d.H) <= 2) v += d.prog * d.HL; });
      return v;
    };
    resync = () => { if (ph) return; target = cur = vNow(); const ps = progsAt(cur); DET.forEach((d, i) => { d.prog = ps[i]; }); lastSet = scrollY; };
    const stepSmooth = () => {
      smoothRaf = 0;
      const diff = target - cur;
      cur = Math.abs(diff) <= 0.5 ? target : cur + Math.sign(diff) * Math.min(Math.abs(diff), Math.max(0.8, Math.abs(diff) * 0.11));
      const ps = progsAt(cur); DET.forEach((d, i) => { d.prog = ps[i]; });
      scrollTo({ top: yOf(cur), behavior: "instant" });
      lastSet = scrollY;
      kick();
      if (cur !== target) smoothRaf = requestAnimationFrame(stepSmooth);
    };
    owns = () => Math.abs(scrollY - lastSet) <= 2;
    const push = (dy) => { target = Math.max(0, Math.min(maxV(), target + dy)); kick(); };
    addEventListener("scroll", () => { if (Math.abs(scrollY - lastSet) > 2) resync(); }, { passive: true });
    if (!ph) addEventListener("wheel", (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (e.deltaY > 0) intent();
      e.preventDefault();
      if (locked()) return;
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      push(dy);
      if (!smoothRaf) smoothRaf = requestAnimationFrame(stepSmooth);
    }, { passive: false });
    addEventListener("touchstart", intent, { passive: true });
    addEventListener("touchmove", (e) => { if (locked()) e.preventDefault(); }, { passive: false });
    addEventListener("keydown", (e) => {
      if (["ArrowDown", "PageDown", " ", "End"].includes(e.key)) intent();
      if (ph) return;
      if (locked() && ["ArrowDown", "PageDown", " ", "End"].includes(e.key)) e.preventDefault();
      const step = { ArrowDown: 80, ArrowUp: -80, PageDown: innerHeight * 0.85, PageUp: -innerHeight * 0.85 }[e.key];
      if (step && !locked() && !e.metaKey && !e.altKey && !e.ctrlKey) { e.preventDefault(); push(step); if (!smoothRaf) smoothRaf = requestAnimationFrame(stepSmooth); }
    });
  }
  let lastW = innerWidth;
  addEventListener("resize", () => { if (isPh() && ph && innerWidth === lastW) return; lastW = innerWidth; layout(); });
  if (window.ResizeObserver) { let ro = 0; new ResizeObserver(() => { clearTimeout(ro); ro = setTimeout(layout, 120); }).observe(document.body); }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(layout);
  layout(); render();

  if (!stat) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add("in"); }), { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    stops.forEach((s) => io.observe(s));
  }
  document.documentElement.style.scrollBehavior = calm ? "auto" : "smooth";

  // Download button: the letters roll on hover (built here so the markup stays plain text without script).
  const heroLab = document.querySelector(".dl-hero .lab");
  if (heroLab) {
    const text = heroLab.textContent; heroLab.setAttribute("aria-label", text); heroLab.textContent = "";
    [...text].forEach((c, i) => {
      const s = document.createElement("span"); s.className = "ch"; s.setAttribute("aria-hidden", "true");
      const t = document.createElement("i"); t.textContent = c === " " ? "\u00a0" : c; t.dataset.c = t.textContent; t.style.setProperty("--i", i);
      s.appendChild(t); heroLab.appendChild(s);
    });
  }

  // Title: the letters light up under the cursor like the home headline, and a hairline draws code into a system.
  const introEl = document.querySelector(".intro");
  if (introEl && !stat && !calm) {
    const h1 = introEl.querySelector("h1"), sub = introEl.querySelector(".sub");
    const KEY = new Set(["code", "systems."]);
    const tchars = [];
    const split = (el, keys) => {
      const text = el.textContent.trim(); el.setAttribute("aria-label", text); el.textContent = "";
      const words = text.split(" ");
      words.forEach((w, i) => {
        const wd = document.createElement("span"); wd.className = "wd" + (keys && KEY.has(w) ? " k" : ""); wd.setAttribute("aria-hidden", "true");
        [...w].forEach((ch) => { const c = document.createElement("span"); c.className = "c"; c.textContent = ch; wd.appendChild(c); tchars.push({ el: c, x: 0, y: 0, e: 0, shown: 0 }); });
        el.appendChild(wd);
        if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
      });
    };
    split(h1, true); split(sub, false);

    const dg = document.createElementNS(SVGNS, "svg"); dg.setAttribute("class", "tdiag"); dg.setAttribute("aria-hidden", "true"); h1.appendChild(dg);
    let dgOk = false, dgTimer = 0;
    const drawDiagram = () => {
      dg.innerHTML = ""; dgOk = false;
      const hb = h1.getBoundingClientRect(), ib = introEl.getBoundingClientRect(), rows = [];
      h1.querySelectorAll(".wd").forEach((w) => {
        const r = w.getBoundingClientRect(), row = rows.find((q) => Math.abs(q.top - r.top) < 8);
        if (row) row.right = Math.max(row.right, r.right); else rows.push({ top: r.top, mid: r.top + r.height / 2, right: r.right, h: r.height });
      });
      if (innerWidth <= 700 || rows.length < 2) return;
      const A = rows[0], Z = rows[rows.length - 1], u = A.h * 0.17;
      const x1 = A.right - hb.left + 34, y1 = A.mid - hb.top - 2, p0x = x1 + 5.2 * u;
      const x2 = Math.max(Z.right - hb.left + 70, p0x + 40), y2 = Z.mid - hb.top;
      if (ib.right - hb.left - (x2 + 13 * u) < 24 || ib.right - hb.left - p0x < 24) return;
      const mkp = (d, delay) => { const p = document.createElementNS(SVGNS, "path"); p.setAttribute("pathLength", "1"); p.setAttribute("d", d); p.style.setProperty("--d", delay); dg.appendChild(p); };
      const N = [[0, 0], [5 * u, -1.3 * u], [9.5 * u, 0.8 * u], [13 * u, -0.6 * u]].map(([dx, dy]) => [x2 + dx, y2 + dy]);
      const f = (n) => n.toFixed(1);
      mkp(`M${f(x1 + u)} ${f(y1 - u)} L${f(x1)} ${f(y1)} L${f(x1 + u)} ${f(y1 + u)}`, 0);
      mkp(`M${f(x1 + 2.1 * u)} ${f(y1 + 1.1 * u)} L${f(x1 + 3.1 * u)} ${f(y1 - 1.1 * u)}`, 120);
      mkp(`M${f(x1 + 4.2 * u)} ${f(y1 - u)} L${f(p0x)} ${f(y1)} L${f(x1 + 4.2 * u)} ${f(y1 + u)}`, 240);
      mkp(`M${f(p0x)} ${f(y1)} C${f(p0x + 110)} ${f(y1)} ${f(N[0][0])} ${f(y1 + 10)} ${f(N[0][0])} ${f(N[0][1])}`, 380);
      mkp(`M${f(N[0][0])} ${f(N[0][1])} L${f(N[1][0])} ${f(N[1][1])} L${f(N[2][0])} ${f(N[2][1])} L${f(N[3][0])} ${f(N[3][1])}`, 1000);
      mkp(`M${f(N[0][0])} ${f(N[0][1])} L${f(N[2][0])} ${f(N[2][1])}`, 1350);
      N.forEach(([cx, cy], i) => { const c = document.createElementNS(SVGNS, "circle"); c.setAttribute("cx", f(cx)); c.setAttribute("cy", f(cy)); c.setAttribute("r", "4.2"); c.style.setProperty("--d", 1000 + i * 180); dg.appendChild(c); });
      dgOk = true;
    };
    const showDiagram = (ms) => { if (!dgOk) return; dg.classList.add("on"); clearTimeout(dgTimer); if (ms) dgTimer = setTimeout(() => dg.classList.remove("on"), ms); };
    h1.addEventListener("pointerenter", () => { clearTimeout(dgTimer); showDiagram(0); });
    h1.addEventListener("pointerleave", () => { clearTimeout(dgTimer); dgTimer = setTimeout(() => dg.classList.remove("on"), 900); });

    let tp = null, tscript = null, tsoft = { x: 0, y: 0 }, ta = 0, traf = 0, tlast = 0;
    const tmeasure = () => {
      for (const c of tchars) { const r = c.el.getBoundingClientRect(); c.x = r.left + scrollX + r.width / 2; c.y = r.top + scrollY + r.height * 0.55; }
      drawDiagram();
    };
    const brush = () => Math.max(80, Math.min(innerWidth * 0.075, 150));
    const tframe = (dt) => {
      const src = tscript ? tscript.pt : tp;
      let active = !!src;
      const R = brush(), decay = Math.pow(0.9, dt / 100);
      for (const c of tchars) {
        let target = 0;
        if (src) { const d = Math.hypot(c.x - src.x, (c.y - src.y) * 0.85) / R; target = Math.exp(-d * d); }
        c.e = Math.max(c.e * decay, target);
        if (c.e < 0.004) c.e = 0;
        if (Math.abs(c.e - c.shown) > 0.004) { c.el.style.setProperty("--e", c.e.toFixed(3)); c.shown = c.e; }
        if (c.e > 0) active = true;
      }
      return active;
    };
    const tloop = (now) => {
      traf = 0;
      const dt = Math.min(64, now - (tlast || now - 16)); tlast = now;
      if (tscript) { const k = Math.min(1, (now - tscript.t0) / tscript.dur); tscript.pt = tscript.at(k); if (k >= 1) tscript = null; }
      if (tframe(dt)) traf = requestAnimationFrame(tloop); else tlast = 0;
    };
    const tkick = () => { if (!traf) traf = requestAnimationFrame(tloop); };
    introEl.addEventListener("pointermove", (e) => { tscript = null; tp = { x: e.pageX, y: e.pageY }; tkick(); });
    introEl.addEventListener("pointerleave", () => { tp = null; tkick(); });
    addEventListener("resize", () => { clearTimeout(tmeasure.t); tmeasure.t = setTimeout(tmeasure, 120); });
    // On load the light paints one slow pass through the headline and the line under it, then the diagram draws itself once.
    const tintro = () => {
      const xs = tchars.map((c) => c.x), x0 = Math.min(...xs) - 60, x1 = Math.max(...xs) + 60;
      const hy = h1.getBoundingClientRect().top + scrollY, hy1 = hy + h1.offsetHeight * 0.5, sy2 = sub.getBoundingClientRect().top + scrollY + sub.offsetHeight / 2;
      tscript = { t0: performance.now(), dur: 3000, pt: { x: x0, y: hy1 }, at: (k) => {
        const e = k * k * (3 - 2 * k), row = e < 0.62 ? 0 : 1, f = row ? (e - 0.62) / 0.38 : e / 0.62;
        return { x: x0 + (x1 - x0) * f, y: (row ? sy2 : hy1) + Math.sin(f * Math.PI) * 6 };
      } };
      tkick();
      setTimeout(() => showDiagram(2600), 900);
    };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { tmeasure(); setTimeout(tintro, 900); });
  }

  // "Back to now": the page leaves slowly and gathers speed on the way up.
  const totop = document.querySelector(".totop");
  if (totop) totop.addEventListener("click", (e) => {
    e.preventDefault();
    const y0 = scrollY;
    if (calm || stat || y0 < 4) { scrollTo({ top: 0, behavior: "instant" }); return; }
    const dur = Math.max(900, Math.min(2600, y0 * 0.42)), t0 = performance.now();
    let stop = false;
    const cancel = () => { stop = true; };
    ["wheel", "touchstart", "keydown"].forEach((n) => addEventListener(n, cancel, { once: true, passive: true }));
    const tick = (now) => {
      if (stop) return;
      const q = Math.min(1, (now - t0) / dur), e2 = Math.pow(q, 2.3);
      scrollTo({ top: Math.round(y0 * (1 - e2)), behavior: "instant" });
      if (q < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

})();
