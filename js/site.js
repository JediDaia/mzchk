/* Card: mode toggle (Card | Chat), wheel panel, agent run log. Everything re-renders on language change. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const app = $("#app");

  /* ---------- mode + history routing: #card (default) · #chat · #case-N ---------- */
  const card = $("#view-card");
  let cardTop = 0;
  const NAV = {
    push(hash) {
      if (location.hash === hash) return;
      history.pushState({ mz: 1 }, "", location.pathname + location.search + hash);
    },
    replace(hash) { history.replaceState({ mz: 1 }, "", location.pathname + location.search + hash); },
    // go "back" inside the app: real history if we pushed it, otherwise a fallback entry
    back(fallbackHash, apply) {
      if (history.state && history.state.mz) history.back();
      else { NAV.replace(fallbackHash); apply(); }
    },
  };
  window.MZ_NAV = NAV;

  function setMode(mode, opts) {
    const push = !opts || opts.push !== false;
    const cur = app.classList.contains("mode-chat") ? "chat" : "card";
    if (cur === "card" && mode === "chat") cardTop = card.scrollTop;
    if (push && (cur !== mode || location.hash.startsWith("#case-"))) NAV.push(mode === "chat" ? "#chat" : "#card");
    app.classList.toggle("mode-card", mode === "card");
    app.classList.toggle("mode-chat", mode === "chat");
    card.hidden = mode !== "card";
    $("#view-chat").hidden = mode !== "chat";
    $$(".mode-btn").forEach((b) => {
      const on = b.dataset.mode === mode;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
    });
    if (mode === "card" && cur === "chat") {
      const prev = card.style.scrollBehavior; card.style.scrollBehavior = "auto";
      card.scrollTop = cardTop; card.style.scrollBehavior = prev;
    }
    document.dispatchEvent(new CustomEvent("mz:mode", { detail: { mode } }));
  }
  function route() {
    const h = location.hash, m = h.match(/^#case-(\d+)$/);
    if (h === "#chat") { if (window.MZCHK_CASES) MZCHK_CASES.hide(); setMode("chat", { push: false }); }
    else {
      setMode("card", { push: false });
      if (m && window.MZCHK_CASES) MZCHK_CASES.show(+m[1]); else if (window.MZCHK_CASES) MZCHK_CASES.hide();
    }
  }
  window.addEventListener("popstate", route);
  $$(".mode-btn").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
  ["#dept-chat", "#btn-about-chat", "#btn-run-task", "#btn-to-chat-footer"].forEach((s) => {
    const el = $(s);
    if (el) el.addEventListener("click", () => setMode("chat"));
  });
  $("#cph-back").addEventListener("click", () => NAV.back("#card", () => setMode("card", { push: false })));
  $("#brand-home").addEventListener("click", (e) => { e.preventDefault(); setMode("card"); card.scrollTop = 0; });
  window.MZ_SITE = { setMode, route };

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
  /* ---- mobile ring: driven by scroll / horizontal swipe (sticky stage) ---- */
  const mq = matchMedia("(max-width: 860px)");
  const hero = $("#sec-wheel");
  const dotsEl = $("#stage-dots");
  const countEl = $("#stage-count");
  const stage = () => mq.matches;
  let order = [], rots = [], stepPx = 400, lastP = -1;

  function setupStage() {
    const wheels = $$("svg.wheel");
    wheels.forEach((w) => {
      if (w.querySelector(".spin")) return;
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "spin");
      [...w.children].filter((c) => c.matches(".dept, .rings")).forEach((c) => g.appendChild(c));
      w.insertBefore(g, w.firstChild);
    });
    // angle of each department (circular mean of its slices)
    const w0 = wheels[0], ang = {};
    $$(".dept", w0).forEach((d) => {
      let sx = 0, sy = 0;
      $$("path", d).forEach((p) => {
        const m = /M\s*([\d.\-]+),([\d.\-]+)/.exec(p.getAttribute("d"));
        const a = Math.atan2(m[2] - 1000, m[1] - 1000); sx += Math.cos(a); sy += Math.sin(a);
      });
      ang[d.dataset.dept] = (Math.atan2(sy, sx) * 180) / Math.PI;
    });
    const base = ang.marketing;
    order = Object.keys(ang).sort((x, y) => ((ang[x] - base + 360) % 360) - ((ang[y] - base + 360) % 360));
    rots = order.map((id) => -90 - (base + ((ang[id] - base + 360) % 360)));   // active slice goes to 12 o'clock
    dotsEl.innerHTML = order.map(() => "<i></i>").join("");
  }
  const heroTop = () => hero.getBoundingClientRect().top - card.getBoundingClientRect().top + card.scrollTop;
  const smooth = (t) => t * t * (3 - 2 * t);

  function layoutStage() {
    const vh = card.clientHeight;
    if (vh <= 0) return;
    stepPx = Math.round(vh * 0.5);
    document.documentElement.style.setProperty("--view-h", vh + "px");
    document.documentElement.style.setProperty("--stage-h", vh + (order.length - 1) * stepPx + "px");
  }
  let raf = 0;
  function updateStage(force) {
    raf = 0;
    if (!stage() || !order.length || card.hidden || stepPx <= 0) return;
    const N = order.length;
    const p = Math.max(0, Math.min(N - 1, (card.scrollTop - heroTop()) / stepPx));
    if (!force && Math.abs(p - lastP) < 0.002) return;
    lastP = p;
    const i = Math.min(N - 2, Math.floor(p)), f = p - i;
    const t = smooth(Math.max(0, Math.min(1, (f - 0.28) / 0.44)));
    const rot = rots[i] + (rots[i + 1] - rots[i]) * t;
    $$("svg.wheel .spin").forEach((g) => g.setAttribute("transform", `rotate(${rot.toFixed(2)} 1000 1000)`));
    const k = Math.round(p);
    activate(order[k]);
    [...dotsEl.children].forEach((d, n) => d.classList.toggle("is-on", n === k));
    countEl.textContent = `0${k + 1} / 0${N}`;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(() => updateStage()); };
  function goStep(k, instant) {
    const top = heroTop() + k * stepPx;
    card.scrollTo({ top, behavior: instant ? "auto" : "smooth" });
  }
  card.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", () => { layoutStage(); updateStage(true); });
  mq.addEventListener("change", () => { layoutStage(); if (stage()) updateStage(true); else $$("svg.wheel .spin").forEach((g) => g.removeAttribute("transform")); });

  // horizontal swipe on the ring scrubs the same scroll position
  const wheelBox = $("#hero-wheel");
  let drag = null;
  wheelBox.addEventListener("pointerdown", (e) => {
    if (!stage() || e.pointerType === "mouse" && e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, top: card.scrollTop, on: false, id: e.pointerId };
  });
  wheelBox.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      drag.on = true; card.style.scrollBehavior = "auto"; try { wheelBox.setPointerCapture(drag.id); } catch (_) {}
    }
    if (drag.on) card.scrollTop = drag.top - dx * (stepPx / 150);
  });
  const endDrag = () => {
    if (!drag) return;
    const was = drag.on; drag = null;
    if (was) {
      card.style.scrollBehavior = "";
      const k = Math.round(Math.max(0, Math.min(order.length - 1, (card.scrollTop - heroTop()) / stepPx)));
      goStep(k);
    }
  };
  ["pointerup", "pointercancel"].forEach((ev) => wheelBox.addEventListener(ev, endDrag));

  $$(".wheel .dept").forEach((g) => {
    g.addEventListener("pointerenter", () => { if (!stage()) activate(g.dataset.dept); });
    g.addEventListener("click", () => { if (stage()) goStep(order.indexOf(g.dataset.dept)); else activate(g.dataset.dept); });
    g.addEventListener("focus", () => { if (!stage()) activate(g.dataset.dept); });
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (stage()) goStep(order.indexOf(g.dataset.dept)); else activate(g.dataset.dept); }
    });
  });
  window.MZ_STAGE = { heroTop, goStep, update: () => updateStage(true), count: () => order.length, stepPx: () => stepPx };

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

  /* init */
  const q = new URLSearchParams(location.search);
  renderDept(active);
  $$(".wheel .dept").forEach((g) => g.classList.toggle("is-active", g.dataset.dept === active));
  setupStage();
  document.addEventListener("DOMContentLoaded", () => {
    MZ.setLang(MZ.getLang(), false);
    layoutStage(); updateStage(true);
    if (q.get("mode") === "chat" && !location.hash) setMode("chat", { push: false });
    else route();
  });
})();
