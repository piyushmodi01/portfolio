/* base */
(function () {
  var S = (window.Singularity = window.Singularity || {});
  S.version = "0.1.0";
  var uidCount = 0;
  S.uid = function (prefix) { return prefix + "-" + (++uidCount); };
  S.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  S.emit = function (el, name, detail) { el.dispatchEvent(new CustomEvent("sg:" + name, { bubbles: true, detail: detail })); };
  S.icons = {
    info: '<svg class="sg-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.5"/><path d="M8 7.2V11M8 5v.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    success: '<svg class="sg-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.5"/><path d="M5.2 8.2l1.9 1.9 3.7-3.9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    warning: '<svg class="sg-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2.2l6.2 11H1.8L8 2.2z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 6.8v3M8 11.8v.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    danger: '<svg class="sg-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="3" stroke="currentColor" stroke-width="1.5"/><path d="M8 5v3.8M8 11v.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    close: '<svg class="sg-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    menu: '<svg class="sg-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 5h11M2.5 11h11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    prev: '<svg class="sg-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M10 3L5 8l5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    search: '<svg class="sg-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="4.75" stroke="currentColor" stroke-width="1.5"/><path d="M10.6 10.6L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    calendar: '<svg class="sg-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="2" y="3" width="12" height="11" rx="2.5" stroke="currentColor" stroke-width="1.5"/><path d="M2 6.8h12M5.5 1.8v2.4M10.5 1.8v2.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    next: '<svg class="sg-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3l5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  S.initAll = function (root) { (S._inits || []).forEach(function (f) { f(root || document); }); };
  S.register = function (f) { (S._inits = S._inits || []).push(f); };
  document.addEventListener("DOMContentLoaded", function () { S.initAll(document); });
  if (document.readyState !== "loading") setTimeout(function () { S.initAll(document); });
})();

/* button */
(function () {
  var S = window.Singularity;
  var fine = function (e) { return e.pointerType === "mouse" || e.pointerType === "pen"; };
  function follow(e) {
    var b = fine(e) && e.target.closest && e.target.closest(".sg-btn--primary");
    if (!b) return;
    var r = b.getBoundingClientRect();
    b.style.setProperty("--sg-mx", e.clientX - r.left + "px");
    b.style.setProperty("--sg-my", e.clientY - r.top + "px");
  }
  document.addEventListener("pointermove", follow);
  document.addEventListener("pointerover", follow);
  document.addEventListener("pointerout", function (e) {
    var b = e.target.closest && e.target.closest(".sg-btn--primary");
    if (b && !b.contains(e.relatedTarget)) { b.style.removeProperty("--sg-mx"); b.style.removeProperty("--sg-my"); }
  });

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".sg-btn");
    if (b && (b.getAttribute("aria-busy") === "true" || b.getAttribute("aria-disabled") === "true")) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".sg-btn[aria-pressed]");
    if (!b || e.defaultPrevented) return;
    var on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", on ? "true" : "false");
    S.emit(b, "change", { pressed: on });
  });

  var live;
  function say(text) {
    if (!live) {
      live = document.createElement("div");
      live.className = "sg-sr-only";
      live.setAttribute("role", "status");
      live.setAttribute("aria-live", "polite");
      document.body.appendChild(live);
    }
    live.textContent = "";
    setTimeout(function () { live.textContent = text; }, 50);
  }
  function name(btn) { return btn.getAttribute("aria-label") || btn.textContent.trim(); }

  S.buttonLoading = function (btn, on, message, opts) {
    var sp = btn.querySelector(".sg-btn__spinner");
    if (on) {
      if (btn.getAttribute("aria-busy") === "true") return;
      btn.style.minWidth = btn.offsetWidth + "px";
      btn.setAttribute("aria-busy", "true");
      if (!sp) { sp = document.createElement("span"); sp.className = "sg-btn__spinner"; sp.setAttribute("aria-hidden", "true"); btn.prepend(sp); }
      say(message || name(btn));
    } else {
      btn.removeAttribute("aria-busy");
      btn.style.minWidth = "";
      if (sp) sp.remove();
      if (message) say(message);
      if (opts && opts.done && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
        btn.removeAttribute("data-done");
        void btn.offsetWidth;
        btn.setAttribute("data-done", "");
        btn.addEventListener("animationend", function end(e) {
          if (e.target !== btn) return;
          btn.removeAttribute("data-done");
          btn.removeEventListener("animationend", end);
        });
      }
    }
  };

  S.register(function (root) {
    S.$$(".sg-btn--icon", root).forEach(function (b) {
      if (!b.getAttribute("aria-label") && !b.getAttribute("aria-labelledby") && !b.querySelector(".sg-sr-only")) {
        console.warn("sg-btn--icon needs an accessible name (aria-label).", b);
      }
    });
    S.$$("a.sg-btn[aria-disabled=\"true\"]", root).forEach(function (a) { a.tabIndex = -1; });
  });
})();

/* accordion */
(function () {
  var S = window.Singularity;
  function triggers(acc) {
    return S.$$(".sg-accordion__trigger", acc).filter(function (t) { return t.closest(".sg-accordion") === acc && !t.disabled; });
  }
  function toggle(t) {
    var acc = t.closest(".sg-accordion");
    var open = t.getAttribute("aria-expanded") !== "true";
    if (open && !acc.hasAttribute("data-multiple")) {
      triggers(acc).forEach(function (o) { if (o !== t) o.setAttribute("aria-expanded", "false"); });
    }
    t.setAttribute("aria-expanded", open ? "true" : "false");
    S.emit(acc, "accordion-toggle", { trigger: t, open: open });
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest(".sg-accordion__trigger");
    if (t && !t.disabled) toggle(t);
  });
  document.addEventListener("keydown", function (e) {
    var t = e.target.closest && e.target.closest(".sg-accordion__trigger");
    if (!t) return;
    var list = triggers(t.closest(".sg-accordion")), i = list.indexOf(t), n = list.length, to = -1;
    if (e.key === "ArrowDown") to = (i + 1) % n;
    else if (e.key === "ArrowUp") to = (i - 1 + n) % n;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = n - 1;
    if (to < 0) return;
    e.preventDefault();
    list[to].focus();
  });
})();

/* avatar */
(function () {
  var S = window.Singularity;
  function fail(img) {
    var a = img.closest(".sg-avatar");
    if (a) a.setAttribute("data-failed", "");
  }
  function setup(root) {
    S.$$(".sg-avatar__img", root).forEach(function (img) {
      if (img.complete && !img.naturalWidth) fail(img);
    });
  }
  document.addEventListener("error", function (e) {
    if (e.target.classList && e.target.classList.contains("sg-avatar__img")) fail(e.target);
  }, true);
  S.register(setup);
})();

/* banner */
(function () {
  var S = window.Singularity;
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".sg-banner__close");
    if (!b) return;
    var banner = b.closest(".sg-banner");
    if (!banner) return;
    var next = banner.nextElementSibling;
    banner.hidden = true;
    S.emit(banner, "banner-dismiss", {});
    var target = next && next.querySelector ? (next.matches("a,button,[tabindex]") ? next : next.querySelector("a,button,[tabindex]")) : null;
    if (target) target.focus();
  });
})();

/* breadcrumbs */
(function () {
  var S = window.Singularity;
  var DOTS = '<svg class="sg-icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3.5" cy="8" r="1.25"/><circle cx="8" cy="8" r="1.25"/><circle cx="12.5" cy="8" r="1.25"/></svg>';
  S.register(function (root) {
    S.$$(".sg-crumbs", root).forEach(function (c) {
      if (c._sgInit) return; c._sgInit = true;
      var items = S.$$(".sg-crumbs__item", c);
      if (items.length > 1) items[items.length - 2].classList.add("sg-crumbs__item--parent");
      if (items.length < 5) return;
      var hidden = items.slice(1, -2);
      hidden.forEach(function (i) { i.setAttribute("data-collapsible", "true"); });
      var li = document.createElement("li");
      li.className = "sg-crumbs__item sg-crumbs__ellipsis";
      li.innerHTML = '<button type="button" class="sg-btn sg-btn--ghost sg-btn--sm sg-btn--icon sg-crumbs__more" aria-expanded="false" aria-label="Show ' + hidden.length + ' hidden levels">' + DOTS + "</button>";
      items[0].after(li);
      c.setAttribute("data-collapsed", "true");
      var b = li.querySelector("button");
      b.addEventListener("click", function () {
        b.setAttribute("aria-expanded", "true");
        c.setAttribute("data-collapsed", "false");
        var first = c.querySelector('[data-collapsible="true"] a'); if (first) first.focus();
      });
    });
  });
})();

