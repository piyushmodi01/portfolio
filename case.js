(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("static");
  window.addEventListener("message", (e) => {
    if (!e.data || typeof e.data.embedH !== "number") return;
    document.querySelectorAll("iframe.emb").forEach((f) => { if (f.contentWindow === e.source) f.style.height = Math.ceil(e.data.embedH) + "px"; });
  });
  const frames = [...document.querySelectorAll("iframe.emb")];
  const theme = () => document.documentElement.dataset.theme === "light" ? "light" : "dark";
  const sendTheme = (f) => { try { f.contentWindow.postMessage({ sgTheme: theme() }, "*"); } catch (e) {} };
  frames.forEach((f) => f.addEventListener("load", () => sendTheme(f)));
  frames.forEach(sendTheme);
  window.__sgModes = {};
  window.addEventListener("message", (e) => { if (e.data && e.data.sgMode) window.__sgModes[e.data.page] = e.data.sgMode; });
  window.addEventListener("message", (e) => { if (e.data && e.data.sgAsk) frames.forEach((f) => { if (f.contentWindow === e.source) sendTheme(f); }); });
  new MutationObserver(() => frames.forEach(sendTheme)).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const live = [...document.querySelectorAll("iframe.emb[data-play]")];
  if (live.length && window.IntersectionObserver) {
    const state = new Map();
    const tell = (f, on) => { state.set(f, on); try { f.contentWindow.postMessage({ sgPlay: on }, "*"); } catch (e) {} };
    const lio = new IntersectionObserver((es) => es.forEach((e) => tell(e.target, e.isIntersecting)), { threshold: 0.4 });
    live.forEach((f) => { lio.observe(f); f.addEventListener("load", () => { if (state.get(f)) tell(f, true); }); });
  }
  const pl = [...document.querySelectorAll(".pulse-line")];
  if (pl.length && window.IntersectionObserver) {
    const pio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); pio.unobserve(e.target); } }), { threshold: 0.5 });
    pl.forEach((l) => pio.observe(l));
  } else pl.forEach((l) => l.classList.add("in"));
  const les = [...document.querySelectorAll(".cs.lesson")];
  if (les.length && window.IntersectionObserver) {
    const lio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); lio.unobserve(e.target); } }), { threshold: 0.18 });
    les.forEach((l) => lio.observe(l));
  } else les.forEach((l) => l.classList.add("in"));
  const cups = [...document.querySelectorAll(".coffee")];
  if (cups.length && window.IntersectionObserver) {
    const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); cio.unobserve(e.target); } }), { threshold: 0.8 });
    cups.forEach((c) => cio.observe(c));
  } else cups.forEach((c) => c.classList.add("in"));
  const nums = [...document.querySelectorAll(".stats b[data-n]")];
  if (nums.length && !calm && window.IntersectionObserver) {
    nums.forEach((b) => { b.textContent = "0" + (b.dataset.s || ""); });
    const nio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      nio.unobserve(e.target);
      const b = e.target, to = +b.dataset.n, t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / 900); b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + (b.dataset.s || ""); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: 0.3 });
    nums.forEach((b) => nio.observe(b));
  }
  const vids = [...document.querySelectorAll(".fig video")];
  const warm = () => vids.forEach((v) => { v.preload = "auto"; });
  if (document.readyState === "complete") warm(); else window.addEventListener("load", warm, { once: true });
  vids.forEach((v) => {
    const fig = v.closest(".fig");
    if (!fig || v.readyState >= 3) return;
    fig.classList.add("vwait");
    v.addEventListener("canplay", () => fig.classList.remove("vwait"), { once: true });
  });
  if (calm || !window.IntersectionObserver) { vids.forEach((v) => { v.controls = true; }); return; }
  const kick = (v) => { if (v.dataset.vis && !v.dataset.held && v.paused) v.play().catch(() => {}); };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { v.dataset.vis = "1"; kick(v); } else { delete v.dataset.vis; v.pause(); }
  }), { threshold: 0.35 });
  vids.forEach((v) => {
    v.muted = true;
    ["loadeddata", "canplay", "canplaythrough"].forEach((ev) => v.addEventListener(ev, () => kick(v)));
    io.observe(v);
    const fig = v.closest(".fig");
    if (!fig) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "vpause"; b.setAttribute("aria-label", "Pause video");
    const sync = () => { b.classList.toggle("on", v.paused); b.setAttribute("aria-label", v.paused ? "Play video" : "Pause video"); };
    ["play", "pause"].forEach((ev) => v.addEventListener(ev, sync));
    sync();
    b.addEventListener("click", () => {
      if (v.paused) { delete v.dataset.held; v.play().catch(() => {}); } else { v.dataset.held = "1"; v.pause(); }
    });
    fig.appendChild(b);
  });
})();
