(function () {
  function fit(s) { var f = Math.max(0.45, Math.min(1, s.clientWidth / 860)); s.style.setProperty("--fit", f.toFixed(3)); }
  function init(root) {
    (root || document).querySelectorAll(".show").forEach(function (s) {
      if (s._fit) return; s._fit = true; fit(s);
      if (window.ResizeObserver) new ResizeObserver(function () { fit(s); }).observe(s);
    });
  }
  window.SgShow = { init: init };
  init(document);
})();
