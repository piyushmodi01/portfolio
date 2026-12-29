(function () {
  var K = ["theme", "mode"];
  function read() {
    var o = {}, q = new URLSearchParams(location.search);
    K.forEach(function (k) {
      var v = q.get(k);
      if (!v) { try { v = localStorage.getItem("sg-" + k); } catch (e) {} }
      if (v) o[k] = v;
    });
    return o;
  }
  function save(k, v) {
    try { localStorage.setItem("sg-" + k, v); } catch (e) {}
    try { var u = new URL(location.href); u.searchParams.set(k, v); history.replaceState(null, "", u); } catch (e) {}
  }
  window.SgState = { read: read, save: save };
  function carry(e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var u; try { u = new URL(a.getAttribute("href"), location.href); } catch (x) { return; }
    if (u.protocol !== location.protocol || u.host !== location.host || !/\.html$/.test(u.pathname)) return;
    if (u.pathname === location.pathname) return;
    var s = read();
    K.forEach(function (k) { if (s[k]) u.searchParams.set(k, s[k]); });
    a.href = u.href;
  }
  document.addEventListener("click", carry, true);
  document.addEventListener("auxclick", carry, true);
})();
