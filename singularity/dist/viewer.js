(function () {
  var S = window.Singularity;
  var PH = /\{([A-Za-z_][\w-]*)\}/g;
  var uid = 0, live = [];
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;"); }
  function match(cond, vals) {
    for (var k in cond || {}) {
      var want = [].concat(cond[k]).map(String);
      if (want.indexOf(String(vals[k] == null ? "" : vals[k])) < 0) return false;
    }
    return true;
  }
  function values(v, sel, text) {
    var vals = {};
    v.controls.forEach(function (c) {
      if (c.type === "text") return;
      var o = c.options[sel[c.id] || 0] || c.options[0];
      for (var k in o.set || {}) vals[k] = o.set[k];
    });
    v.controls.forEach(function (c) {
      if (c.type !== "text") return;
      vals[c.id] = text[c.id] != null ? text[c.id] : (vals[c.id] != null ? vals[c.id] : (c["default"] || ""));
    });
    return vals;
  }
  function settle(v, sel, text) {
    sel = Object.assign({}, sel);
    for (var n = 0; n < 12; n++) {
      var vals = values(v, sel, text), changed = false;
      v.controls.forEach(function (c) {
        if (c.type === "text") return;
        var vis = [];
        c.options.forEach(function (o, i) { if (match(o.when, vals)) vis.push(i); });
        if (vis.length && vis.indexOf(sel[c.id] || 0) < 0) { sel[c.id] = vis[0]; changed = true; }
      });
      if (!changed) break;
    }
    return sel;
  }
  function tidy(h) {
    return h.replace(/<[A-Za-z][^<>]*>/g, function (t) {
      t = t.replace(/\s+data-[\w-]+=""/g, "");
      t = t.replace(/(class=")([^"]*)(")/g, function (m, a, b, c) { return a + b.trim().split(/\s+/).join(" ") + c; });
      t = t.replace(/\s+/g, " ").replace(/\s+(\/?>)$/, "$1").replace(/^(<[\w-]+)\s+(\/?>)/, "$1$2");
      return t;
    });
  }
  function render(v, sel, text) {
    sel = settle(v, sel, text);
    var vals = values(v, sel, text), texts = {}, safe = {};
    v.controls.forEach(function (c) { if (c.type === "text") texts[c.id] = 1; });
    for (var k in vals) safe[k] = texts[k] ? esc(vals[k]) : String(vals[k]);
    function fill(t) { return t.replace(PH, function (m, n) { return n in safe ? safe[n] : m; }); }
    var done = {};
    for (var j in safe) done[j] = texts[j] ? safe[j] : fill(safe[j]);
    safe = done;
    return { html: tidy(fill(v.template)), caption: v.caption ? fill(v.caption) : "", sel: sel, vals: vals };
  }
  var VOID = { input: 1, br: 1, img: 1, hr: 1, meta: 1, link: 1, path: 1, circle: 1, line: 1, rect: 1, use: 1 };
  function pretty(h) {
    var toks = h.split(/(<[^>]+>)/).filter(function (t) { return t.trim(); }), out = [], ind = 0, i = 0;
    while (i < toks.length) {
      var t = toks[i];
      if (t.indexOf("</") === 0) { ind = Math.max(0, ind - 1); out.push(pad(ind) + t); }
      else if (t.charAt(0) === "<") {
        var name = t.match(/^<([a-zA-Z0-9]+)/)[1].toLowerCase(), selfc = /\/>$/.test(t) || VOID[name];
        if (!selfc && i + 2 < toks.length && toks[i + 1].charAt(0) !== "<" && toks[i + 2].indexOf("</") === 0) { out.push(pad(ind) + t + toks[i + 1].trim() + toks[i + 2]); i += 3; continue; }
        out.push(pad(ind) + t);
        if (!selfc) ind++;
      } else out.push(pad(ind) + t.trim());
      i++;
    }
    return out.join("\n");
  }
  function pad(n) { return new Array(n + 1).join("  "); }

  function build(el) {
    if (el._vw) return;
    var st = el._vw = {};
    var key = el.getAttribute("data-viewer"), spec = window.COMPONENTS && window.COMPONENTS[key], v = spec && spec.viewer;
    if (!v) return;
    var id = "vw" + (++uid), root = document.documentElement;
    var sel = {}, text = {}, userMode = null, codeOpen = false, syncing = false, lastHtml = null;
    function textCtl(c) {
      var lid = id + "-" + c.id;
      return '<div class="vw-group vw-group--text" data-control="' + c.id + '"><div class="sg-field sg-field--sm"><div class="sg-field__control"><input class="sg-field__input" id="' + lid + '" type="text" placeholder=" " value="' + esc(c["default"] || "") + '" autocomplete="off" spellcheck="false" data-text="' + c.id + '"><label class="sg-field__label" for="' + lid + '">' + esc(c.label) + '</label></div></div></div>';
    }
    function optCtl(c) {
      var lid = id + "-" + c.id;
      return '<div class="vw-group" data-control="' + c.id + '"><span class="vw-label" id="' + lid + '-l">' + esc(c.label) + '</span><div class="vw-scroll"><div class="sg-segmented sg-segmented--sm" role="radiogroup" aria-labelledby="' + lid + '-l" data-sel="' + c.id + '">' +
        c.options.map(function (o, i) { return '<button type="button" class="sg-segmented__item" role="radio" aria-checked="' + (i === 0) + '" data-value="' + i + '">' + esc(o.label) + '</button>'; }).join("") + '</div></div></div>';
    }
    v.controls.forEach(function (c) { if (c.type !== "text" && c["default"]) sel[c.id] = c["default"]; });
    var textCtls = v.controls.filter(function (c) { return c.type === "text"; }), optCtls = v.controls.filter(function (c) { return c.type !== "text"; });
    var actionsHtml = '<div class="vw-actions"><button type="button" class="sg-btn sg-btn--secondary sg-btn--sm" aria-expanded="false" aria-controls="' + id + '-code" data-vw-code>Show code</button></div>';
    var ctrlHtml = '<div class="vw-options">' + optCtls.map(optCtl).join("") + (textCtls.length ? "" : actionsHtml) + '</div>' +
      (textCtls.length ? '<div class="vw-content" role="group" aria-labelledby="' + id + '-ct"><span class="vw-label" id="' + id + '-ct">Content</span><div class="vw-fields">' + textCtls.map(textCtl).join("") + '</div>' + actionsHtml + '</div>' : "");
    el.classList.add("sg-viewer");
    el.innerHTML =
      '<div class="vw-stage' + (v.stage === "overlay" ? " vw-stage--overlay" : "") + (v.center ? " vw-stage--center" : "") + (v.pad ? " vw-stage--pad" : "") + '" data-sg-contained style="--vw-h:' + (v.stageHeight || 200) + '">' + (v.caption ? '<p class="vw-caption" aria-live="polite"></p>' : "") + '<div class="vw-canvas' + (v.scroll ? ' vw-canvas--scroll' : '') + '" id="' + id + '-c"></div>' +
      '<div class="vw-sw" role="radiogroup" aria-label="Stage colour mode"><button type="button" class="vw-sw__item" role="radio" aria-checked="false" data-mode="light" aria-label="Light"></button><button type="button" class="vw-sw__item" role="radio" aria-checked="false" data-mode="dark" aria-label="Dark"></button></div></div>' +
      '<div class="vw-controls">' + ctrlHtml + '</div>' +
      (v.hint || /href=/.test(v.template) ? '<p class="vw-hint">' + esc((v.hint ? v.hint + " " : "") + (/href=/.test(v.template) ? "Links here show the current page but do not leave this page." : "")) + '</p>' : '') +
      '<div class="vw-code" id="' + id + '-code" hidden><button type="button" class="sg-btn sg-btn--ghost sg-btn--sm" data-copy>Copy</button><pre tabindex="0"><code></code></pre></div>';
    var stage = el.querySelector(".vw-stage"), canvas = el.querySelector(".vw-canvas"), code = el.querySelector("code"), codeBox = el.querySelector(".vw-code"), toggle = el.querySelector("[data-vw-code]");
    var sw = el.querySelector(".vw-sw");
    function applyTheme() {
      var m = userMode || root.getAttribute("data-mode") || "dark", t = root.getAttribute("data-theme") || "accretion";
      stage.setAttribute("data-theme", t); stage.setAttribute("data-mode", m);
      [].forEach.call(sw.children, function (b) {
        b.setAttribute("data-theme", t);
        var on = b.getAttribute("data-mode") === m;
        b.setAttribute("aria-checked", on ? "true" : "false"); b.tabIndex = on ? 0 : -1;
      });
    }
    var timer = 0;
    function centre() {
      var kids = [].filter.call(canvas.children, function (k) { return getComputedStyle(k).position !== "fixed"; });
      kids.forEach(function (k) { k.style.position = "relative"; k.style.left = ""; k.style.top = ""; });
      for (var n = 0; n < 5; n++) {
        window.dispatchEvent(new Event("resize"));
        var cr = canvas.getBoundingClientRect(), u = null;
        [].forEach.call(canvas.querySelectorAll("*"), function (e) {
          if (e.closest("[hidden]")) return;
          var r = e.getBoundingClientRect();
          if (!r.width || !r.height) return;
          u = u ? { l: Math.min(u.l, r.left), t: Math.min(u.t, r.top), r: Math.max(u.r, r.right), b: Math.max(u.b, r.bottom) } : { l: r.left, t: r.top, r: r.right, b: r.bottom };
        });
        if (!u) return;
        var dx = (cr.left + cr.width / 2) - (u.l + u.r) / 2, dy = (cr.top + cr.height / 2) - (u.t + u.b) / 2;
        kids.forEach(function (k) { var kr = k.getBoundingClientRect(); dx = Math.max(cr.left - kr.left, Math.min(cr.right - kr.right, dx)); });
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) break;
        kids.forEach(function (k) { k.style.left = ((parseFloat(k.style.left) || 0) + dx) + "px"; k.style.top = ((parseFloat(k.style.top) || 0) + dy) + "px"; });
      }
      window.dispatchEvent(new Event("resize"));
    }
    function later() { clearTimeout(timer); timer = setTimeout(function () { centre(); timer = setTimeout(centre, 120); }, 30); }
    function update() {
      var r = render(v, sel, text);
      sel = r.sel;
      syncing = true;
      v.controls.forEach(function (c) {
        var g = el.querySelector('[data-control="' + c.id + '"]');
        if (c.type === "text") {
          g.hidden = !match(c.when, r.vals);
          var inp = g.querySelector("input");
          if (text[c.id] == null && inp.value !== String(r.vals[c.id])) inp.value = r.vals[c.id];
          return;
        }
        var grp = g.querySelector("[data-sel]"), items = [].slice.call(grp.children), shown = 0;
        items.forEach(function (b, i) {
          var ok = match(c.options[i].when, r.vals);
          b.hidden = !ok; if (ok) { shown++; b.removeAttribute("aria-disabled"); } else b.setAttribute("aria-disabled", "true");
        });
        g.hidden = !match(c.when, r.vals) || shown < 2;
        var want = items[sel[c.id] || 0];
        if (want && want.getAttribute("aria-checked") !== "true" && grp._sgSelect) grp._sgSelect(want, false);
      });
      var cap = el.querySelector(".vw-caption");
      if (cap && cap.textContent !== r.caption) cap.textContent = r.caption;
      var ct = el.querySelector(".vw-content");
      if (ct) ct.querySelector(".vw-fields").hidden = !textCtls.some(function (c) { return match(c.when, r.vals); });
      syncing = false;
      if (r.html !== lastHtml || /data-sg-open/.test(r.html)) {
        lastHtml = r.html;
        canvas.innerHTML = r.html;
        if (v.center) S.$$(".sg-popover", canvas).forEach(function (p) { p.setAttribute("data-sg-flip", "false"); });
        if (S.initAll) S.initAll(canvas);
        if (v.center) later();
      }
      code.textContent = pretty(r.html);
      st.html = r.html; st.sel = sel; st.vals = r.vals;
    }
    el.addEventListener("sg:change", function (e) {
      var grp = e.target.closest && e.target.closest("[data-sel]");
      if (!grp || syncing) return;
      sel[grp.getAttribute("data-sel")] = +e.detail.value;
      update();
    });
    el.addEventListener("click", function (e) {
      if (!e.target.closest(".vw-controls") || !/data-(sg-)?open(="true")?/.test(lastHtml || "")) return;
      setTimeout(function () { lastHtml = null; update(); }, 0);
    });
    el.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest(".vw-canvas a.sg-sidenav__link, .vw-canvas a.sg-nav__link");
      if (!a) return;
      e.preventDefault();
      var scope = a.closest(".sg-sidenav, .sg-nav");
      if (scope) S.$$("[aria-current]", scope).forEach(function (n) { n.removeAttribute("aria-current"); });
      a.setAttribute("aria-current", "page");
    });
    el.addEventListener("input", function (e) {
      var k = e.target.getAttribute && e.target.getAttribute("data-text");
      if (k) { text[k] = e.target.value; update(); }
    });
    toggle.addEventListener("click", function () {
      codeOpen = !codeOpen; codeBox.hidden = !codeOpen;
      toggle.setAttribute("aria-expanded", codeOpen ? "true" : "false"); toggle.textContent = codeOpen ? "Hide code" : "Show code";
    });
    if (S.pillGroup) S.pillGroup(sw, ".vw-sw__item", "aria-checked", function (b) { userMode = b.getAttribute("data-mode"); applyTheme(); });
    if (S.initAll) S.initAll(el);
    applyTheme(); update();
    st.applyTheme = applyTheme;
    live.push(el);
  }
  function watch() {
    if (watch.on || !window.MutationObserver) return; watch.on = true;
    new MutationObserver(function () {
      live = live.filter(function (e) { return e.isConnected; });
      live.forEach(function (e) { if (e._vw && e._vw.applyTheme) e._vw.applyTheme(); });
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-mode"] });
  }
  window.SgViewer = { render: render, pretty: pretty, settle: settle };
  S.register(function (root) {
    S.$$("[data-viewer]", root).forEach(build);
    watch();
  });
})();