/* choice */
(function () {
  var S = window.Singularity;

  function kids(parent) {
    var g = parent.closest(".sg-choice-group");
    return g ? S.$$(".sg-choice-group__items .sg-choice__input", g).filter(function (i) { return !i.disabled; }) : [];
  }
  function syncParent(parent) {
    var k = kids(parent), on = k.filter(function (i) { return i.checked; }).length;
    parent.checked = k.length > 0 && on === k.length;
    parent.indeterminate = on > 0 && on < k.length;
  }

  function wire(g) {
    var bad = g.getAttribute("data-invalid") === "true";
    var m = g.querySelector(bad ? ".sg-field__error" : ".sg-field__help");
    if (!m) return;
    if (!m.id) m.id = S.uid("sg-gm");
    S.$$(".sg-choice__input", g).forEach(function (i) {
      if (i.hasAttribute("aria-describedby") && !i.hasAttribute("data-sg-described")) return;
      i.setAttribute("aria-describedby", m.id);
      i.setAttribute("data-sg-described", "");
      if (bad) i.setAttribute("aria-invalid", "true"); else i.removeAttribute("aria-invalid");
    });
  }

  S.register(function (root) {
    S.$$(".sg-choice__input[data-indeterminate]", root).forEach(function (i) { i.indeterminate = true; });
    S.$$(".sg-choice__input[data-sg-parent]", root).forEach(syncParent);
    S.$$(".sg-choice-group[data-required=\"true\"] input[type=\"radio\"]", root).forEach(function (r) { r.required = true; });
    S.$$(".sg-choice-group", root).forEach(function (g) {
      var legend = g.querySelector(".sg-choice-group__legend");
      if (legend && g.tagName !== "FIELDSET" && !g.getAttribute("role")) {
        if (!legend.id) legend.id = S.uid("sg-lg");
        g.setAttribute("role", "group");
        g.setAttribute("aria-labelledby", legend.id);
      }
      wire(g);
      if (window.MutationObserver && !g._sgObs) { g._sgObs = new MutationObserver(function () { wire(g); }); g._sgObs.observe(g, { attributes: true, attributeFilter: ["data-invalid"] }); }
    });
  });

  document.addEventListener("change", function (e) {
    var i = e.target;
    if (!i.classList || !i.classList.contains("sg-choice__input")) return;
    if (i.hasAttribute("data-indeterminate")) { i.indeterminate = false; i.removeAttribute("data-indeterminate"); }
    if (i.hasAttribute("data-sg-parent")) {
      var on = i.checked;
      i.indeterminate = false;
      kids(i).forEach(function (k) { k.checked = on; });
    } else {
      var g = i.closest(".sg-choice-group");
      if (g) S.$$(".sg-choice__input[data-sg-parent]", g).forEach(syncParent);
    }
  });
})();

/* datepicker */
(function () {
  var S = window.Singularity, seq = 0, sheetMq = window.matchMedia("(max-width: 39.99rem)");
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function make(y, m, d) { var x = new Date(y, m, d); return x.getFullYear() === y && x.getMonth() === m && x.getDate() === d ? x : null; }
  function fromIso(s) { var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec((s || "").trim()); return m ? make(+m[1], +m[2] - 1, +m[3]) : null; }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function addMonths(d, n) {
    var t = new Date(d.getFullYear(), d.getMonth() + n, 1), last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
    return new Date(t.getFullYear(), t.getMonth(), Math.min(d.getDate(), last));
  }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function parse(s) {
    s = (s || "").trim();
    if (!s) return null;
    var d = fromIso(s); if (d) return d;
    var m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/.exec(s);
    if (m) return make(+m[3], +m[1] - 1, +m[2]);
    if (/[a-z]/i.test(s) && /\d{4}/.test(s)) { var t = Date.parse(s); if (!isNaN(t)) { var x = new Date(t); return new Date(x.getFullYear(), x.getMonth(), x.getDate()); } }
    return null;
  }

  function setup(w) {
    if (w._sgInit) return; w._sgInit = true;
    var id = "sg-dp-" + (++seq);
    var inline = w.classList.contains("sg-datepicker--inline");
    var field = w.querySelector(".sg-field"), input = w.querySelector(".sg-field__input"), control = w.querySelector(".sg-field__control");
    var loc = w.getAttribute("data-locale") || document.documentElement.lang || "en-US";
    var ws = parseInt(w.getAttribute("data-week-start") || "0", 10) % 7;
    var min = fromIso(w.getAttribute("data-min")), max = fromIso(w.getAttribute("data-max"));
    var fLong = new Intl.DateTimeFormat(loc, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    var fShow = new Intl.DateTimeFormat(loc, { year: "numeric", month: "short", day: "numeric" });
    var fMonth = new Intl.DateTimeFormat(loc, { month: "long", year: "numeric" });
    var fWeek = new Intl.DateTimeFormat(loc, { weekday: "short" }), fWeekLong = new Intl.DateTimeFormat(loc, { weekday: "long" });
    var sel = fromIso(w.getAttribute("data-value")), view = null, focusD = null, toggle = null, err = null;

    var panel = document.createElement("div");
    panel.className = "sg-datepicker__panel"; panel.id = id;
    panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", inline ? "Calendar" : "Choose date");
    if (!inline) panel.hidden = true;
    var heads = "";
    for (var i = 0; i < 7; i++) {
      var wd = new Date(2023, 0, 1 + ((ws + i) % 7));
      heads += '<th class="sg-datepicker__weekday" scope="col" aria-label="' + fWeekLong.format(wd) + '">' + fWeek.format(wd) + "</th>";
    }
    panel.innerHTML = '<div class="sg-datepicker__head"><button type="button" class="sg-datepicker__nav" data-nav="-1" aria-label="Previous month">' + S.icons.prev + '</button>' +
      '<div class="sg-datepicker__title" id="' + id + '-t" aria-live="polite"></div>' +
      '<button type="button" class="sg-datepicker__nav" data-nav="1" aria-label="Next month">' + S.icons.next + "</button></div>" +
      '<table class="sg-datepicker__grid" role="grid" aria-labelledby="' + id + '-t"><thead><tr>' + heads + "</tr></thead><tbody></tbody></table>" +
      '<div class="sg-datepicker__foot"><button type="button" class="sg-datepicker__today">Today</button></div>';
    w.appendChild(panel);
    var title = panel.querySelector(".sg-datepicker__title"), body = panel.querySelector("tbody"), prev = panel.querySelector('[data-nav="-1"]'), next = panel.querySelector('[data-nav="1"]'), todayBtn = panel.querySelector(".sg-datepicker__today");

    function inRange(d) { return (!min || d >= min) && (!max || d <= max); }
    function clamp(d) { return min && d < min ? min : max && d > max ? max : d; }
    function emit() { w.setAttribute("data-value", sel ? iso(sel) : ""); S.emit(w, "change", { value: sel ? iso(sel) : "" }); }

    function render() {
      var y = view.getFullYear(), m = view.getMonth();
      title.textContent = fMonth.format(view);
      var lead = (new Date(y, m, 1).getDay() - ws + 7) % 7, count = new Date(y, m + 1, 0).getDate();
      if (focusD.getFullYear() !== y || focusD.getMonth() !== m) focusD = clamp(sel && sel.getFullYear() === y && sel.getMonth() === m ? sel : new Date(y, m, 1));
      var t = today(), h = "";
      for (var r = 0, rows = Math.ceil((lead + count) / 7); r < rows; r++) {
        h += "<tr>";
        for (var c = 0; c < 7; c++) {
          var n = r * 7 + c - lead + 1;
          if (n < 1 || n > count) { h += '<td class="sg-datepicker__cell"></td>'; continue; }
          var d = new Date(y, m, n), isSel = sel && +d === +sel;
          h += '<td class="sg-datepicker__cell" role="gridcell" aria-selected="' + (isSel ? "true" : "false") + '"><button type="button" class="sg-datepicker__day" data-date="' + iso(d) + '" tabindex="' + (+d === +focusD ? "0" : "-1") + '" aria-label="' + fLong.format(d) + '"' +
            (+d === +t ? ' aria-current="date"' : "") + (inRange(d) ? "" : " disabled") + ">" + n + "</button></td>";
        }
        h += "</tr>";
      }
      body.innerHTML = h;
      prev.disabled = !!min && new Date(y, m, 0) < min;
      next.disabled = !!max && new Date(y, m + 1, 1) > max;
      todayBtn.disabled = !inRange(t);
    }
    function show(d, focus) {
      focusD = d; view = new Date(d.getFullYear(), d.getMonth(), 1); render();
      if (focus) focusDay();
    }
    function focusDay() { var b = panel.querySelector('[data-date="' + iso(focusD) + '"]'); if (b) b.focus(); }

    function setError(msg) {
      if (!input) return;
      if (msg) { err.textContent = msg; field.setAttribute("data-invalid", "true"); input.setAttribute("aria-invalid", "true"); }
      else { field.removeAttribute("data-invalid"); input.removeAttribute("aria-invalid"); }
    }
    function fmtRange() {
      return min && max ? "Choose a date from " + fShow.format(min) + " to " + fShow.format(max) + "." : min ? "Choose " + fShow.format(min) + " or later." : "Choose " + fShow.format(max) + " or earlier.";
    }
    function commit(reformat) {
      var v = input.value.trim(), before = sel ? iso(sel) : "";
      if (!v) { sel = null; setError(null); if (before) emit(); return; }
      var d = parse(v);
      if (!d) { setError("Enter a date like 2026-11-03."); return; }
      if (!inRange(d)) { setError(fmtRange()); return; }
      setError(null); sel = d;
      if (reformat) input.value = fShow.format(d);
      if (before !== iso(d)) emit();
    }
    function select(d) {
      if (!inRange(d)) return;
      sel = d;
      if (input) { input.value = fShow.format(d); setError(null); }
      emit();
      if (inline) { show(d, true); } else close(true);
    }

    function position() {
      ["top", "left", "right", "bottom", "maxHeight"].forEach(function (k) { panel.style[k] = ""; });
      if (inline || (sheetMq.matches && !w.closest("[data-sg-contained]"))) return;
      S.position(control, panel, { placement: "bottom", align: "start", gap: 4 });
    }
    function open() {
      if (!panel.hidden || toggle.disabled) return;
      panel.hidden = false; toggle.setAttribute("aria-expanded", "true"); w.setAttribute("data-open", "true");
      show(clamp(sel || today()), true); position();
    }
    function close(refocus) {
      if (panel.hidden) return;
      panel.hidden = true; toggle.setAttribute("aria-expanded", "false"); w.setAttribute("data-open", "false");
      if (refocus) input.focus();
    }

    if (input) {
      toggle = document.createElement("button");
      toggle.type = "button"; toggle.className = "sg-datepicker__toggle";
      toggle.setAttribute("aria-label", "Choose date"); toggle.setAttribute("aria-haspopup", "dialog"); toggle.setAttribute("aria-expanded", "false"); toggle.setAttribute("aria-controls", id);
      toggle.innerHTML = S.icons.calendar; toggle.disabled = input.disabled || input.readOnly;
      control.appendChild(toggle);
      err = field.querySelector(".sg-field__error");
      if (!err) {
        var foot = field.querySelector(".sg-field__foot");
        if (!foot) { foot = document.createElement("div"); foot.className = "sg-field__foot"; field.appendChild(foot); }
        err = document.createElement("p"); err.className = "sg-field__error"; foot.appendChild(err);
      }
      err.id = err.id || id + "-e";
      var dby = (input.getAttribute("aria-describedby") || "").split(" ").filter(Boolean);
      if (dby.indexOf(err.id) < 0) { dby.push(err.id); input.setAttribute("aria-describedby", dby.join(" ")); }
      if (sel) input.value = fShow.format(sel);
      toggle.addEventListener("click", function () { panel.hidden ? open() : close(false); });
      input.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown" && !input.readOnly && !input.disabled) { e.preventDefault(); open(); }
        else if (e.key === "Escape" && !panel.hidden) { e.preventDefault(); close(false); }
        else if (e.key === "Enter") commit(true);
      });
      input.addEventListener("input", function () { if (field.getAttribute("data-invalid") === "true") commit(false); });
      input.addEventListener("blur", function () { commit(true); });
      document.addEventListener("mousedown", function (e) { if (!w.contains(e.target)) close(false); });
      w.addEventListener("focusout", function () { setTimeout(function () { if (!w.contains(document.activeElement)) close(false); }, 0); });
      addEventListener("resize", function () { if (!panel.hidden) position(); });
      addEventListener("scroll", function (e) { if (!panel.hidden && !panel.contains(e.target)) position(); }, true);
    }

    panel.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.classList.contains("sg-datepicker__day")) select(fromIso(b.getAttribute("data-date")));
      else if (b.hasAttribute("data-nav")) {
        show(clamp(addMonths(focusD, parseInt(b.getAttribute("data-nav"), 10))), false);
        if (b.disabled) focusDay();
      } else if (b === todayBtn) select(today());
    });
    panel.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !inline) { e.preventDefault(); e.stopPropagation(); close(true); return; }
      var b = e.target.closest && e.target.closest(".sg-datepicker__day"); if (!b) return;
      var d = fromIso(b.getAttribute("data-date")), off = (d.getDay() - ws + 7) % 7, n = null;
      if (e.key === "ArrowLeft") n = addDays(d, -1);
      else if (e.key === "ArrowRight") n = addDays(d, 1);
      else if (e.key === "ArrowUp") n = addDays(d, -7);
      else if (e.key === "ArrowDown") n = addDays(d, 7);
      else if (e.key === "Home") n = addDays(d, -off);
      else if (e.key === "End") n = addDays(d, 6 - off);
      else if (e.key === "PageUp") n = addMonths(d, e.shiftKey ? -12 : -1);
      else if (e.key === "PageDown") n = addMonths(d, e.shiftKey ? 12 : 1);
      if (!n) return;
      e.preventDefault(); show(clamp(n), true);
    });

    if (inline) show(clamp(sel || today()), false);
    else { focusD = clamp(sel || today()); view = new Date(focusD.getFullYear(), focusD.getMonth(), 1); render(); }
  }
  S.register(function (root) { S.$$(".sg-datepicker", root).forEach(setup); });
})();

