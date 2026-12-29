(function () {
  var boot = document.getElementById("boot"), root = document.documentElement;
  function ready() { root.setAttribute("data-ready", ""); }
  if (!boot || root.dataset.boot === "skip") { ready(); return; }
  var done = false;
  function leave() {
    if (done) return; done = true;
    try { sessionStorage.setItem("sg-booted", "1"); } catch (e) {}
    boot.setAttribute("data-leaving", "");
    setTimeout(function () { boot.remove(); ready(); }, 600);
  }
  boot.querySelector("[data-skip]").addEventListener("click", leave);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" || e.key === "Enter") leave(); });
  setTimeout(leave, 2000);
})();
