(function () {
  var S = window.Singularity, root = document.documentElement, body = document.body;
  var home = document.getElementById("hero"), app = document.getElementById("app"), view = document.getElementById("view");
  var tree = app.querySelector(".sg-sidenav__tree"), side = app.querySelector(".sg-sidenav"), cur = "", shown = false, first = true, token = 0;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function later(fn, ms) { if (still) fn(); else setTimeout(fn, ms); }
  function store(k, v) { try { localStorage.setItem("sg-" + k, v); } catch (e) {} }
  var PAGES = { "introduction": 1, "build-with-ai": 1, "what-changed": 1 }, LEVELS = { atoms: 1, molecules: 1, organisms: 1 };
  function parse() {
    var h = location.hash;
    if (h.indexOf("#/") !== 0) return { route: "", sec: "" };
    var s = h.slice(2).split("/").filter(Boolean);
    if (!s.length) return { route: "", sec: "" };
    if (PAGES[s[0]]) return { route: s[0], sec: s[1] || "" };
    if (s[0] === "foundations") return s[1] ? { route: "foundations/" + s[1], sec: s[2] || "" } : { route: "foundations/type", sec: "", redirect: true };
    if (s[0] === "components" && (!s[1] || LEVELS[s[1]])) return { route: "components", sec: s[1] || "" };
    if ((s[0] === "components" || s[0] === "standards") && s[1]) return { route: s[0] + "/" + s[1], sec: s[2] || "" };
    return { route: "", sec: "", bad: true };
  }
  function mark(route) {
    S.$$("[aria-current='page']", side).forEach(function (a) { a.removeAttribute("aria-current"); });
    var a = side.querySelector("[data-route='" + route + "']");
    if (!a) return;
    a.setAttribute("aria-current", "page");
    var g = a.closest("details"); if (g) g.open = true;
    var lab = side.querySelector(".sg-sidenav__current"); if (lab) lab.textContent = a.textContent;
    if (tree.scrollHeight > tree.clientHeight) tree.scrollTo({ top: Math.max(0, a.getBoundingClientRect().top - tree.getBoundingClientRect().top + tree.scrollTop - tree.clientHeight / 2), behavior: shown && !still ? "smooth" : "auto" });
  }
  function runScripts(route) {
    S.$$("script[type='text/x-page'][data-route='" + route + "']").forEach(function (s) { try { (new Function(s.textContent))(); } catch (e) { console.error(e); } });
  }
  function toSection(sec) {
    if (!sec) return;
    var el = document.getElementById(sec);
    if (el) el.scrollIntoView({ block: "start" });
  }
  function setView(v, done, instant) {
    var was = body.getAttribute("data-view");
    if (was === v) { if (done) done(); return; }
    body.setAttribute("data-view", v);
    if (window.SgHome && v !== "home") window.SgHome.pause();
    if (still || instant) {
      home.hidden = v !== "home"; app.hidden = v === "home";
      if (window.SgHome && v === "home") window.SgHome.resume();
      if (done) done(); return;
    }
    if (v === "app") {
      home.classList.add("is-leaving");
      setTimeout(function () {
        home.hidden = true; home.classList.remove("is-leaving");
        app.hidden = false; app.classList.add("app-enter");
        setTimeout(function () { app.classList.remove("app-enter"); }, 1000);
        if (done) done();
      }, 420);
    } else {
      app.hidden = true; home.hidden = false;
      home.classList.add("is-entering");
      setTimeout(function () { home.classList.remove("is-entering"); }, 600);
      if (window.SgHome) window.SgHome.resume();
      if (done) done();
    }
  }
  function swap(r, t) {
    view.innerHTML = ""; view.appendChild(t.content.cloneNode(true));
    document.title = t.getAttribute("data-title") + " · Singularity";
    mark(r.route);
    if (S.toast && S.toast.clear) S.toast.clear();
    S.initAll(view);
    if (window.SgShow) window.SgShow.init(view);
    runScripts(r.route);
    cur = r.route;
    window.scrollTo({ top: 0, behavior: "auto" });
    if (!r.sec) view.focus({ preventScroll: true });
    toSection(r.sec);
  }
  function render() {
    var r = parse(), my = ++token, inst = first; first = false;
    if (r.bad) { location.replace("#/introduction"); return; }
    if (r.redirect) { location.replace("#/" + r.route); return; }
    if (!r.route) { setView("home"); document.title = "Singularity Design System"; cur = ""; window.scrollTo(0, 0); return; }
    var t = document.getElementById("p-" + r.route.replace("/", "__"));
    if (!t) { location.replace("#/introduction"); return; }
    var closeNav = function () { if (side.getAttribute("data-open") === "true") { side.setAttribute("data-open", "false"); var tg = side.querySelector(".sg-sidenav__toggle"); if (tg) tg.setAttribute("aria-expanded", "false"); } };
    if (cur === r.route) { toSection(r.sec); closeNav(); return; }
    mark(r.route);
    if (!shown || still || body.getAttribute("data-view") !== "app") {
      setView("app", function () { if (my !== token) return; swap(r, t); shown = true; }, inst);
    } else {
      view.classList.add("is-out");
      later(function () {
        if (my !== token) return;
        swap(r, t);
        view.classList.remove("is-out"); view.classList.add("is-in");
        setTimeout(function () { view.classList.remove("is-in"); }, 500);
      }, 140);
    }
    closeNav();
  }
  function bindTools() {
    var g = document.getElementById("mdSw");
    S.$$("[role=radio]", g).forEach(function (b) { b.setAttribute("aria-checked", b.dataset.value === root.dataset.mode ? "true" : "false"); });
    g.addEventListener("sg:change", function (e) { root.dataset.mode = e.detail.value; store("mode", e.detail.value); });
    var m = document.getElementById("thMenu"), btn = m.querySelector(".menu__btn"), list = m.querySelector(".menu__list"), opts = S.$$("[role=option]", list), act = -1;
    function show(v) { opts.forEach(function (o) { o.setAttribute("aria-selected", o.dataset.value === v ? "true" : "false"); }); var o = list.querySelector("[aria-selected=true]"); btn.querySelector(".menu__v").textContent = o.textContent; btn.querySelector("[data-cur]").className = "sw sw--" + v; }
    function mark2(i) { opts.forEach(function (o, n) { if (n === i) { o.setAttribute("data-active", ""); list.setAttribute("aria-activedescendant", o.id); } else o.removeAttribute("data-active"); }); act = i; }
    function open() { list.hidden = false; btn.setAttribute("aria-expanded", "true"); mark2(Math.max(0, opts.findIndex(function (o) { return o.getAttribute("aria-selected") === "true"; }))); list.focus({ preventScroll: true }); }
    function close(back) { list.hidden = true; btn.setAttribute("aria-expanded", "false"); list.removeAttribute("aria-activedescendant"); opts.forEach(function (o) { o.removeAttribute("data-active"); }); if (back) btn.focus(); }
    function pick(i) { var v = opts[i].dataset.value; root.dataset.theme = v; store("theme", v); show(v); close(true); }
    show(root.dataset.theme || "accretion");
    btn.addEventListener("click", function () { if (list.hidden) open(); else close(true); });
    opts.forEach(function (o, n) { o.addEventListener("click", function () { pick(n); }); o.addEventListener("pointermove", function () { mark2(n); }); });
    list.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowDown") { e.preventDefault(); mark2((act + 1) % opts.length); }
      else if (k === "ArrowUp") { e.preventDefault(); mark2((act + opts.length - 1) % opts.length); }
      else if (k === "Home") { e.preventDefault(); mark2(0); }
      else if (k === "End") { e.preventDefault(); mark2(opts.length - 1); }
      else if (k === "Enter" || k === " ") { e.preventDefault(); pick(act); }
      else if (k === "Escape") { e.preventDefault(); close(true); }
      else if (k === "Tab") close(false);
    });
    document.addEventListener("pointerdown", function (e) { if (!list.hidden && !m.contains(e.target)) close(false); });
    list.addEventListener("focusout", function (e) { if (!list.hidden && !m.contains(e.relatedTarget)) close(false); });
  }
  document.addEventListener("click", function (e) {
    var c = e.target.closest && e.target.closest("[data-copy]");
    if (c) {
      var pre = c.parentNode.querySelector("pre"); if (!pre) return;
      var txt = pre.textContent, done = function () { var o = c.textContent; c.textContent = "Copied"; setTimeout(function () { c.textContent = o; }, 1500); };
      var fb = function () { var t = document.createElement("textarea"); t.value = txt; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (x) {} document.body.removeChild(t); done(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fb); else fb();
      return;
    }
    var a = e.target.closest && e.target.closest("a[href]");
    if (a && a.closest(".stage, .show, .vw-stage, .code, .vw-code")) e.preventDefault();
    if (a && a.hasAttribute("data-skip-main")) { e.preventDefault(); var t = view.closest("[hidden]") ? document.querySelector(".hero__cta a") : view; if (t) t.focus(); }
  });
  document.addEventListener("sg:section", function (e) {
    if (!cur || !e.detail || !view.contains(e.target)) return;
    if (parse().route !== cur) return;
    var top = e.detail.index === 0 && window.scrollY < 8, want = "#/" + cur + (top || !e.detail.id ? "" : "/" + e.detail.id);
    if (location.hash !== want) { try { history.replaceState(null, "", want); } catch (x) {} }
  });
  var idle = 0;
  window.addEventListener("scroll", function () {
    clearTimeout(idle);
    idle = setTimeout(function () {
      if (!cur || window.scrollY >= 8 || location.hash === "#/" + cur || location.hash.indexOf("#/" + cur + "/") !== 0) return;
      var first = view.querySelector(".sg-subnav__link");
      if (first && first.getAttribute("href").split("/").pop().replace(/^#/, "") === location.hash.split("/").pop()) { try { history.replaceState(null, "", "#/" + cur); } catch (x) {} }
    }, 150);
  }, { passive: true });
  var tools = app.querySelector(".app-tools"), mainCol = app.querySelector(".app-main"), narrow = matchMedia("(max-width: 63.99rem)");
  function placeTools() {
    if (narrow.matches) tree.insertBefore(tools, tree.firstChild);
    else mainCol.insertBefore(tools, view);
  }
  if (narrow.addEventListener) narrow.addEventListener("change", placeTools); else narrow.addListener(placeTools);
  placeTools();
  window.addEventListener("hashchange", render);
  bindTools();
  S.initAll(app);
  S.initAll(home);
  render();
})();