/* dialog */
(function () {
  var S = window.Singularity;
  S.dialog = {
    open: function (id, opener) { return S.modal.open(id, opener); },
    close: function (id) { return S.modal.close(id); }
  };
})();

/* field */
(function () {
  var S = window.Singularity;
  document.addEventListener("input", function (e) {
    var el = e.target;
    if (!el.classList || !el.classList.contains("sg-field__input")) return;
    var f = el.closest(".sg-field"), max = el.getAttribute("maxlength");
    var c = f && f.querySelector(".sg-field__count");
    if (c && max) c.textContent = el.value.length + " / " + max;
  });
  function clear(input) {
    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".sg-field__clear");
    if (b) clear(b.closest(".sg-field").querySelector(".sg-field__input"));
  });
  document.addEventListener("keydown", function (e) {
    var el = e.target;
    if (e.key === "Escape" && el.classList && el.classList.contains("sg-field__input") && el.type === "search" && el.value) { e.preventDefault(); clear(el); }
  });
  S.register(function (root) {
    S.$$(".sg-field__input[maxlength]", root).forEach(function (el) {
      var c = el.closest(".sg-field").querySelector(".sg-field__count");
      if (c) c.textContent = el.value.length + " / " + el.getAttribute("maxlength");
    });
  });
})();

/* menu */
(function () {
  var S = (window.Singularity = window.Singularity || {});
  var phoneMq = window.matchMedia("(max-width: 39.99rem)");
  var buf = "", bufT;

  function items(menu) {
    return S.$$(".sg-menu__item", menu).filter(function (i) {
      return i.closest(".sg-menu") === menu && i.getAttribute("aria-disabled") !== "true" && !i.hidden;
    });
  }
  function isListbox(menu) { return menu.getAttribute("role") === "listbox"; }
  function subOf(item) {
    var id = item.getAttribute("aria-controls");
    return id ? document.getElementById(id) : null;
  }
  function rove(menu, item) {
    S.$$(".sg-menu__item", menu).forEach(function (i) { if (i.closest(".sg-menu") === menu) i.tabIndex = -1; });
    if (item) { item.tabIndex = 0; item.focus({ preventScroll: false }); }
  }
  function openSub(item, focus) {
    var sub = subOf(item);
    if (!sub || item.getAttribute("aria-disabled") === "true") return;
    var parent = item.closest(".sg-menu");
    items(parent).forEach(function (o) { if (o !== item && subOf(o)) closeSub(o); });
    sub.hidden = false;
    item.setAttribute("aria-expanded", "true");
    if (!phoneMq.matches && S.position) {
      S.position(item, sub, { placement: "end", align: "start", gap: 0, margin: 8 });
      var mr = parent.getBoundingClientRect(), ir = item.getBoundingClientRect(), sr = sub.getBoundingClientRect(), side = sr.left >= ir.right - 1 ? "r" : sr.right <= ir.left + 1 ? "l" : "";
      if (side === "r") sub.style.left = sr.left + (mr.right - ir.right) + "px";
      else if (side === "l") sub.style.left = sr.left - (ir.left - mr.left) + "px";
    }
    if (focus) rove(sub, items(sub)[0]);
  }
  function closeSub(item, focus) {
    var sub = subOf(item);
    if (!sub || sub.hidden) return;
    S.$$(".sg-menu__item[aria-expanded='true']", sub).forEach(function (o) { closeSub(o); });
    sub.hidden = true;
    item.setAttribute("aria-expanded", "false");
    if (focus) rove(item.closest(".sg-menu"), item);
  }

  function activate(item, menu) {
    if (item.getAttribute("aria-disabled") === "true") return;
    if (subOf(item)) { item.getAttribute("aria-expanded") === "true" ? closeSub(item) : openSub(item, true); return; }
    var role = item.getAttribute("role");
    if (role === "menuitemcheckbox") item.setAttribute("aria-checked", item.getAttribute("aria-checked") === "true" ? "false" : "true");
    else if (role === "menuitemradio") {
      var scope = item.closest('[role="group"]') || menu;
      S.$$('[role="menuitemradio"]', scope).forEach(function (r) { if (r.closest(".sg-menu") === menu) r.setAttribute("aria-checked", r === item ? "true" : "false"); });
    } else if (role === "option") {
      S.$$('[role="option"]', menu).forEach(function (r) { r.setAttribute("aria-selected", r === item ? "true" : "false"); });
    }
    var keep = role !== "menuitem" && role !== "option" ? (item.hasAttribute("data-keep-open") || menu.hasAttribute("data-keep-open")) : item.hasAttribute("data-keep-open");
    S.emit(item, "select", { item: item, menu: menu, value: item.getAttribute("data-value") || item.textContent.trim(), checked: item.getAttribute("aria-checked") === "true", keepOpen: keep });
  }

  function setup(menu) {
    if (menu._sgInit) return; menu._sgInit = true;
    var lb = isListbox(menu);
    if (!menu.getAttribute("role")) menu.setAttribute("role", "menu");
    menu.tabIndex = -1;
    S.$$(".sg-menu__item", menu).forEach(function (i) {
      if (i.closest(".sg-menu") !== menu) return;
      if (!i.getAttribute("role")) i.setAttribute("role", lb ? "option" : "menuitem");
      i.tabIndex = -1;
      if (i.tagName === "BUTTON" && !i.getAttribute("type")) i.setAttribute("type", "button");
      if (i.hasAttribute("disabled")) { i.removeAttribute("disabled"); i.setAttribute("aria-disabled", "true"); }
      if (subOf(i)) { i.setAttribute("aria-haspopup", "menu"); if (!i.hasAttribute("aria-expanded")) i.setAttribute("aria-expanded", "false"); }
    });
    S.$$(".sg-menu__divider", menu).forEach(function (d) { d.setAttribute("role", "separator"); });
    var first = items(menu).filter(function (i) { return i.getAttribute("aria-selected") === "true"; })[0] || items(menu)[0];
    if (first) first.tabIndex = 0;

    menu.addEventListener("click", function (e) {
      var item = e.target.closest(".sg-menu__item");
      if (!item || item.closest(".sg-menu") !== menu) return;
      rove(menu, item);
      activate(item, menu);
    });
    menu.addEventListener("pointerover", function (e) {
      if (e.pointerType === "touch" || phoneMq.matches) return;
      var item = e.target.closest(".sg-menu__item");
      if (!item || item.closest(".sg-menu") !== menu) return;
      clearTimeout(menu._sgT);
      menu._sgT = setTimeout(function () {
        items(menu).forEach(function (o) { if (o !== item && subOf(o)) closeSub(o); });
        if (subOf(item)) openSub(item, false);
      }, 120);
    });
    menu.addEventListener("keydown", function (e) {
      var cur = document.activeElement.closest && document.activeElement.closest(".sg-menu__item");
      if (cur && cur.closest(".sg-menu") !== menu) return;
      var en = items(menu), i = en.indexOf(cur), k = e.key, rtl = getComputedStyle(menu).direction === "rtl";
      var fwd = rtl ? "ArrowLeft" : "ArrowRight", back = rtl ? "ArrowRight" : "ArrowLeft";
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (k === "ArrowDown") { e.preventDefault(); rove(menu, en[i < 0 ? 0 : (i + 1) % en.length]); }
      else if (k === "ArrowUp") { e.preventDefault(); rove(menu, en[i < 0 ? en.length - 1 : (i - 1 + en.length) % en.length]); }
      else if (k === "Home") { e.preventDefault(); rove(menu, en[0]); }
      else if (k === "End") { e.preventDefault(); rove(menu, en[en.length - 1]); }
      else if (k === fwd && cur && subOf(cur)) { e.preventDefault(); openSub(cur, true); }
      else if ((k === back || k === "Escape") && menu.classList.contains("sg-menu--sub")) {
        e.preventDefault();
        var parentItem = S.$$(".sg-menu__item[aria-controls='" + menu.id + "']", document)[0];
        if (parentItem) closeSub(parentItem, true);
      }
      else if (k === "Enter" || k === " ") { if (!cur) return; e.preventDefault(); activate(cur, menu); }
      else if (k.length === 1 && /\S/.test(k)) {
        buf += k.toLowerCase(); clearTimeout(bufT); bufT = setTimeout(function () { buf = ""; }, 600);
        var pool = en, start = i + 1;
        if (buf.length > 1 && buf.split("").every(function (c) { return c === buf[0]; })) buf = buf[0];
        var hit = null, n = pool.length, j;
        for (j = 0; j < n; j++) {
          var cand = pool[(start + j) % n];
          if (cand.textContent.trim().toLowerCase().indexOf(buf) === 0) { hit = cand; break; }
        }
        if (hit) { e.preventDefault(); rove(menu, hit); }
      }
    });
    menu.addEventListener("focusin", function (e) {
      var item = e.target.closest && e.target.closest(".sg-menu__item");
      if (!item || item.closest(".sg-menu") !== menu) return;
      S.$$(".sg-menu__item", menu).forEach(function (o) { if (o.closest(".sg-menu") === menu) o.tabIndex = o === item ? 0 : -1; });
    });
  }

  S.menu = {
    items: items,
    focusFirst: function (menu, which) {
      setup(menu);
      var en = items(menu);
      if (which === "none") { menu.focus({ preventScroll: true }); return; }
      var pick = which === "last" ? en[en.length - 1] : en.filter(function (i) { return i.getAttribute("aria-selected") === "true"; })[0] || en[0];
      if (pick) rove(menu, pick); else menu.focus();
    }
  };
  document.addEventListener("focusin", function (e) {
    S.$$(".sg-menu--sub:not([hidden])").forEach(function (sub) {
      var p = S.$$(".sg-menu__item[aria-controls='" + sub.id + "']")[0];
      if (!p || sub.contains(e.target) || p.contains(e.target)) return;
      if (p.closest(".sg-menu") && p.closest(".sg-menu").contains(e.target)) closeSub(p);
    });
  });
  S.register(function (root) { S.$$(".sg-menu", root).forEach(setup); });
})();

