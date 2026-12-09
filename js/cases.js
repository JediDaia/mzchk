/* Раздел «Кейсы» в Визитке: сетка карточек + панель кейса. Данные: js/cases-data.js */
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

  function typeCover(c, big) {
    return `<img class="g8-logo" src="${c.logo}" alt="Garage Eight" />
      <span class="ph-meta">${big ? "<span>SMM Team Lead</span>" : '<span class="ph-fig"><span><b>×4</b>охват</span><span><b>7×</b>ниже CPM</span></span>'}</span>`;
  }

  grid.innerHTML = C.map((c) => `
    <button type="button" class="ccard" data-n="${c.num}" aria-label="${esc(c.title)}">
      <div class="ccard-media${c.img ? "" : " is-type"}">
        ${c.img ? `<img src="${c.img}" alt="" loading="lazy" />` : typeCover(c, false)}
        <span class="ccard-num">${pad(c.num)}</span>
      </div>
      <div class="ccard-body">
        <h3 class="ccard-title">${esc(c.title)}</h3>
        <p class="ccard-sub">${esc(c.sub)}</p>
        <p class="ccard-tags">${c.tags.slice(0, 2).map((t) => `<span>${esc(t)}</span>`).join("")}</p>
      </div>
    </button>`).join("");

  let current = null, lastFocus = null, savedTop = 0;

  function render(c) {
    panel.innerHTML = `
      <button type="button" class="cm-close" aria-label="Закрыть">×</button>
      <aside class="cm-side">
        <div class="cm-cover${c.img ? "" : " is-type"}">${c.img ? `<img src="${c.img}" alt="" />` : typeCover(c, true)}</div>
        <div class="cm-tags">${c.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      </aside>
      <div class="cm-main">
        <p class="kicker">Кейс ${pad(c.num)} / ${C.length}</p>
        <h2 id="cm-title">${esc(c.title)}</h2>
        <p class="cm-sub">${esc(c.sub)}</p>
        <section class="cm-sec"><h3>Задача</h3><p>${esc(c.task)}</p></section>
        <section class="cm-sec"><h3>Что сделал</h3><ul>${c.did.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>
        <section class="cm-sec cm-res"><h3>Результат</h3><ul>${c.res.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>
        <div class="cm-cta">
          <button type="button" class="btn-primary" data-act="chat">Обсудить похожую задачу <span aria-hidden="true">→</span></button>
          <button type="button" class="btn-outline" data-act="next">Следующий кейс</button>
        </div>
      </div>`;
    panel.scrollTop = 0;
  }

  function open(n, trigger) {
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
    panel.querySelector(".cm-close").focus({ preventScroll: true });
  }

  function close() {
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

  grid.addEventListener("click", (e) => {
    const b = e.target.closest(".ccard");
    if (b) open(+b.dataset.n, b);
  });
  document.getElementById("cm-backdrop").addEventListener("click", close);
  panel.addEventListener("click", (e) => {
    if (e.target.closest(".cm-close")) return close();
    const act = e.target.closest("[data-act]");
    if (!act || !current) return;
    if (act.dataset.act === "next") {
      const i = C.indexOf(current);
      open(C[(i + 1) % C.length].num);
    } else if (act.dataset.act === "chat") {
      const t = current.title;
      close();
      if (window.MZCHK_PROTO && window.MZCHK_PROTO.openChat) window.MZCHK_PROTO.openChat("Хочу обсудить задачу, похожую на кейс «" + t + "»");
    }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && current) close(); });

  window.MZCHK_CASES = { open, close };
})();
