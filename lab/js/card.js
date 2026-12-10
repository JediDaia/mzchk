/* MZCHK визитка: колесо (hover/tap по секторам), список кейсов, живой лог агентов.
 * Только реальные факты из кейсов. Для направлений без своей цифры — нейтральная строка. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /* ---------------- колесо ---------------- */
  const DEPT = {
    marketing: {
      title: "Маркетинг",
      cases: [
        ["300 млн", "Apple Music × Скриптонит", "охват кампании · 500+ креативов"],
        ["1 млн", "Музыкальный лейбл с нуля", "подписчики за год · Spotify, Apple Music, VK"],
        ["+20%", "Garage Eight", "Share of Voice · финтех, с 2025"]
      ]
    },
    emerging: {
      title: "Новое",
      cases: [
        ["$1 млн", "Project Hive · P2E NFT", "sold out · 85% коллекции до сих пор у держателей"],
        ["−2 часа", "Боты для редакции Omanko", "мониторинга новостей каждый день"]
      ]
    },
    corporate: {
      title: "Корпоративное",
      cases: [["20%", "Garage Eight", "времени менеджеров освободила агентная система"]]
    },
    sales: {
      title: "Продажи",
      cases: [
        ["+50%", "Apple Music × Скриптонит", "стриминговая выручка лейбла"],
        ["ROAS 400%", "IC3PEAK в Стамбуле", "перформанс-кампания · 700 зрителей"],
        ["3 233", "Международный CV/ML-саммит", "лида-эксперта"]
      ]
    },
    cx: {
      title: "CX",
      cases: [
        ["85%", "Project Hive", "коллекции до сих пор у держателей"],
        ["86%", "Игра к Kazan Summit во VK", "вовлечённость · 0 → 5 465 подписчиков"]
      ]
    },
    product: {
      title: "Продукт",
      cases: [["5 дней", "Backstage Audit", "AI-аудит маркетинга — план вместо общей презентации"]]
    }
  };

  const panelTitle = $("#dept-title");
  const panelCases = $("#dept-cases");
  const panel = $("#dept-panel");
  const wheel = $("#wheel");
  let active = null;

  function renderDept(id) {
    const d = DEPT[id];
    if (!d) return;
    panelTitle.textContent = d.title;
    const items = d.cases.map(
      ([num, name, sub]) => `
        <div class="dcase">
          <p class="dcase-num">${esc(num)}</p>
          <p class="dcase-name">${esc(name)}</p>
          <p class="dcase-sub">${esc(sub)}</p>
        </div>`
    );
    if (d.cases.length < 3) {
      items.push(`
        <div class="dcase dcase-neutral">
          <p class="dcase-sub">Остальное по этому направлению — в чате.</p>
        </div>`);
    }
    panelCases.innerHTML = items.join("");
  }

  function activate(id, instant) {
    if (!DEPT[id] || id === active) return;
    active = id;
    $$(".dept", wheel).forEach((g) => g.classList.toggle("is-active", g.dataset.dept === id));
    if (instant) {
      renderDept(id);
      return;
    }
    panel.classList.add("is-swapping");
    clearTimeout(activate._t);
    activate._t = setTimeout(() => {
      renderDept(id);
      panel.classList.remove("is-swapping");
    }, 140);
  }

  if (wheel) {
    $$(".dept", wheel).forEach((g) => {
      g.addEventListener("pointerenter", () => activate(g.dataset.dept));
      g.addEventListener("click", () => activate(g.dataset.dept));
      g.addEventListener("focus", () => activate(g.dataset.dept));
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate(g.dataset.dept);
        }
      });
    });
    activate("marketing", true);
  }

  /* ---------------- живой лог ---------------- */
  const LOG = [
    ["14:02:11", "→", "читаю бриф клиента", "", "brand-agent"],
    ["14:02:14", "→", "сверяю с тоном бренда", "Тон коммуникации", "brand-agent"],
    ["14:02:18", "→", "анализирую конкурентов", "Соцсети", "brand-agent"],
    ["14:02:23", "→", "собираю контент-план", "", "brand-agent"],
    ["14:02:27", "✓", "проверка качества пройдена", "", "qa-gate"],
    ["14:02:28", "✓", "контент-план готов", "", "qa-gate"]
  ];
  const logBody = $("#log-body");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let runId = 0;

  function buildRow(l) {
    const row = document.createElement("div");
    row.className = "lrow";
    row.innerHTML =
      `<span class="time">${l[0]}</span>` +
      `<span class="mark${l[1] === "✓" ? " is-ok" : ""}">${l[1]}</span>` +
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
    logBody.innerHTML = "";
    LOG.forEach((l) => {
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
    for (const l of LOG) {
      if (my !== runId) return;
      const row = buildRow(l);
      logBody.insertBefore(row, cur);
      const t = $(".msg-t", row);
      // метка времени и маркер появляются сразу, текст набирается
      requestAnimationFrame(() => row.classList.add("is-in"));
      await wait(180);
      // курсор идёт за набираемым текстом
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
    // держим готовый лог, затем проигрываем снова
    await wait(5200);
    if (my !== runId) return;
    if (visible) playLog();
    else idle = true;
  }

  let visible = false;
  let started = false;
  let idle = false;
  if (logBody) {
    if (reduce) {
      showAll();
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            visible = e.isIntersecting;
            if (visible && !started) {
              started = true;
              playLog();
            } else if (visible && idle) {
              idle = false;
              playLog();
            }
          });
        },
        { threshold: 0.35 }
      );
      io.observe($("#agent-log"));
      window.MZCHK_PLAY_LOG = playLog;
    }
  }
  window.MZCHK_CARD = { activate, DEPT };
})();