/* modal */
(function () {
  var S = window.Singularity, stack = [];
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
  var ROOT = ".sg-modal,.sg-dialog";
  function pre(m) { return m.classList.contains("sg-dialog") ? "sg-dialog" : "sg-modal"; }
  function part(m, n) { return m.querySelector("." + pre(m) + "__" + n); }
  function isInline(m) { return m.classList.contains("sg-modal--inline") || m.classList.contains("sg-dialog--inline"); }
  function closable(m) { return m.getAttribute("data-closable") !== "false" && !m.hasAttribute("data-persistent"); }
  function inertSiblings(m, on) {
    var n = m;
    while (n && n !== document.body) {
      Array.prototype.forEach.call(n.parentNode.children, function (s) {
        if (s === n || s.tagName === "SCRIPT" || s.tagName === "STYLE") return;
        if (on) { if (!s.hasAttribute("inert")) { s.setAttribute("inert", ""); s.setAttribute("data-sg-inert", ""); } }
        else if (s.hasAttribute("data-sg-inert")) { s.removeAttribute("inert"); s.removeAttribute("data-sg-inert"); }
      });
      n = n.parentNode;
    }
  }
  function initialFocus(m) {
    var f = m.querySelector("[autofocus],[data-sg-initial]");
    if (f) return f;
    var isDialog = pre(m) === "sg-dialog" || m.classList.contains("sg-modal--confirm");
    var actions = part(m, pre(m) === "sg-dialog" ? "actions" : "footer");
    if (isDialog) return (actions && (actions.querySelector(".sg-btn--secondary,.sg-btn--ghost") || S.$$(FOCUSABLE, actions)[0])) || part(m, "panel");
    return S.$$(FOCUSABLE, part(m, "body"))[0] || S.$$(FOCUSABLE, actions)[0] || part(m, "close") || part(m, "panel");
  }
  function open(m, opener) {
    if (typeof m === "string") m = document.getElementById(m);
    if (!m || !m.hidden) return;
    m._opener = opener || document.activeElement;
    m.hidden = false;
    m.style.zIndex = "calc(var(--layer-modal) + " + stack.length + ")";
    stack.push(m);
    inertSiblings(m, true);
    document.body.style.overflow = "hidden";
    var p = part(m, "panel"); p.tabIndex = -1;
    var alert = pre(m) === "sg-dialog" || m.classList.contains("sg-modal--confirm");
    if (!p.hasAttribute("role")) p.setAttribute("role", alert ? "alertdialog" : "dialog");
    p.setAttribute("aria-modal", "true");
    var t = part(m, "title");
    if (t) { if (!t.id) t.id = m.id + "-title"; p.setAttribute("aria-labelledby", t.id); }
    var d = part(m, "desc"); if (d) { if (!d.id) d.id = m.id + "-desc"; p.setAttribute("aria-describedby", d.id); }
    var b = part(m, "body");
    if (b && b.scrollHeight > b.clientHeight && !b.hasAttribute("tabindex")) { b.tabIndex = 0; if (t) b.setAttribute("aria-labelledby", t.id); b.setAttribute("role", "region"); }
    var f = initialFocus(m);
    setTimeout(function () { (f || p).focus(); }, 0);
    S.emit(m, "open", {});
  }
  function close(m) {
    if (typeof m === "string") m = document.getElementById(m);
    if (!m) return;
    if (isInline(m)) { S.emit(m, "close", {}); return; }
    if (m.hidden) return;
    m.hidden = true;
    inertSiblings(m, false);
    stack = stack.filter(function (x) { return x !== m; });
    if (!stack.length) document.body.style.overflow = "";
    if (m._opener && m._opener.focus && document.contains(m._opener)) m._opener.focus();
    S.emit(m, "close", {});
  }
  S.modal = { open: open, close: close };
  document.addEventListener("click", function (e) {
    var o = e.target.closest("[data-sg-open]");
    if (o) { e.preventDefault(); open(o.getAttribute("data-sg-open"), o); return; }
    var c = e.target.closest("[data-sg-close]");
    if (c) { close(c.closest(ROOT)); return; }
    var sc = e.target.classList && (e.target.classList.contains("sg-modal__scrim") || e.target.classList.contains("sg-dialog__scrim")) && e.target;
    if (sc) {
      var m = sc.closest(ROOT);
      if (pre(m) === "sg-modal" && closable(m)) close(m);
    }
  });
  document.addEventListener("keydown", function (e) {
    var m = stack[stack.length - 1];
    if (!m) return;
    if (e.key === "Escape" && closable(m)) { e.preventDefault(); close(m); return; }
    if (e.key !== "Tab") return;
    var p = part(m, "panel");
    var f = S.$$(FOCUSABLE, p).filter(function (x) { return x.getClientRects().length > 0; });
    if (!f.length) { e.preventDefault(); p.focus(); return; }
    var first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (e.shiftKey && (a === first || a === p || !p.contains(a))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (a === last || !p.contains(a))) { e.preventDefault(); first.focus(); }
  });
})();

