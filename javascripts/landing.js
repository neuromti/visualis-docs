/* The site's moving parts, in plain JS: the materials accordion of the landing page and
   the lines of the branched menu. Runs again after each instant navigation. */
(() => {
  const ROUND = 10, TRUNK = 8, END = 30;
  let stop = null;

  function accordion(root, on) {
    const panels = [...root.children];
    const open = (panel) => panels.forEach((p) => {
      p.classList.toggle("is-open", p === panel);
      p.setAttribute("aria-expanded", p === panel);
    });
    panels.forEach((panel) => {
      on(panel, "click", () => open(panel));
      on(panel, "focus", () => open(panel));
      on(panel, "pointerenter", (e) => { if (e.pointerType === "mouse") open(panel); });
    });
  }

  // Each list gets a trunk with a curved branch to every entry, and a second, dark line
  // that runs to the entry pointed at (the current page otherwise).
  function branches(root, on) {
    const links = [...root.querySelectorAll("a")];
    const home = links.find((a) => a.getAttribute("aria-current") === "page") || links[0];
    root.querySelectorAll("svg, .vz-menu-mark").forEach((old) => old.remove());
    const mark = document.createElement("span");
    mark.className = "vz-menu-mark";
    root.append(mark);
    const branch = (y) => `V${y - ROUND} Q${TRUNK} ${y} ${TRUNK + ROUND} ${y} H${END}`;
    const lists = [...root.querySelectorAll("ul")].map((list) => {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("width", 40);
      svg.setAttribute("aria-hidden", "true");
      svg.append(...[0, 1].map(() => document.createElementNS(svg.namespaceURI, "path")));
      list.append(svg);
      return { list, svg };
    });
    const middle = (link) => link.offsetTop + link.offsetHeight / 2;
    let picked = home;
    const draw = () => {
      for (const { list, svg } of lists) {
        const own = [...list.querySelectorAll("a")];
        if (!list.offsetHeight) continue;              // a closed section
        svg.setAttribute("height", list.offsetHeight);
        svg.firstChild.setAttribute("d", own.map((a, i) => `M${TRUNK} ${i ? middle(own[i - 1]) - ROUND : 0} ${branch(middle(a))}`).join(" "));
        const has = list.contains(picked);
        svg.classList.toggle("is-on", has);
        const d = `M${TRUNK} 0 ${branch(middle(has ? picked : own[0]))}`;
        svg.lastChild.setAttribute("d", d);
        svg.lastChild.style.d = `path("${d}")`;
      }
      links.forEach((a) => a.classList.toggle("is-on", a === picked));
      mark.style.top = `${picked.closest("details").offsetTop + 13}px`;
    };
    const pick = (link) => { picked = link; draw(); };
    links.forEach((a) => { on(a, "pointerenter", () => pick(a)); on(a, "focus", () => pick(a)); });
    on(root, "pointerleave", () => pick(home));
    root.querySelectorAll("details").forEach((d) => on(d, "toggle", draw));
    on(window, "resize", draw);
    draw();
    document.fonts?.ready.then(draw);
  }

  function start() {
    if (stop) stop();
    const control = new AbortController();
    const on = (target, type, run) => target.addEventListener(type, run, { signal: control.signal });
    document.querySelectorAll(".vl-acc").forEach((root) => accordion(root, on));
    document.querySelectorAll(".vz-menu").forEach((root) => branches(root, on));
    stop = () => control.abort();
  }

  if (window.document$) window.document$.subscribe(start);
  else document.addEventListener("DOMContentLoaded", start);
})();
