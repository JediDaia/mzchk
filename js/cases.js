/* Cases: grid + right-hand panel (desktop) / full-screen sheet (mobile). EN | RU. Data: js/cases-data.js */
(function () {
  const C = window.MZ_CASES;
  const grid = document.getElementById("cases-grid");
  const modal = document.getElementById("case-modal");
  const panel = document.getElementById("cm-panel");
  const app = document.getElementById("app");
  if (!C || !grid || !modal) return;

  const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  const pad = (n) => String(n).padStart(2, "0");
  const scroller = () => document.getElementById("view-card");
  const L = (c) => c[MZ.getLang()];

  function typeCover(c, big) {
    const t = L(c);
    const head = c.logo
      ? `<img class="g8-logo" src="${c.logo}" alt="${esc(c.alt || "Garage Eight")}" />`
      : `<span class="ph-big">${esc(c.wordmark || "")}</span>`;
    const figs = (t.fig || []).map(([val, lbl]) => `<span><b>${esc(val)}</b>${esc(lbl)}</span>`).join("");
    const meta = big
      ? `<span>${esc(t.role || MZ.t("g8.role"))}</span>`
      : `<span class="ph-fig">${figs}</span>`;
    return `${head}
      <span class="ph-meta">${meta}</span>`;
  }

  function renderGrid() {
    grid.innerHTML = C.map((c) => {
      const t = L(c);
      return `
    <button type="button" class="ccard" data-n="${c.num}" aria-label="${esc(t.title)}">
      <div class="ccard-media${c.img ? "" : " is-type"}">
        ${c.img ? `<img src="${c.img}" alt="" loading="lazy" />` : typeCover(c, false)}
        <span class="ccard-num">${pad(c.num)}</span>
      </div>
      <div class="ccard-body">
        <h3 class="ccard-title">${esc(t.title)}</h3>
        <p class="ccard-sub">${esc(t.sub)}</p>
        <p class="ccard-tags">${t.tags.slice(0, 2).map((x) => `<span>${esc(x)}</span>`).join("")}</p>
      </div>
    </button>`;
    }).join("");
  }

  let current = null, lastFocus = null, savedTop = 0;

  function render(c) {
    const t = L(c);
    panel.innerHTML = `
      <div class="cm-bar">
        <button type="button" class="back-btn cm-back" data-act="back"><span class="back-arr" aria-hidden="true">←</span><span>${MZ.t("case.back")}</span></button>
        <button type="button" class="cm-close" aria-label="${MZ.t("case.close")}">×</button>
      </div>
      <aside class="cm-side">
        <div class="cm-cover${c.img ? "" : " is-type"}">${c.img ? `<img src="${c.img}" alt="" />` : typeCover(c, true)}</div>
        <div class="cm-tags">${t.tags.map((x) => `<span>${esc(x)}</span>`).join("")}</div>
      </aside>
      <div class="cm-main">
        <p class="kicker">${MZ.t("case.kicker")} ${pad(c.num)} / ${C.length}</p>
        <h2 id="cm-title">${esc(t.title)}</h2>
        <p class="cm-sub">${esc(t.sub)}</p>
        <section class="cm-sec"><h3>${MZ.t("case.task")}</h3><p>${esc(t.task)}</p></section>
        <section class="cm-sec"><h3>${MZ.t("case.did")}</h3><ul>${t.did.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>
        <section class="cm-sec cm-res"><h3>${MZ.t("case.res")}</h3><ul>${t.res.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>
        <div class="cm-cta">
          <button type="button" class="btn-primary" data-act="chat">${MZ.t("case.cta")} <span aria-hidden="true">→</span></button>
          <button type="button" class="btn-outline" data-act="next">${MZ.t("case.next")}</button>
        </div>
      </div>`;
    panel.scrollTop = 0;
  }

  // UI only (used by the router)
  function show(n, trigger) {
    const c = C.find((x) => x.num === n);
    if (!c) return;
    if (!current) {
      savedTop = scroller() ? scroller().scrollTop : 0;
      lastFocus = trigger || document.activeElement;
      app.classList.add("case-open");
    }
    current = c;
    render(c);
    modal.hidden = false;
    panel.setAttribute("tabindex", "-1");
    panel.focus({ preventScroll: true });
  }
  function hide() {
    if (!current) return;
    modal.hidden = true;
    current = null;
    app.classList.remove("case-open");
    const s = scroller();
    if (s) {
      const prev = s.style.scrollBehavior;
      s.style.scrollBehavior = "auto";
      s.scrollTop = savedTop;
      s.style.scrollBehavior = prev;
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  // user actions (touch history so the browser/system Back button works)
  function open(n, trigger) {
    const first = !current;
    show(n, trigger);
    if (first) MZ_NAV.push("#case-" + n); else MZ_NAV.replace("#case-" + n);
  }
  function close() {
    if (!current) return;
    MZ_NAV.back("#card", hide);
  }

  grid.addEventListener("click", (e) => {
    const b = e.target.closest(".ccard");
    if (b) open(+b.dataset.n, b);
  });
  document.getElementById("cm-backdrop").addEventListener("click", close);
  panel.addEventListener("click", (e) => {
    if (e.target.closest(".cm-close")) return close();
    if (e.target.closest("[data-act=back]")) return close();
    const act = e.target.closest("[data-act]");
    if (!act || !current) return;
    if (act.dataset.act === "next") {
      const i = C.indexOf(current);
      open(C[(i + 1) % C.length].num);
    } else if (act.dataset.act === "chat") {
      hide();
      if (window.MZ_SITE) MZ_SITE.setMode("chat");
    }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && current) close(); });
  document.addEventListener("mz:lang", () => { renderGrid(); if (current) render(current); });

  renderGrid();
  window.MZCHK_CASES = { open, close, show, hide };
  const q = new URLSearchParams(location.search).get("case");
  if (q) document.addEventListener("DOMContentLoaded", () => setTimeout(() => show(+q), 0));
})();