/* nav */
(function () {
  var S = window.Singularity;
  function fit(n) {
    var bar = n.querySelector(".sg-nav__bar");
    if (!bar || n.getAttribute("data-compact") === "true") return;
    n.removeAttribute("data-fit");
    var links = n.querySelector(".sg-nav__links");
    if (bar.scrollWidth > bar.clientWidth + 1 || (links && links.scrollWidth > links.clientWidth + 1)) n.setAttribute("data-fit", "compact");
  }
  function navSetup(n) {
    if (n._sgInit) return; n._sgInit = true;
    fit(n);
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { fit(n); }); ro.observe(n); var b = n.querySelector(".sg-nav__bar"); if (b) ro.observe(b); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(n); });
    var toggle = n.querySelector(".sg-nav__toggle"), last = window.scrollY;
    if (toggle) {
      toggle.setAttribute("aria-expanded", n.getAttribute("data-open") === "true" ? "true" : "false");
      toggle.addEventListener("click", function () {
        var open = n.getAttribute("data-open") !== "true";
        n.setAttribute("data-open", open ? "true" : "false"); toggle.setAttribute("aria-expanded", String(open));
      });
      n.addEventListener("keydown", function (e) { if (e.key === "Escape" && n.getAttribute("data-open") === "true") { n.setAttribute("data-open", "false"); toggle.setAttribute("aria-expanded", "false"); toggle.focus(); } });
      var t0 = performance.now();
      document.addEventListener("click", function away(e) {
        if (!n.isConnected) { document.removeEventListener("click", away); return; }
        if (e.timeStamp <= t0) return;
        if (!n.contains(e.target) && n.getAttribute("data-open") === "true") { n.setAttribute("data-open", "false"); toggle.setAttribute("aria-expanded", "false"); }
      });
    }
    if (n.hasAttribute("data-autohide")) {
      document.documentElement.style.setProperty("--sg-nav-offset", "calc(var(--control-lg) + var(--space-24))");
      window.addEventListener("scroll", function () {
        var y = window.scrollY, dy = y - last;
        if (Math.abs(dy) < 8) return;
        var focusInside = n.contains(document.activeElement), open = n.getAttribute("data-open") === "true";
        var hide = y > 120 && dy > 0 && !focusInside && !open;
        n.setAttribute("data-hidden", hide ? "true" : "false");
        document.documentElement.style.setProperty("--sg-nav-offset", hide ? "0px" : "calc(var(--control-lg) + var(--space-24))");
        last = y;
      }, { passive: true });
      n.addEventListener("focusin", function () { n.setAttribute("data-hidden", "false"); document.documentElement.style.setProperty("--sg-nav-offset", "calc(var(--control-lg) + var(--space-24))"); });
    }
  }
  function subSetup(s) {
    if (s._sgInit) return; s._sgInit = true;
    var links = S.$$(".sg-subnav__link", s);
    var map = links.map(function (a) { return document.getElementById((a.getAttribute("href") || "").split("/").pop().replace(/^#/, "")); });
    var shown = -1;
    function mark(i, quiet) {
      links.forEach(function (a, j) { if (j === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      if (links[i] && s.scrollWidth > s.clientWidth) s.scrollLeft = links[i].offsetLeft - (s.clientWidth - links[i].offsetWidth) / 2;
      if (i !== shown) { shown = i; if (!quiet && map[i]) S.emit(s, "section", { id: map[i].id, index: i }); }
    }
    function offset() { return Math.max(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0, (s.offsetHeight || 0) + 24) + 4; }
    function spy() {
      if (!s.isConnected) { window.removeEventListener("scroll", spy); return; }
      var y = offset(), cur = 0, end = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      map.forEach(function (sec, i) { if (sec && sec.getBoundingClientRect().top <= y) cur = i; });
      if (end) map.forEach(function (sec, i) { if (sec) cur = i; });
      mark(cur);
    }
    window.addEventListener("scroll", spy, { passive: true });
    links.forEach(function (a, i) { a.addEventListener("click", function () { mark(i, true); }); });
    spy();
  }
  S.register(function (root) { S.$$(".sg-nav", root).forEach(navSetup); S.$$(".sg-subnav[data-sg-spy]", root).forEach(subSetup); });
})();

/* pagination */
(function () {
  var S = window.Singularity;
  function pages(cur, total) {
    var set = {}, out = [];
    [1, total, cur - 1, cur, cur + 1].forEach(function (p) { if (p >= 1 && p <= total) set[p] = 1; });
    var keys = Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
    keys.forEach(function (p, idx) { if (idx && p - keys[idx - 1] > 1) out.push(p - keys[idx - 1] === 2 ? p - 1 : "gap"); out.push(p); });
    return out;
  }
  function render(el) {
    var total = parseInt(el.getAttribute("data-total"), 10), cur = parseInt(el.getAttribute("data-page"), 10) || 1;
    var sm = el.classList.contains("sg-pager--sm") ? " sg-btn--sm" : "";
    var h = '<button type="button" class="sg-btn sg-btn--secondary sg-btn--icon' + sm + ' sg-pager__nav" data-go="' + (cur - 1) + '" data-dir="prev" aria-label="Previous page"' + (cur <= 1 ? " disabled" : "") + ">" + S.icons.prev + "</button>";
    pages(cur, total).forEach(function (p) {
      if (p === "gap") h += '<span class="sg-pager__gap" aria-hidden="true">…</span>';
      else h += '<button type="button" class="sg-btn sg-btn--ghost' + sm + ' sg-pager__page" data-go="' + p + '" aria-label="Page ' + p + '"' + (p === cur ? ' aria-current="page"' : "") + ">" + p + "</button>";
    });
    h += '<span class="sg-pager__status">Page ' + cur + " of " + total + "</span>";
    h += '<button type="button" class="sg-btn sg-btn--secondary sg-btn--icon' + sm + ' sg-pager__nav" data-go="' + (cur + 1) + '" data-dir="next" aria-label="Next page"' + (cur >= total ? " disabled" : "") + ">" + S.icons.next + "</button>";
    el.innerHTML = h;
  }
  function visible(b) { return b && !b.disabled && b.getClientRects().length > 0; }
  S.register(function (root) {
    S.$$(".sg-pager[data-total]", root).forEach(function (el) {
      if (el._sgInit) return; el._sgInit = true;
      if (el.tagName !== "NAV" && !el.getAttribute("role")) el.setAttribute("role", "navigation");
      if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", "Pagination");
      render(el);
      el.addEventListener("click", function (e) {
        var b = e.target.closest("[data-go]"); if (!b || b.disabled || !el.contains(b)) return;
        var n = parseInt(b.getAttribute("data-go"), 10), dir = b.getAttribute("data-dir");
        el.setAttribute("data-page", n); render(el);
        var f = dir ? el.querySelector('[data-dir="' + dir + '"]') : el.querySelector('.sg-pager__page[data-go="' + n + '"]');
        if (!visible(f)) f = el.querySelector(dir === "prev" ? '[data-dir="next"]' : '[data-dir="prev"]');
        if (visible(f)) f.focus();
        S.emit(el, "pagechange", { page: n });
      });
    });
  });
})();

/* popover */
(function () {
  var S = (window.Singularity = window.Singularity || {});
  var sheetMq = window.matchMedia("(max-width: 39.99rem)");
  var openList = [], scrim;

  function rtl(el) { return getComputedStyle(el).direction === "rtl"; }

  function fixedBox(el) {
    for (var p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      var cs = getComputedStyle(p);
      if ((cs.transform && cs.transform !== "none") || (cs.perspective && cs.perspective !== "none") || (cs.filter && cs.filter !== "none") || /paint|layout|strict|content/.test(cs.contain || "") || /transform/.test(cs.willChange || "")) {
        var r = p.getBoundingClientRect();
        return { x: r.left + p.clientLeft, y: r.top + p.clientTop, w: p.clientWidth, h: p.clientHeight };
      }
    }
    return null;
  }

  function safe(name) { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sg-safe-" + name)) || 0; }

  S.position = function (anchor, el, o) {
    o = o || {};
    var gap = o.gap == null ? 8 : o.gap, margin = 8, pad = o.margin == null ? margin : o.margin;
    var vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    var ar = anchor.getBoundingClientRect(), box = getComputedStyle(el).position === "fixed" ? fixedBox(el) : null;
    if (box) { vw = box.w; vh = box.h; }
    var padT = Math.max(pad, box ? 0 : safe("top")), padB = Math.max(pad, box ? 0 : safe("bottom")), padL = Math.max(pad, box ? 0 : safe("left")), padR = Math.max(pad, box ? 0 : safe("right"));
    var ox = box ? box.x : 0, oy = box ? box.y : 0;
    var a = { left: ar.left - ox, right: ar.right - ox, top: ar.top - oy, bottom: ar.bottom - oy, width: ar.width, height: ar.height };
    el.style.maxHeight = ""; el.style.minWidth = ""; el.style.maxWidth = "";
    if (o.sameWidth) el.style.minWidth = Math.min(a.width, vw - padL - padR) + "px";
    if (el.offsetWidth > vw - padL - padR) { el.style.maxWidth = Math.max(vw - padL - padR, 0) + "px"; el.style.minWidth = Math.min(parseFloat(getComputedStyle(el).minWidth) || 0, vw - padL - padR) + "px"; }
    var t = el.getBoundingClientRect();
    var want = o.placement || "bottom", align = o.align || "start";
    var dir = rtl(el);
    var side = want === "start" ? (dir ? "right" : "left") : want === "end" ? (dir ? "left" : "right") : want;
    var opp = { top: "bottom", bottom: "top", left: "right", right: "left" };
    function room(s) {
      return s === "top" ? a.top - gap - padT : s === "bottom" ? vh - a.bottom - gap - padB : s === "left" ? a.left - gap - padL : vw - a.right - gap - padR;
    }
    function need(s) { return s === "top" || s === "bottom" ? t.height : t.width; }
    if (o.flip !== false && room(side) < need(side) && room(opp[side]) > room(side)) side = opp[side];
    var vertical = side === "top" || side === "bottom", top, left;
    if (vertical) {
      top = side === "bottom" ? a.bottom + gap : a.top - gap - t.height;
      var rs = dir && align !== "center";
      var al = align === "center" ? "center" : (align === "start") !== rs ? "start" : "end";
      left = al === "center" ? a.left + a.width / 2 - t.width / 2 : al === "start" ? a.left : a.right - t.width;
    } else {
      left = side === "right" ? a.right + gap : a.left - gap - t.width;
      top = align === "center" ? a.top + a.height / 2 - t.height / 2 : align === "end" ? a.bottom - t.height : a.top;
    }
    if (vertical) {
      var avail = room(side);
      if (t.height > avail) { el.style.maxHeight = Math.max(avail, 96) + "px"; t = el.getBoundingClientRect(); if (side === "top") top = a.top - gap - t.height; }
    } else if (top + t.height > vh - padB) {
      top = Math.max(padT, vh - padB - t.height);
    }
    if (t.height > vh - padT - padB) { el.style.maxHeight = Math.max(vh - padT - padB, 0) + "px"; t = el.getBoundingClientRect(); }
    left = Math.max(padL, Math.min(vw - t.width - padR, left));
    top = Math.max(padT, Math.min(vh - padB - t.height, top));
    el.style.top = top + "px"; el.style.left = left + "px";
    el.style.insetInlineStart = ""; el.style.right = "auto"; el.style.bottom = "auto";
    var name = side === "left" ? (dir ? "end" : "start") : side === "right" ? (dir ? "start" : "end") : side;
    el.setAttribute("data-placement", name);
    return name;
  };

  function sheet(el) { return sheetMq.matches && !el.classList.contains("sg-popover--static") && !el.closest("[data-sg-contained]"); }
  function focusable(el) {
    return S.$$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])', el)[0];
  }
  function triggerOf(pop) { return pop._sgTrigger || document.querySelector('[data-sg-popover="' + pop.id + '"]'); }
  function place(pop) {
    var tr = triggerOf(pop);
    if (!tr || sheet(pop)) { ["top", "left", "right", "bottom", "maxHeight", "minWidth"].forEach(function (k) { pop.style[k] = ""; }); return; }
    S.position(tr, pop, { placement: pop.getAttribute("data-sg-placement") || tr.getAttribute("data-sg-placement") || "bottom", align: pop.getAttribute("data-sg-align") || tr.getAttribute("data-sg-align") || "start", sameWidth: pop.hasAttribute("data-sg-same-width"), flip: pop.getAttribute("data-sg-flip") !== "false", gap: parseInt(pop.getAttribute("data-sg-gap") || "8", 10) });
  }
  function reposition() { openList.forEach(place); }
  function isOpen(pop) { return pop.getAttribute("data-open") === "true"; }

  function open(pop, how) {
    if (isOpen(pop)) return;
    var tr = triggerOf(pop);
    pop._sgTrigger = tr;
    openList.slice().forEach(function (p) { if (!p.contains(tr) && !tr.contains(p)) close(p, false); });
    pop.hidden = false;
    place(pop);
    pop.setAttribute("data-open", "true");
    if (tr) tr.setAttribute("aria-expanded", "true");
    if (sheet(pop)) {
      scrim = document.createElement("div"); scrim.className = "sg-popover__scrim";
      scrim.addEventListener("click", function () { close(pop, true); });
      if (pop.parentNode) pop.parentNode.insertBefore(scrim, pop);
    }
    openList.push(pop);
    if (how !== "silent") {
      var m = pop.querySelector(".sg-menu");
      if (m && S.menu) S.menu.focusFirst(m, how === "last" ? "last" : how === "pointer" ? "none" : "first");
      else { var f = focusable(pop); if (!f) { pop.tabIndex = -1; f = pop; } f.focus({ preventScroll: true }); }
    }
    S.emit(pop, "open", {});
  }

  function close(pop, refocus) {
    if (!isOpen(pop)) return;
    var tr = pop._sgTrigger;
    pop.removeAttribute("data-open");
    pop.hidden = true;
    if (scrim) { scrim.remove(); scrim = null; }
    if (tr) tr.setAttribute("aria-expanded", "false");
    openList = openList.filter(function (p) { return p !== pop; });
    if (refocus && tr) tr.focus();
    S.emit(pop, "close", {});
  }

  function toggle(pop, how) { isOpen(pop) ? close(pop, how !== "pointer") : open(pop, how); }

  function setup(tr) {
    if (tr._sgInit) return; tr._sgInit = true;
    var pop = document.getElementById(tr.getAttribute("data-sg-popover"));
    if (!pop) return;
    var hasMenu = pop.querySelector(".sg-menu");
    var lb = hasMenu && hasMenu.getAttribute("role") === "listbox";
    tr.setAttribute("aria-haspopup", tr.getAttribute("aria-haspopup") || (lb ? "listbox" : hasMenu ? "menu" : "dialog"));
    tr.setAttribute("aria-expanded", "false");
    tr.setAttribute("aria-controls", pop.id);
    if (!pop.hasAttribute("role") && !hasMenu) pop.setAttribute("role", "dialog");
    pop.hidden = !pop.hasAttribute("data-sg-open");
    pop._sgTrigger = tr;
    tr.addEventListener("click", function (e) { if (tr.disabled || tr.getAttribute("aria-disabled") === "true") return; toggle(pop, e.detail === 0 ? "first" : "pointer"); });
    tr.addEventListener("keydown", function (e) {
      if (!hasMenu || isOpen(pop)) return;
      if (e.key === "ArrowDown") { e.preventDefault(); open(pop, "first"); }
      else if (e.key === "ArrowUp") { e.preventDefault(); open(pop, "last"); }
    });
    if (pop.hasAttribute("data-sg-open")) { pop.removeAttribute("data-sg-open"); pop.hidden = true; setTimeout(function () { open(pop, "silent"); }); }
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !openList.length) return;
    var top = openList[openList.length - 1];
    if (e.defaultPrevented) return;
    e.preventDefault(); close(top, true);
  });
  document.addEventListener("pointerdown", function (e) {
    openList.slice().forEach(function (p) {
      if (p.contains(e.target) || (p._sgTrigger && p._sgTrigger.contains(e.target))) return;
      if (e.target.closest && e.target.closest(".sg-menu--sub")) return;
      close(p, false);
    });
  });
  document.addEventListener("focusin", function (e) {
    openList.slice().forEach(function (p) {
      if (p.contains(e.target) || (p._sgTrigger && p._sgTrigger.contains(e.target))) return;
      close(p, false);
    });
  });
  document.addEventListener("sg:select", function (e) {
    var pop = e.target.closest && e.target.closest(".sg-popover");
    if (pop && !(e.detail && e.detail.keepOpen)) close(pop, true);
  });
  window.addEventListener("resize", reposition);
  window.addEventListener("scroll", function (e) { if (!openList.some(function (p) { return p.contains(e.target); })) reposition(); }, true);
  sheetMq.addEventListener && sheetMq.addEventListener("change", function () { openList.slice().forEach(function (p) { close(p, false); }); });

  S.popover = { init: setup, open: open, close: close, toggle: toggle, isOpen: isOpen, reposition: reposition };
  S.register(function (root) { S.$$("[data-sg-popover]", root).forEach(setup); });
})();

/* segmented */
(function () {
  var S = window.Singularity;
  function moveThumb(group, item) {
    if (!item) return;
    var g = group.getBoundingClientRect(), r = item.getBoundingClientRect();
    group.style.setProperty("--sg-x", (r.left - g.left - group.clientLeft + group.scrollLeft) + "px");
    group.style.setProperty("--sg-w", r.width + "px");
  }
  S.pillGroup = function (group, itemSel, selAttr, onSelect) {
    function items() { return S.$$(itemSel, group).filter(function (i) { return !i.disabled && i.getAttribute("aria-disabled") !== "true"; }); }
    function selected() { return group.querySelector(itemSel + "[" + selAttr + '="true"]'); }
    function reveal(item) {
      if (group.scrollWidth <= group.clientWidth + 1) return;
      var g = group.getBoundingClientRect(), r = item.getBoundingClientRect(), pad = parseFloat(getComputedStyle(group).paddingLeft) || 0;
      var behind = r.left - (g.left + group.clientLeft + pad), ahead = r.right - (g.right - group.clientLeft - pad);
      if (behind < 0) group.scrollBy({ left: behind, behavior: "auto" });
      else if (ahead > 0) group.scrollBy({ left: ahead, behavior: "auto" });
      var room = group.scrollWidth - group.clientWidth, rtl = getComputedStyle(group).direction === "rtl";
      if (!item.nextElementSibling) group.scrollLeft = rtl ? -room : room;
      else if (!item.previousElementSibling) group.scrollLeft = 0;
    }
    function sync() {
      var sel = selected();
      moveThumb(group, sel);
      group.setAttribute("data-sg-ready", "");
    }
    function select(item, focus) {
      S.$$(itemSel, group).forEach(function (i) {
        var on = i === item;
        i.setAttribute(selAttr, on ? "true" : "false");
        i.tabIndex = on ? 0 : -1;
      });
      if (focus) item.focus({ preventScroll: true });
      sync();
      reveal(item);
      onSelect(item);
    }
    group._sgSelect = select;
    group.addEventListener("click", function (e) {
      var i = e.target.closest(itemSel);
      if (i && group.contains(i) && !i.disabled && i.getAttribute("aria-disabled") !== "true") select(i, false);
    });
    group.addEventListener("keydown", function (e) {
      var list = items(), cur = list.indexOf(document.activeElement), n = list.length;
      if (cur < 0) return;
      var next = null;
      var horiz = group.getAttribute("aria-orientation") !== "vertical";
      if (e.key === (horiz ? "ArrowRight" : "ArrowDown")) next = list[(cur + 1) % n];
      else if (e.key === (horiz ? "ArrowLeft" : "ArrowUp")) next = list[(cur - 1 + n) % n];
      else if (e.key === "Home") next = list[0];
      else if (e.key === "End") next = list[n - 1];
      if (next) { e.preventDefault(); select(next, true); }
    });
    var cur = selected() || items()[0];
    S.$$(itemSel, group).forEach(function (i) { i.tabIndex = i === cur ? 0 : -1; });
    if (cur && !selected()) cur.setAttribute(selAttr, "true");
    sync();
    function resync() { sync(); var s = selected(); if (s) reveal(s); sync(); }
    window.addEventListener("resize", resync);
    if (window.ResizeObserver) new ResizeObserver(resync).observe(group);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
    return { sync: sync };
  };
  S.register(function (root) {
    S.$$(".sg-segmented", root).forEach(function (g) {
      if (g._sgInit) return; g._sgInit = true;
      if (!g.getAttribute("role")) g.setAttribute("role", "radiogroup");
      S.pillGroup(g, ".sg-segmented__item", "aria-checked", function (item) {
        S.emit(g, "change", { value: item.getAttribute("data-value") || item.textContent.trim() });
      });
    });
  });
})();

/* select */
(function () {
  var S = (window.Singularity = window.Singularity || {});
  var uid = 0;
  function setup(w) {
    if (w._sgInit) return; w._sgInit = true;
    var trig = w.querySelector(".sg-select__trigger"), pop = w.querySelector(".sg-popover"), menu = w.querySelector(".sg-menu");
    var val = w.querySelector(".sg-select__value"), hidden = w.querySelector('input[type="hidden"]'), label = w.querySelector(".sg-field__label");
    var id = "sg-sel-" + (++uid);
    trig.id = trig.id || id; pop.id = pop.id || id + "-pop"; menu.id = menu.id || id + "-list";
    label.id = label.id || id + "-label"; val.id = val.id || id + "-value";
    trig.setAttribute("data-sg-popover", pop.id);
    trig.setAttribute("aria-labelledby", label.id + " " + val.id);
    pop.setAttribute("data-sg-same-width", ""); pop.setAttribute("data-sg-gap", "4");
    menu.setAttribute("role", "listbox"); menu.setAttribute("aria-labelledby", label.id);
    if (S.popover) S.popover.init(trig);
    var opts = S.$$(".sg-menu__item", menu);
    opts.forEach(function (o) {
      o.setAttribute("role", "option");
      if (!o.hasAttribute("aria-selected")) o.setAttribute("aria-selected", "false");
      if (!o.querySelector(".sg-menu__mark")) {
        var m = document.createElement("span"); m.className = "sg-menu__mark"; m.setAttribute("aria-hidden", "true");
        var t = document.createElement("span"); t.className = "sg-menu__text";
        while (o.firstChild) t.appendChild(o.firstChild);
        o.appendChild(m); o.appendChild(t);
      }
    });
    function sync() {
      var inv = w.getAttribute("data-invalid") === "true";
      inv ? trig.setAttribute("aria-invalid", "true") : trig.removeAttribute("aria-invalid");
    }
    function render() {
      var sel = opts.filter(function (o) { return o.getAttribute("aria-selected") === "true"; })[0];
      var text = sel ? sel.textContent.trim() : "";
      val.textContent = text;
      w.setAttribute("data-filled", text ? "true" : "false");
      if (hidden) hidden.value = sel ? (sel.getAttribute("data-value") || text) : "";
      sync();
    }
    pop.addEventListener("sg:open", function () { w.setAttribute("data-open", "true"); });
    pop.addEventListener("sg:close", function () { w.setAttribute("data-open", "false"); });
    pop.addEventListener("sg:select", function (e) {
      render();
      S.emit(w, "change", { value: hidden ? hidden.value : val.textContent });
      e.stopPropagation();
      S.popover.close(pop, true);
    });
    trig.addEventListener("keydown", function (e) {
      if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || e.key === " " || S.popover.isOpen(pop)) return;
      var k = e.key.toLowerCase();
      var hit = S.menu.items(menu).filter(function (o) { return o.textContent.trim().toLowerCase().indexOf(k) === 0; })[0];
      if (!hit) return;
      e.preventDefault();
      S.popover.open(pop, "silent");
      hit.focus();
    });
    new MutationObserver(sync).observe(w, { attributes: true, attributeFilter: ["data-invalid"] });
    render();
  }
  S.register(function (root) { S.$$(".sg-select", root).forEach(setup); });
})();

/* sidenav */
(function () {
  var S = window.Singularity;
  function setup(n) {
    if (n._sgInit) return; n._sgInit = true;
    var toggle = n.querySelector(".sg-sidenav__toggle");
    if (toggle) toggle.addEventListener("click", function () {
      var open = n.getAttribute("data-open") !== "true";
      n.setAttribute("data-open", open ? "true" : "false"); toggle.setAttribute("aria-expanded", String(open));
    });
    n.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || n.getAttribute("data-open") !== "true" || !toggle || getComputedStyle(toggle).display === "none") return;
      n.setAttribute("data-open", "false"); toggle.setAttribute("aria-expanded", "false"); toggle.focus();
    });
    var cur = n.querySelector('[aria-current="page"]');
    if (cur && n.scrollHeight > n.clientHeight) n.scrollTop = Math.max(0, cur.offsetTop - n.clientHeight / 2 + cur.offsetHeight / 2);
  }
  S.register(function (root) { S.$$(".sg-sidenav", root).forEach(setup); });
})();

