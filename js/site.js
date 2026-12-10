/* Card: mode toggle (Card | Chat), wheel panel, agent run log. Everything re-renders on language change. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const app = $("#app");

  /* ---------- mode ---------- */
  function setMode(mode) {
    app.classList.toggle("mode-card", mode === "card");
    app.classList.toggle("mode-chat", mode === "chat");
    $("#view-card").hidden = mode !== "card";
    $("#view-chat").hidden = mode !== "chat";
    $$(".mode-btn").forEach((b) => {
      const on = b.dataset.mode === mode;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
    });
    document.dispatchEvent(new CustomEvent("mz:mode", { detail: { mode } }));
  }
  $$(".mode-btn").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
  ["#dept-chat", "#btn-about-chat", "#btn-run-task", "#btn-to-chat-footer"].forEach((s) => {
    const el = $(s);
    if (el) el.addEventListener("click", () => setMode("chat"));
  });
  $("#brand-home").addEventListener("click", (e) => { e.preventDefault(); setMode("card"); const v = $("#view-card"); if (v) v.scrollTop = 0; });
  window.MZ_SITE = { setMode };

  /* ---------- wheel panel ---------- */
  const panelTitle = $("#dept-title");
  const panelCases = $("#dept-cases");
  const panel = $("#dept-panel");
  let active = "marketing";

  function renderDept(id) {
    const lang = MZ.getLang();
    const d = MZ.D.dept[lang][id];
    if (!d) return;
    panelTitle.textContent = d[0];
    const items = d[1].map(([num, name, sub]) => `
      <div class="dcase">
        <p class="dcase-num">${esc(num)}</p>
        <p class="dcase-name">${esc(name)}</p>
        <p class="dcase-sub">${esc(sub)}</p>
      </div>`);
    if (d[1].length < 3) {
      items.push(`<div class="dcase dcase-neutral"><p class="dcase-sub">${MZ.t("hero.neutral")}</p></div>`);
    }
    panelCases.innerHTML = items.join("");
  }

  function activate(id, instant) {
    if (!MZ.D.dept.en[id] || (id === active && !instant)) return;
    active = id;
    $$(".wheel .dept").forEach((g) => g.classList.toggle("is-active", g.dataset.dept === id));
    if (instant) return renderDept(id);
    panel.classList.add("is-swapping");
    clearTimeout(activate._t);
    activate._t = setTimeout(() => { renderDept(id); panel.classList.remove("is-swapping"); }, 140);
  }
  $$(".wheel .dept").forEach((g) => {
    g.addEventListener("pointerenter", () => activate(g.dataset.dept));
    g.addEventListener("click", () => activate(g.dataset.dept));
    g.addEventListener("focus", () => activate(g.dataset.dept));
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(g.dataset.dept); }
    });
  });

  /* ---------- agent run log ---------- */
  const logBody = $("#log-body");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const still = new URLSearchParams(location.search).has("still");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let runId = 0, visible = false, started = false, idle = false;
  const LOG = () => MZ.D.log[MZ.getLang()];

  function buildRow(l) {
    const row = document.createElement("div");
    row.className = "lrow";
    row.innerHTML =
      `<span class="time">${l[0]}</span><span class="mark${l[1] === "✓" ? " is-ok" : ""}">${l[1]}</span>` +
      `<span class="lmsg"><span class="msg-t"></span>${l[3] ? `<span class="msg-x">${esc(l[3])}</span>` : ""}</span>` +
      `<span class="who">${l[4]}</span>`;
    return row;
  }
  function cursorRow() {
    const c = document.createElement("div");
    c.className = "lrow lrow-cursor";
    c.innerHTML = `<span></span><span></span><span class="lmsg"><i class="cursor"></i></span><span></span>`;
    return c;
  }
  function showAll() {
    runId++;
    logBody.innerHTML = "";
    LOG().forEach((l) => {
      const r = buildRow(l);
      $(".msg-t", r).textContent = l[2];
      r.classList.add("is-in", "is-done");
      logBody.appendChild(r);
    });
    logBody.appendChild(cursorRow());
  }
  async function playLog() {
    const my = ++runId;
    logBody.innerHTML = "";
    const cur = cursorRow();
    logBody.appendChild(cur);
    for (const l of LOG()) {
      if (my !== runId) return;
      const row = buildRow(l);
      logBody.insertBefore(row, cur);
      const t = $(".msg-t", row);
      requestAnimationFrame(() => row.classList.add("is-in"));
      await wait(180);
      const cursorEl = $(".cursor", cur);
      t.after(cursorEl);
      for (let i = 1; i <= l[2].length; i++) {
        if (my !== runId) return;
        t.textContent = l[2].slice(0, i);
        await wait(24 + Math.random() * 22);
      }
      row.classList.add("is-done");
      cur.querySelector(".lmsg").appendChild(cursorEl);
      await wait(520);
    }
    await wait(5200);
    if (my !== runId) return;
    if (visible) playLog(); else idle = true;
  }
  if (reduce || still) showAll();
  else {
    new IntersectionObserver((entries) => entries.forEach((e) => {
      visible = e.isIntersecting;
      if (visible && !started) { started = true; playLog(); }
      else if (visible && idle) { idle = false; playLog(); }
    }), { threshold: 0.35 }).observe($("#agent-log"));
  }

  /* ---------- language change ---------- */
  document.addEventListener("mz:lang", () => {
    renderDept(active);
    if (reduce || still) showAll(); else if (started) playLog();
  });

  /* init (mz:lang fires on first apply(); make sure the panel exists even before) */
  const q = new URLSearchParams(location.search);
  renderDept(active);
  $$(".wheel .dept").forEach((g) => g.classList.toggle("is-active", g.dataset.dept === active));
  document.addEventListener("DOMContentLoaded", () => {
    MZ.setLang(MZ.getLang(), false);
    if (q.get("mode") === "chat" || location.hash === "#chat") setMode("chat");
  });
})();
