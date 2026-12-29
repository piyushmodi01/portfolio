(function () {
  var hero = document.getElementById("hero"), v = hero && hero.querySelector("video");
  var reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var btn = document.getElementById("motion"), userPaused = false;
  function setPaused(p) {
    userPaused = p;
    if (btn) { btn.setAttribute("aria-pressed", p ? "true" : "false"); btn.setAttribute("aria-label", p ? "Play the animation" : "Pause the animation"); }
    if (v) { if (p) v.pause(); else { var r = v.play(); if (r && r.catch) r.catch(function () {}); } }
  }
  if (v) {
    var still = hero.querySelector(".hero__still"), media = hero.querySelector(".hero__media");
    // Safari only autoplays when the muted property is true and playsinline is set. Setting them in script covers markup inserted or cloned after parsing.
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.disablePictureInPicture = true; v.removeAttribute("controls");
    v.setAttribute("webkit-playsinline", "");
    // Some browsers pause an autoplaying video (low power mode, a hidden tab, a scroll) and show their own play button. Start it again unless the visitor paused it.
    ["pause", "suspend", "stalled"].forEach(function (ev) { v.addEventListener(ev, function () { if (!userPaused && !document.hidden && v.paused) setTimeout(function () { if (!userPaused && v.paused) setPaused(false); }, 150); }); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { if (en[0].isIntersecting && !userPaused && v.paused) setPaused(false); }).observe(hero);
    v.addEventListener("error", function () { v.hidden = true; });
    v.addEventListener("playing", function () { if (still) still.hidden = true; });
    setPaused(false);
    ["canplay", "loadeddata"].forEach(function (ev) { v.addEventListener(ev, function () { if (!userPaused && v.paused) setPaused(false); }); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden && !userPaused) setPaused(false); });
    ["pointerdown", "keydown", "scroll"].forEach(function (ev) { addEventListener(ev, function () { if (!userPaused && v.paused) setPaused(false); }, { once: false, passive: true }); });
    if (btn) btn.addEventListener("click", function () { setPaused(!userPaused); });
    var level = 0, target = 0, last = 0, raf = 0, RISE = 2600, FALL = 4200, MAXRATE = 2;
    function ease(x) { return x * x * (3 - 2 * x); }
    function frame(t) {
      var dt = last ? Math.min(250, t - last) : 16; last = t;
      var dir = target > level ? 1 : -1;
      level += dir * dt / (dir > 0 ? RISE : FALL);
      if ((dir > 0 && level >= target) || (dir < 0 && level <= target)) level = target;
      var e = ease(level);
      hero.style.setProperty("--feed", e.toFixed(3));
      if (!reduce && !userPaused) v.playbackRate = 1 + e * (MAXRATE - 1);
      if (level !== target) raf = requestAnimationFrame(frame); else { raf = 0; last = 0; }
    }
    function feed(on) {
      target = on ? 1 : 0;
      if (reduce) { level = target; hero.style.setProperty("--feed", String(level)); return; }
      if (on && !userPaused && v.paused) setPaused(false);
      if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
    }
    hero.addEventListener("pointerdown", function (e) { if (!e.target.closest("a,button")) feed(true); });
    addEventListener("pointerup", function () { feed(false); });
    addEventListener("pointercancel", function () { feed(false); });
  }

  var craft = document.getElementById("craft"), orbit = document.getElementById("craftPath");
  var shipOn = false, shipRaf = 0, shipLast = 0, shipT = -7000, SHIP_TRAVEL = 38000, SHIP_REST = 6000;
  function shipFrame(t) {
    shipRaf = 0;
    if (!shipOn || document.hidden) { shipLast = 0; return; }
    var dt = shipLast ? Math.min(100, t - shipLast) : 0; shipLast = t;
    if (!userPaused) shipT += dt;
    var k = shipT < 0 ? -1 : shipT % (SHIP_TRAVEL + SHIP_REST);
    if (k < 0 || k > SHIP_TRAVEL) craft.setAttribute("visibility", "hidden");
    else {
      var len = orbit.getTotalLength(), q = orbit.getPointAtLength(len * k / SHIP_TRAVEL);
      craft.setAttribute("transform", "translate(" + q.x.toFixed(1) + " " + q.y.toFixed(1) + ") scale(.085) translate(-286.5 -227.5)");
      craft.setAttribute("visibility", "visible");
    }
    shipRaf = requestAnimationFrame(shipFrame);
  }
  function ship(on) {
    if (!craft || !orbit || reduce) return;
    shipOn = on;
    if (on && !shipRaf) { shipLast = 0; shipRaf = requestAnimationFrame(shipFrame); }
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) ship(shipOn); });
  ship(true);

  window.SgHome = {
    pause: function () { ship(false); if (v) v.pause(); },
    resume: function () { ship(true); if (v && !userPaused) { var r = v.play(); if (r && r.catch) r.catch(function () {}); } }
  };
})();