/* tabs */
(function () {
  var S = window.Singularity;
  S.register(function (root) {
    S.$$(".sg-tabs", root).forEach(function (t) {
      if (t._sgInit) return; t._sgInit = true;
      var list = t.querySelector(".sg-tabs__list");
      var tabs = S.$$(".sg-tabs__tab", list), panels = S.$$(".sg-tabs__panel", t);
      list.setAttribute("role", "tablist");
      tabs.forEach(function (tab, i) {
        var p = panels[i];
        tab.setAttribute("role", "tab");
        if (!tab.id) tab.id = S.uid("sg-tab");
        if (p) { if (!p.id) p.id = tab.id + "-panel"; tab.setAttribute("aria-controls", p.id); p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", tab.id); p.tabIndex = 0; }
      });
      function show(tab) {
        var idx = tabs.indexOf(tab);
        panels.forEach(function (p, i) { p.hidden = i !== idx; });
        var l = tab.parentNode; if (l.scrollWidth > l.clientWidth) l.scrollLeft = tab.offsetLeft - (l.clientWidth - tab.offsetWidth) / 2;
        S.emit(t, "change", { index: idx, id: tab.id });
      }
      var pg = S.pillGroup(list, ".sg-tabs__tab", "aria-selected", show);
      var sel = list.querySelector('[aria-selected="true"]') || tabs[0];
      show(sel);
    });
  });
})();

/* tag */
(function () {
  var S = window.Singularity;
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("button.sg-tag[aria-pressed]");
    if (t && !t.disabled && !t.hasAttribute("data-manual")) {
      var on = t.getAttribute("aria-pressed") !== "true";
      t.setAttribute("aria-pressed", on ? "true" : "false");
      S.emit(t, "tag-toggle", { pressed: on });
      return;
    }
    var r = e.target.closest && e.target.closest(".sg-tag__remove");
    if (r) removeTag(r);
  });
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Delete" || e.key === "Backspace") && e.target.classList && e.target.classList.contains("sg-tag__remove")) {
      e.preventDefault();
      removeTag(e.target);
    }
  });
  function removeTag(btn) {
    var tag = btn.closest(".sg-tag");
    if (!tag) return;
    var all = S.$$(".sg-tag__remove", tag.parentNode);
    var i = all.indexOf(btn);
    var next = all[i + 1] || all[i - 1];
    var host = tag.parentNode;
    var ev = new CustomEvent("sg:tag-remove", { bubbles: true, cancelable: true, detail: { tag: tag } });
    if (!tag.dispatchEvent(ev)) return;
    tag.remove();
    if (next) next.focus();
    else if (host) { if (!host.hasAttribute("tabindex")) host.setAttribute("tabindex", "-1"); host.focus(); }
  }
})();

