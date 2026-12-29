(function () {
  function send() { var h = document.body.getBoundingClientRect().height + 4; try { parent.postMessage({ embedH: h }, "*"); } catch (e) {} }
  window.addEventListener("load", send); window.addEventListener("resize", send);
  if (window.ResizeObserver) new ResizeObserver(send).observe(document.body);
  setTimeout(send, 300);

  function setMode(m) {
    if (m !== "light" && m !== "dark") return;
    var root = document.documentElement;
    if (root.dataset.mode === m) return;
    var seg = document.querySelector('#mode [data-value="' + m + '"]');
    if (seg) { seg.click(); if (root.dataset.mode === m) return; }
    root.dataset.mode = m;
    document.dispatchEvent(new CustomEvent("sg:mode", { detail: { value: m } }));
  }
  function report() { try { parent.postMessage({ sgMode: document.documentElement.dataset.mode, page: location.pathname.split("/").pop() }, "*"); } catch (e) {} }
  try { setMode(parent.document.documentElement.dataset.theme); } catch (e) {}
  window.addEventListener("message", function (e) { if (e.data && e.data.sgTheme) { setMode(e.data.sgTheme); setTimeout(report, 60); } });
  try { parent.postMessage({ sgAsk: true }, "*"); } catch (e) {}
})();
