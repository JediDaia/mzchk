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
  /* ---- mobile ring: turned by a HORIZONTAL swipe/drag on the ring itself (momentum + snap).
         Vertical swipes are left to the page (touch-action: pan-y + direction check). No scroll stage. ---- */
  const mq = matchMedia("(max-width: 860px)");
  const dotsEl = $("#stage-dots");
  const countEl = $("#stage-count");
  const wheelBox = $("#hero-wheel");
  const mobile = () => mq.matches;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let order = [], rots = [];
  let idx = 0;          // active segment
  let rot = 0;          // current rotation, degrees
  let anim = 0;

  function setupRing() {
    const wheels = $$("svg.wheel");
    wheels.forEach((w) => {
      if (w.querySelector(".spin")) return;
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "spin");
      [...w.children].filter((c) => c.matches(".dept, .rings")).forEach((c) => g.appendChild(c));
      w.insertBefore(g, w.firstChild);
    });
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
    idx = 0; rot = rots[0];
    syncUI();
  }
  function draw() {
    if (!mobile()) return;
    $$("svg.wheel .spin").forEach((g) => g.setAttribute("transform", `rotate(${rot.toFixed(2)} 1000 1000)`));
  }
  // segment whose snap rotation is nearest to the current rotation
  function nearestIdx(r) {
    let best = 0, bd = Infinity;
    rots.forEach((x, i) => { const d = Math.abs(x - r); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  function syncUI() {
    const k = nearestIdx(rot);
    if (k !== idx || !syncUI.init) { idx = k; syncUI.init = true; }
    activate(order[k]);
    [...dotsEl.children].forEach((d, n) => d.classList.toggle("is-on", n === k));
    countEl.textContent = `0${k + 1} / 0${order.length}`;
  }
  function stopAnim() { if (anim) cancelAnimationFrame(anim); anim = 0; }
  // animate rot -> target (ease-out), then settle
  function animateTo(target, dur) {
    stopAnim();
    if (reduceMotion || dur <= 0) { rot = target; draw(); syncUI(); return; }
    const from = rot, t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      rot = from + (target - from) * ease(t);
      draw(); syncUI();
      if (t < 1) anim = requestAnimationFrame(step); else anim = 0;
    };
    anim = requestAnimationFrame(step);
  }
  const loRot = () => Math.min(...rots), hiRot = () => Math.max(...rots);
  const clampRot = (r) => Math.max(loRot(), Math.min(hiRot(), r));
  function goTo(k, dur = 520) {
    k = Math.max(0, Math.min(order.length - 1, k));
    animateTo(rots[k], dur);
  }

  /* ----- gestures ----- */
  let g = null, suppressClick = false;
  const center = () => { const r = wheelBox.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, rad: r.width / 2 }; };
  const angleOf = (e, c) => (Math.atan2(e.clientY - c.y, e.clientX - c.x) * 180) / Math.PI;
  const norm = (d) => { while (d > 180) d -= 360; while (d < -180) d += 360; return d; };

  wheelBox.addEventListener("pointerdown", (e) => {
    if (!mobile() || (e.pointerType === "mouse" && e.button !== 0)) return;
    stopAnim();
    const c = center();
    const dist = Math.hypot(e.clientX - c.x, e.clientY - c.y);
    g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, c, mode: null, rot0: rot,
          a0: angleOf(e, c), lastA: null, samples: [{ t: performance.now(), r: rot }] };
  });
  wheelBox.addEventListener("pointermove", (e) => {   // non-passive so a horizontal drag can block nothing unexpected
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
    if (!g.mode) {
      if (Math.hypot(dx, dy) < 8) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.15) {
        g.mode = "h";
        try { wheelBox.setPointerCapture(g.id); } catch (_) {}
        g.a0 = angleOf(e, g.c); g.rot0 = rot;
      } else {
        g.mode = "v";                          // vertical: let the page scroll
        return;
      }
    }
    if (g.mode !== "h") return;
    if (e.cancelable) e.preventDefault();
    // follow the finger around the centre; near the hub use horizontal travel instead
    const dist = Math.hypot(e.clientX - g.c.x, e.clientY - g.c.y);
    const delta = dist > g.c.rad * 0.2 ? norm(angleOf(e, g.c) - g.a0) : -dx * 0.45;
    rot = clampRot(g.rot0 + delta);
    draw(); syncUI();
    const now = performance.now();
    g.samples.push({ t: now, r: rot });
    if (g.samples.length > 6) g.samples.shift();
  });
  const endGesture = (e) => {
    if (!g || (e && e.pointerId !== g.id)) return;
    const was = g.mode; g_end(was);
  };
  function g_end(was) {
    const gg = g; g = null;
    if (was !== "h") return;
    suppressClick = true; setTimeout(() => (suppressClick = false), 350);
    // velocity (deg/ms) from recent samples
    let v = 0;
    const s = gg.samples;
    if (s.length >= 2) {
      const a = s[0], b = s[s.length - 1];
      if (b.t - a.t > 0 && performance.now() - b.t < 90) v = (b.r - a.r) / (b.t - a.t);
    }
    // momentum: project forward, then snap to nearest segment
    const projected = clampRot(rot + v * 180);
    let k = nearestIdx(projected);
    // guarantee progress of at least one segment on a quick flick if projection didn't pass the midpoint
    goTo(k, 560);
  }
  ["pointerup", "pointercancel"].forEach((ev) => wheelBox.addEventListener(ev, endGesture));

  $("#ring-prev").addEventListener("click", () => goTo(nearestIdx(rot) - 1));
  $("#ring-next").addEventListener("click", () => goTo(nearestIdx(rot) + 1));

  $$(".wheel .dept").forEach((d) => {
    d.addEventListener("pointerenter", () => { if (!mobile()) activate(d.dataset.dept); });
    d.addEventListener("click", () => {
      if (!mobile()) return activate(d.dataset.dept);
      if (suppressClick) return;
      const k = order.indexOf(d.dataset.dept);
      if (k >= 0) goTo(k);
    });
    d.addEventListener("focus", () => { if (!mobile()) activate(d.dataset.dept); });
    d.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (mobile()) { const k = order.indexOf(d.dataset.dept); if (k >= 0) goTo(k); } else activate(d.dataset.dept); }
    });
  });
  mq.addEventListener("change", () => {
    stopAnim();
    if (mobile()) { rot = rots[idx]; draw(); syncUI(); }
    else $$("svg.wheel .spin").forEach((sp) => sp.removeAttribute("transform"));
  });
  window.MZ_RING = { goTo, rot: () => rot, idx: () => nearestIdx(rot), order: () => order.slice(), rots: () => rots.slice() };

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
  setupRing();
  document.addEventListener("DOMContentLoaded", () => {
    MZ.setLang(MZ.getLang(), false);
    if (q.get("mode") === "chat" && !location.hash) setMode("chat", { push: false });
    else route();
  });
})();