/* toast */
(function () {
  var S = window.Singularity, MAX = 3, region, polite, assertive;
  var LABEL = { info: "Information", success: "Success", warning: "Warning", danger: "Error" };
  var X = '<button type="button" class="sg-btn sg-btn--ghost sg-btn--sm sg-btn--icon sg-toast__close" aria-label="Dismiss">';
  function ensure() {
    if (region && region.isConnected) return;
    region = document.createElement("div");
    region.className = "sg-toasts"; region.setAttribute("role", "region"); region.setAttribute("aria-label", "Notifications");
    region.innerHTML = '<div class="sg-toasts__group" aria-live="polite" aria-relevant="additions"></div><div class="sg-toasts__group" aria-live="assertive" aria-relevant="additions"></div>';
    polite = region.children[0]; assertive = region.children[1];
    document.body.appendChild(region);
  }
  function dismiss(el) {
    if (!el || !el.parentNode || el.getAttribute("data-leaving") === "true") return;
    var back = el.contains(document.activeElement) && el._from && document.contains(el._from) ? el._from : null;
    el.setAttribute("data-leaving", "true");
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var done = function () { el.remove(); };
    if (reduce) done(); else { el.addEventListener("animationend", done); setTimeout(done, 400); }
    if (back) back.focus();
  }
  function fit(keep) {
    var cs = getComputedStyle(document.documentElement), room = window.innerHeight - 48 - (parseFloat(cs.getPropertyValue("--sg-safe-top")) || 0) - (parseFloat(cs.getPropertyValue("--sg-safe-bottom")) || 0), list = Array.prototype.slice.call(region.querySelectorAll(".sg-toast:not([data-leaving])"));
    while (list.length > 1 && region.getBoundingClientRect().height > room) {
      var old = list.filter(function (x) { return x !== keep; })[0];
      if (!old) break;
      list.splice(list.indexOf(old), 1); old.remove();
    }
  }
  S.toast = function (o) {
    ensure();
    var kind = o.kind === "error" ? "danger" : (o.kind || "info");
    var el = document.createElement("div");
    el.className = "sg-toast sg-toast--" + kind;
    var action = o.action ? '<button type="button" class="sg-btn sg-btn--ghost sg-btn--sm sg-toast__action"></button>' : "";
    el.innerHTML = '<span class="sg-toast__icon">' + S.icons[kind] + '</span><div class="sg-toast__body"><p class="sg-toast__title"><span class="sg-sr-only">' + LABEL[kind] + ". </span><span></span></p>" + (o.message ? '<p class="sg-toast__message"></p>' : "") + "</div>" + action + X + S.icons.close + "</button>";
    el.querySelector(".sg-toast__title span:last-child").textContent = o.title || "";
    if (o.message) el.querySelector(".sg-toast__message").textContent = o.message;
    if (o.action) el.querySelector(".sg-toast__action").textContent = o.action.label;
    var left = o.duration != null ? o.duration : (kind === "danger" ? 0 : 5000);
    var timer, t0, hovered = false, focused = false;
    function run() { clearTimeout(timer); if (!left || hovered || focused) return; t0 = Date.now(); timer = setTimeout(function () { dismiss(el); }, left); }
    function pause() { clearTimeout(timer); if (left && t0) { left = Math.max(1500, left - (Date.now() - t0)); t0 = 0; } }
    el.addEventListener("mouseenter", function () { hovered = true; pause(); });
    el.addEventListener("mouseleave", function () { hovered = false; run(); });
    el.addEventListener("focusin", function (e) { if (!el._from && e.relatedTarget && !el.contains(e.relatedTarget)) el._from = e.relatedTarget; focused = true; pause(); });
    el.addEventListener("focusout", function (e) { if (e.relatedTarget && el.contains(e.relatedTarget)) return; focused = false; run(); });
    el.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); dismiss(el); } });
    el.querySelector(".sg-toast__close").addEventListener("click", function () { dismiss(el); });
    if (o.action) el.querySelector(".sg-toast__action").addEventListener("click", function () { if (o.action.onClick) o.action.onClick(); dismiss(el); });
    (kind === "danger" ? assertive : polite).appendChild(el);
    var live = region.querySelectorAll(".sg-toast:not([data-leaving])");
    if (live.length > MAX) dismiss(Array.prototype.filter.call(live, function (x) { return x !== el && !x.classList.contains("sg-toast--danger"); })[0] || live[0]);
    fit(el);
    run();
    return { dismiss: function () { dismiss(el); }, el: el };
  };
  S.toast.clear = function () {
    if (!region) return;
    Array.prototype.forEach.call(region.querySelectorAll(".sg-toast"), function (t) { t.remove(); });
  };
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-sg-toast]");
    if (!t) return;
    S.toast({ kind: t.getAttribute("data-kind") || "info", title: t.getAttribute("data-sg-toast"), message: t.getAttribute("data-message") || "", action: t.hasAttribute("data-undo") ? { label: "Undo", onClick: function () { S.toast({ kind: "success", title: "Restored" }); } } : null });
  });
})();

