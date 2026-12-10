/* Chat tab placeholder: terminal-style agent log + animated node/edge network behind it.
 * Decorative only (lines are illustrative, not real data). ?still=1 renders a complete static frame. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const body = $("#term-body");
  const cv = $("#agent-net");
  const view = $("#view-chat");
  if (!body || !cv) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const still = new URLSearchParams(location.search).has("still");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const TERM = MZ.D.term;

  /* ---------------- terminal ---------------- */
  function row(l) {
    const el = document.createElement("div");
    el.className = "tl tl-" + l[0];
    if (l[0] === "cmd") {
      el.innerHTML = `<span class="tl-cmd"><span class="tl-msg"></span></span>`;
    } else {
      el.innerHTML = `<span class="tl-tag">${esc(l[1])}</span><span class="tl-msg"></span><span class="tl-st" data-st="${l[3]}"></span>`;
    }
    return el;
  }
  const stText = (s) => (s === "ok" ? "✓" : s === "run" ? "…" : s);
  const msgOf = (l) => (l[0] === "cmd" ? l[1] : l[2]);

  function renderAll() {
    body.innerHTML = "";
    TERM.forEach((l) => {
      const el = row(l);
      el.querySelector(".tl-msg").textContent = msgOf(l);
      const st = el.querySelector(".tl-st");
      if (st) st.textContent = stText(l[3]);
      el.classList.add("is-in");
      body.appendChild(el);
    });
    const c = document.createElement("div");
    c.className = "tl tl-cursor is-in";
    c.innerHTML = `<span class="tl-cmd">$ <i class="cursor"></i></span>`;
    body.appendChild(c);
  }

  let runId = 0, running = false;
  async function play() {
    const my = ++runId;
    running = true;
    body.innerHTML = "";
    for (const l of TERM) {
      if (my !== runId) return;
      const el = row(l);
      body.appendChild(el);
      requestAnimationFrame(() => el.classList.add("is-in"));
      const m = el.querySelector(".tl-msg");
      const txt = msgOf(l);
      const speed = l[0] === "cmd" ? 26 : 16;
      for (let i = 1; i <= txt.length; i++) {
        if (my !== runId) return;
        m.textContent = txt.slice(0, i);
        await wait(speed + Math.random() * 14);
      }
      const st = el.querySelector(".tl-st");
      if (st) { await wait(120); st.textContent = stText(l[3]); }
      await wait(l[0] === "cmd" ? 420 : 240);
    }
    const c = document.createElement("div");
    c.className = "tl tl-cursor is-in";
    c.innerHTML = `<span class="tl-cmd">$ <i class="cursor"></i></span>`;
    body.appendChild(c);
    await wait(6000);
    if (my !== runId) return;
    play();
  }

  /* ---------------- network canvas ---------------- */
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, nodes = [], edges = [], pulses = [], raf = 0, t0 = 0;
  const HUBS = ["brand", "listening", "media-mix", "ambassadors", "qa-gate", "analytics", "mcp"];
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  function build() {
    const r = rng(7);
    nodes = []; edges = []; pulses = [];
    const area = W * H;
    const n = Math.max(26, Math.min(90, Math.round(area / 15000)));
    const minD = Math.sqrt(area / n) * 0.62;
    // hubs on loose anchors, the rest by dart throwing
    const anchors = [[0.07, 0.80], [0.30, 0.91], [0.44, 0.10], [0.57, 0.80], [0.97, 0.12], [0.90, 0.88], [0.76, 0.68]];
    anchors.forEach((a, i) => nodes.push({ x: a[0] * W, y: a[1] * H, vx: (r() - 0.5) * 0.12, vy: (r() - 0.5) * 0.12, hub: true, label: HUBS[i], ph: r() * 6.28 }));
    let tries = 0;
    while (nodes.length < n && tries++ < 4000) {
      const x = r() * W, y = r() * H;
      if (nodes.every((o) => Math.hypot(o.x - x, o.y - y) > minD)) nodes.push({ x, y, vx: (r() - 0.5) * 0.18, vy: (r() - 0.5) * 0.18, hub: false, ph: r() * 6.28 });
    }
    // edges: each node to its 2 nearest, hubs to 3 nearest
    const seen = new Set();
    nodes.forEach((a, i) => {
      const d = nodes.map((b, j) => [Math.hypot(a.x - b.x, a.y - b.y), j]).filter((x) => x[1] !== i).sort((p, q) => p[0] - q[0]);
      d.slice(0, a.hub ? 3 : 2).forEach(([, j]) => {
        const k = i < j ? i + "-" + j : j + "-" + i;
        if (!seen.has(k)) { seen.add(k); edges.push([i, j]); }
      });
    });
    // a few hub-to-hub long links
    for (let i = 0; i < anchors.length - 1; i++) {
      const k = i + "-" + (i + 1);
      if (!seen.has(k)) { seen.add(k); edges.push([i, i + 1]); }
    }
  }

  function frame(ts) {
    if (!t0) t0 = ts;
    const dt = Math.min(48, ts - (frame.last || ts));
    frame.last = ts;
    ctx.clearRect(0, 0, W, H);
    if (!still && !reduce) {
      nodes.forEach((o) => {
        o.x += o.vx * dt * 0.06; o.y += o.vy * dt * 0.06;
        if (o.x < 0 || o.x > W) o.vx *= -1;
        if (o.y < 0 || o.y > H) o.vy *= -1;
      });
      if (pulses.length < 9 && Math.random() < 0.05) {
        const e = edges[(Math.random() * edges.length) | 0];
        pulses.push({ e, p: 0, dir: Math.random() < 0.5 ? 1 : -1, sp: 0.00045 + Math.random() * 0.0004 });
      }
    }
    // edges
    ctx.lineWidth = 1;
    edges.forEach(([i, j]) => {
      const a = nodes[i], b = nodes[j];
      const hub = a.hub || b.hub;
      ctx.strokeStyle = hub ? "rgba(255,255,255,0.20)" : "rgba(255,255,255,0.11)";
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    });
    // pulses
    pulses = pulses.filter((p) => p.p <= 1);
    pulses.forEach((p) => {
      p.p += p.sp * dt * 1.4;
      const a = nodes[p.e[0]], b = nodes[p.e[1]];
      const k = p.dir > 0 ? p.p : 1 - p.p;
      const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
      g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.283); ctx.fill();
    });
    // nodes
    nodes.forEach((o) => {
      if (o.hub) {
        const pr = 1 + 0.18 * Math.sin(ts * 0.0016 + o.ph);
        ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(o.x, o.y, 7 * (still || reduce ? 1 : pr), 0, 6.283); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(o.x, o.y, 2.6, 0, 6.283); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.42)";
        ctx.font = '500 10px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText(o.label.toUpperCase(), o.x + 13, o.y + 3.5);
      } else {
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.beginPath(); ctx.arc(o.x, o.y, 1.7, 0, 6.283); ctx.fill();
      }
    });
    if (!still && !reduce && !view.hidden) raf = requestAnimationFrame(frame);
    else raf = 0;
  }

  function resize() {
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function start() {
    resize();
    if (still || reduce) renderAll();
    else if (!running) play();
  }
  document.addEventListener("mz:mode", (e) => {
    if (e.detail.mode === "chat") { requestAnimationFrame(start); if (!raf) raf = requestAnimationFrame(frame); }
  });
  window.addEventListener("resize", () => { if (!view.hidden) resize(); });
  if (!view.hidden) start();
  window.MZ_CHAT_PH = { start };
})();
