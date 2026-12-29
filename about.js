(() => {
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stat = root.classList.contains("static");

  const themeBtn = document.querySelector(".theme");
  const sync = () => {
    const light = root.dataset.theme === "light";
    themeBtn.setAttribute("aria-label", `Switch to ${light ? "dark" : "light"} theme`);
  };
  sync();
  themeBtn.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    const apply = () => { root.dataset.theme = next; try { localStorage.setItem("pm-theme", next); } catch (e) {} sync(); };
    if (calm || !document.startViewTransition) { apply(); return; }
    themeBtn.classList.remove("turn"); void themeBtn.offsetWidth; themeBtn.classList.add("turn");
    const r = themeBtn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 850, easing: "cubic-bezier(.6, .05, .15, 1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(() => {});
  });

  const menuBtn = document.querySelector(".menu"), sheet = document.querySelector(".sheet");
  const setMenu = (open) => {
    sheet.classList.toggle("open", open);
    sheet.setAttribute("aria-hidden", String(!open));
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Menu");
  };
  menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  sheet.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  addEventListener("resize", () => { if (innerWidth > 700) setMenu(false); });

  const clock = document.querySelector(".clock");
  const paintClock = () => {
    const t = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: clock.dataset.tz }).format(new Date());
    clock.textContent = `Sacramento, CA · ${t}`;
  };
  paintClock(); setInterval(paintClock, 20000);

  document.querySelectorAll(".copy").forEach((copyBtn) => {
    const label = copyBtn.querySelector(".copy-label");
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email, was = label.textContent;
      try { await navigator.clipboard.writeText(email); label.textContent = "Copied"; } catch (e) { location.href = `mailto:${email}`; return; }
      setTimeout(() => (label.textContent = was), 1600);
    });
  });

  const mark = document.querySelector(".mark");
  if (mark && !stat && !calm) {
    const draw = () => { mark.classList.remove("is-drawing"); void mark.offsetWidth; mark.classList.add("is-drawing"); };
    mark.addEventListener("animationend", (e) => { if (e.target.tagName.toLowerCase() === "circle") { mark.classList.add("done"); mark.classList.remove("is-drawing"); } });
    setTimeout(draw, 250); mark.addEventListener("pointerenter", () => { if (scrollY < 6) draw(); });
  }
})();