/* tokenfield */
(function () {
  var S = window.Singularity;
  function setup(f) {
    if (f._sgInit) return; f._sgInit = true;
    var list = f.querySelector(".sg-tokenfield__list"), input = f.querySelector(".sg-tokenfield__input");
    var msg = f.querySelector(".sg-field__help"), live = f.querySelector("[data-sg-live]");
    var max = parseInt(f.getAttribute("data-max") || "0", 10), color = f.getAttribute("data-color") || "";
    list.setAttribute("role", "list");
    function values() { return S.$$(".sg-tag", list).map(function (t) { return t.getAttribute("data-value"); }); }
    function say(t) { if (live) live.textContent = t; }
    function sync() {
      f.setAttribute("data-filled", values().length || input.value ? "true" : "false");
      f.setAttribute("data-max-reached", max && values().length >= max ? "true" : "false");
    }
    function add(raw) {
      var v = raw.trim().replace(/,$/, "").trim();
      if (!v) return false;
      if (values().some(function (x) { return x.toLowerCase() === v.toLowerCase(); })) { say(v + " is already added"); f.setAttribute("data-invalid", "true"); return false; }
      if (max && values().length >= max) { say("Limit of " + max + " reached"); return false; }
      f.removeAttribute("data-invalid");
      var li = document.createElement("li");
      var tag = document.createElement("span");
      tag.className = "sg-tag sg-tag--removable" + (color ? " sg-tag--" + color : ""); tag.setAttribute("data-value", v);
      tag.appendChild(document.createTextNode(v));
      var b = document.createElement("button");
      b.type = "button"; b.className = "sg-tag__remove"; b.setAttribute("aria-label", "Remove " + v); b.innerHTML = S.icons.close;
      tag.appendChild(b); li.appendChild(tag); list.appendChild(li);
      say(v + " added");
      S.emit(f, "change", { values: values() });
      return true;
    }
    function remove(tag) {
      var v = tag.getAttribute("data-value"); tag.parentNode.remove(); say(v + " removed"); sync(); input.focus();
      S.emit(f, "change", { values: values() });
    }
    S.$$(".sg-tag", list).forEach(function (t) { t.parentNode.tagName === "LI" || (function () { var li = document.createElement("li"); t.parentNode.insertBefore(li, t); li.appendChild(t); })(); });
    f.addEventListener("click", function (e) {
      var b = e.target.closest(".sg-tag__remove");
      if (b) { remove(b.closest(".sg-tag")); return; }
      input.focus();
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === ",") { e.preventDefault(); if (add(input.value)) input.value = ""; sync(); }
      else if (e.key === "Backspace" && !input.value) { var t = S.$$(".sg-tag", list).pop(); if (t) remove(t); }
    });
    input.addEventListener("input", function () { f.removeAttribute("data-invalid"); sync(); });
    input.addEventListener("blur", function () { if (input.value && add(input.value)) input.value = ""; sync(); });
    input.addEventListener("paste", function (e) {
      var text = (e.clipboardData || window.clipboardData).getData("text");
      if (!/[,\n]/.test(text)) return;
      e.preventDefault();
      text.split(/[,\n]/).forEach(add); sync();
    });
    sync();
  }
  S.register(function (root) { S.$$(".sg-tokenfield", root).forEach(setup); });
})();

/* tooltip */
(function () {
  var S = (window.Singularity = window.Singularity || {});
  var tip, timer, current;
  var fine = function () { return window.matchMedia("(hover: hover) and (pointer: fine)").matches; };
  function make() {
    if (tip) return tip;
    tip = document.createElement("div");
    tip.className = "sg-tooltip"; tip.setAttribute("role", "tooltip"); tip.id = "sg-tooltip-live";
    tip.addEventListener("mouseleave", function (e) { if (!current || !current.contains(e.relatedTarget)) hide(); });
    document.body.appendChild(tip);
    return tip;
  }
  function show(el) {
    var text = el.getAttribute("data-sg-tooltip");
    if (!text) return;
    make(); current = el;
    tip.textContent = text;
    tip.classList.toggle("sg-tooltip--multi", text.length > 40 || text.indexOf("\n") > -1);
    tip.style.top = "0px"; tip.style.left = "0px";
    S.position(el, tip, { placement: el.getAttribute("data-sg-placement") || "top", align: "center", gap: 8 });
    el.setAttribute("aria-describedby", tip.id);
    tip.setAttribute("data-open", "true");
  }
  function hide() {
    clearTimeout(timer);
    if (current) current.removeAttribute("aria-describedby");
    current = null;
    if (tip) tip.removeAttribute("data-open");
  }
  function target(e) { return e.target.closest && e.target.closest("[data-sg-tooltip]"); }
  document.addEventListener("mouseover", function (e) {
    var el = target(e);
    if (!el || !fine() || el === current) return;
    clearTimeout(timer);
    var d = parseInt(el.getAttribute("data-sg-delay") || "300", 10);
    timer = setTimeout(function () { show(el); }, d);
  });
  document.addEventListener("mouseout", function (e) {
    var el = target(e);
    if (!el || el.contains(e.relatedTarget)) return;
    if (tip && tip.contains(e.relatedTarget)) return;
    if (document.activeElement === el && el.matches(":focus-visible")) { clearTimeout(timer); return; }
    hide();
  });
  document.addEventListener("focusin", function (e) {
    var el = target(e);
    if (el && e.target.matches(":focus-visible")) { clearTimeout(timer); show(el); }
  });
  document.addEventListener("focusout", function (e) { if (target(e)) hide(); });
  document.addEventListener("mousedown", function (e) { if (target(e)) hide(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && current) hide(); });
  window.addEventListener("scroll", hide, true);
  S.tooltip = { show: show, hide: hide };
})();
