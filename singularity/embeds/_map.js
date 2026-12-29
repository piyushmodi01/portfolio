(function () {
  var NS = "http://www.w3.org/2000/svg";
  window.SGMap = function (o) {
    var M = o.map, svg = o.svg, core = o.core, ins = o.ins, outs = o.outs, linkPair = o.link || null;
    var self = {}, wi = [], wo = [], wl = null, tok = 0;
    function rect(el) { var r = el.getBoundingClientRect(), m = M.getBoundingClientRect(); return { l: r.left - m.left, r: r.right - m.left, t: r.top - m.top, b: r.bottom - m.top, cx: (r.left + r.right) / 2 - m.left, cy: (r.top + r.bottom) / 2 - m.top }; }
    function path(a, b, v) {
      var d = v ? "M" + a.x + " " + a.y + " C " + a.x + " " + (a.y + b.y) / 2 + ", " + b.x + " " + (a.y + b.y) / 2 + ", " + b.x + " " + b.y
                : "M" + a.x + " " + a.y + " C " + (a.x + b.x) / 2 + " " + a.y + ", " + (a.x + b.x) / 2 + " " + b.y + ", " + b.x + " " + b.y;
      var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); svg.appendChild(p); return p;
    }
    self.build = function () {
      svg.innerHTML = ""; wi = []; wo = []; wl = null;
      var v = M.clientWidth < 620, h = rect(core);
      ins.forEach(function (el, i) { var r = rect(el), off = (i - (ins.length - 1) / 2) * 12; wi.push(path(v ? { x: r.cx, y: r.b } : { x: r.r, y: r.cy }, v ? { x: h.cx + off, y: h.t } : { x: h.l, y: h.cy + off }, v)); });
      outs.forEach(function (el, i) { var r = rect(el), off = (i - (outs.length - 1) / 2) * 12; wo.push(path(v ? { x: h.cx + off, y: h.b } : { x: h.r, y: h.cy + off }, v ? { x: r.cx, y: r.t } : { x: r.l, y: r.cy }, v)); });
      if (linkPair) { var a = rect(ins[linkPair[0]]), b = rect(ins[linkPair[1]]); wl = path({ x: a.cx, y: a.b }, { x: b.cx, y: b.t }, true); }
    };
    self.token = function () { return tok; };
    self.cancel = function () { tok++; svg.querySelectorAll("circle").forEach(function (c) { c.remove(); }); };
    self.wait = function (ms, tk) { return new Promise(function (res) { setTimeout(function () { res(tk === tok); }, ms); }); };
    function dot(p, dur, tk) {
      return new Promise(function (res) {
        var c = document.createElementNS(NS, "circle"); c.setAttribute("r", 5.5); c.setAttribute("class", "pdot"); svg.appendChild(c);
        var t0 = performance.now(), L = p.getTotalLength();
        (function step(now) {
          if (tk !== tok) { c.remove(); return res(false); }
          var q = Math.min(1, (now - t0) / dur), e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2, pt = p.getPointAtLength(L * e);
          c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y); c.style.opacity = Math.min(1, q * 8, (1 - q) * 8 + .25);
          if (q < 1) requestAnimationFrame(step); else { c.remove(); res(true); }
        })(t0);
      });
    }
    self.dot = dot;
    self.lane = async function (i, tk, via) {
      ins[i].classList.add("lit");
      if (via) { if (!(await dot(wl, 900, tk))) return false; }
      if (!(await dot(wi[i], 1100, tk))) return false;
      core.classList.add("lit");
      if (!(await dot(wo[i], 1100, tk))) return false;
      outs[i].classList.add("show"); outs[i].classList.add("lit");
      await self.wait(500, tk); ins[i].classList.remove("lit"); outs[i].classList.remove("lit"); core.classList.remove("lit");
      return true;
    };

    var raf = 0, looping = false, dI = [], dO = [];
    function mkdot() { var c = document.createElementNS(NS, "circle"); c.setAttribute("r", 5.5); c.setAttribute("class", "pdot"); c.style.opacity = 0; svg.appendChild(c); return c; }
    function at(path, p, c) { var L = path.getTotalLength(), pt = path.getPointAtLength(L * Math.max(0, Math.min(1, p))); c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y); }
    self.startLoop = function () {
      self.stopLoop(); looping = true; dI = wi.map(mkdot); dO = wo.map(mkdot); var t0 = performance.now();
      (function frame(now) {
        if (!looping) return; var t = (now - t0) % 7000;
        wi.forEach(function (w, i) { var p = (t - 300 - i * 220) / 1500, c = dI[i]; if (p >= 0 && p <= 1) { at(w, p, c); c.style.opacity = Math.sin(Math.PI * p) + .15; } else c.style.opacity = 0; ins[i].classList.toggle("lit", t > 200 + i * 220 && t < 1100 + i * 220); });
        core.classList.toggle("lit", t > 1900 && t < 3600);
        wo.forEach(function (w, i) { var p = (t - 2700 - i * 220) / 1500, c = dO[i]; if (p >= 0 && p <= 1) { at(w, p, c); c.style.opacity = Math.sin(Math.PI * p) + .15; } else c.style.opacity = 0; outs[i].classList.toggle("lit", t > 4000 + i * 220 && t < 5700); });
        raf = requestAnimationFrame(frame);
      })(t0);
    };
    self.stopLoop = function () { looping = false; cancelAnimationFrame(raf); svg.querySelectorAll("circle").forEach(function (c) { c.remove(); }); ins.forEach(function (e) { e.classList.remove("lit"); }); outs.forEach(function (e) { e.classList.remove("lit"); }); core.classList.remove("lit"); };
    self.isLooping = function () { return looping; };
    self.linkFrom = async function (tk) { return dot(wl, 900, tk); };
    self.reset = function () { ins.forEach(function (e) { e.classList.remove("lit"); }); outs.forEach(function (e) { e.classList.remove("show", "lit"); }); core.classList.remove("lit"); };
    self.showAll = function () { outs.forEach(function (e) { e.classList.add("show"); }); };
    return self;
  };
})();
