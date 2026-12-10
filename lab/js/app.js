/* MZCHK prototype chat engine.
 *
 * LLM_HOOK
 * Replace the mock replies in `mockModel()` with a real model call (see askModel below):
 *   POST /api/chat { messages, sessionId, path, answers }
 * Keep the same UI primitives: stream tokens into `.msg-text`, then append structured blocks.
 * Ground the model on window.MZCHK_CASES + positioning. Speak in first person as Eugene.
 *
 * TELEGRAM_LEAD_HOOK
 * When the user submits the contact form (`submitLead`) or taps consult (`openConsult`),
 * notify Eugene in Telegram with: name, contact, problem path, answers, full transcript.
 *   POST /api/lead { name, contact, path, answers, transcript, source }
 * Nothing is sent in this prototype.
 */

(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const app = $("#app");
  const transcriptEl = $("#transcript");
  const emptyEl = $("#empty-state");
  const inputEl = $("#composer-input");
  const sendBtn = $("#send-btn");
  const formEl = $("#composer");
  const newBtn = $("#btn-new");

  const state = {
    mode: "chat",
    phase: "idle", // idle | answered | solution
    topic: null,
    busy: false,
    messages: []
  };

  /* ---------- mode ---------- */
  function setMode(mode) {
    state.mode = mode;
    app.classList.toggle("mode-chat", mode === "chat");
    app.classList.toggle("mode-card", mode === "card");
    $("#view-chat").hidden = mode !== "chat";
    $("#view-card").hidden = mode !== "card";
    $$(".mode-btn").forEach((b) => {
      const on = b.dataset.mode === mode;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
    });
    document.body.style.overflow = "hidden";
  }

  $$(".mode-btn").forEach((b) =>
    b.addEventListener("click", () => setMode(b.dataset.mode))
  );
  /* open the chat, optionally pre-filling the composer (no auto-send) */
  function openChat(prefill) {
    setMode("chat");
    if (typeof prefill === "string" && !state.busy) {
      inputEl.value = prefill;
      resizeInput();
    }
    setTimeout(() => {
      inputEl.focus();
      inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
    }, 50);
  }
  $("#dept-chat").addEventListener("click", () => openChat());
  $("#btn-run-task").addEventListener("click", () =>
    openChat("Хочу запустить ИИ-агентов на своей задаче. Вот она: ")
  );
  $("#btn-to-chat-footer").addEventListener("click", () => {
    setMode("chat");
    setTimeout(() => inputEl.focus(), 50);
  });
  $("#btn-about-chat").addEventListener("click", () => openChat());
  $("#brand-home").addEventListener("click", (e) => {
    e.preventDefault();
    setMode("chat");
  });

  /* ---------- composer ---------- */
  function resizeInput() {
    inputEl.style.height = "auto";
    inputEl.style.height = Math.min(inputEl.scrollHeight, 160) + "px";
    sendBtn.disabled = state.busy || !inputEl.value.trim();
  }
  inputEl.addEventListener("input", resizeInput);
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      formEl.requestSubmit();
    }
  });
  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = inputEl.value.trim();
    if (!text || state.busy) return;
    inputEl.value = "";
    resizeInput();
    handleUserText(text);
  });

  /* ---------- transcript helpers ---------- */
  function ensureThread() {
    let thread = $(".thread", transcriptEl);
    if (!thread) {
      thread = document.createElement("div");
      thread.className = "thread";
      transcriptEl.appendChild(thread);
    }
    return thread;
  }

  function hideEmpty() {
    emptyEl.hidden = true;
    newBtn.hidden = false;
    ensureThread();
  }

  function scrollToBottom(smooth = false) {
    transcriptEl.scrollTo({
      top: transcriptEl.scrollHeight,
      behavior: smooth ? "smooth" : "auto"
    });
  }

  function pinTranscriptTo(el, pad = 12) {
    if (!el) return;
    const trans = transcriptEl;
    const offset =
      el.getBoundingClientRect().top -
      trans.getBoundingClientRect().top +
      trans.scrollTop -
      pad;
    trans.scrollTo({ top: Math.max(0, offset), behavior: "auto" });
  }

  function addUserMessage(text) {
    hideEmpty();
    const thread = ensureThread();
    const row = document.createElement("div");
    row.className = "msg msg-user";
    row.innerHTML = `<div class="bubble"></div>`;
    row.querySelector(".bubble").textContent = text;
    thread.appendChild(row);
    state.messages.push({ role: "user", text });
    scrollToBottom();
    return row;
  }

  function addAssistantShell() {
    hideEmpty();
    const thread = ensureThread();
    const row = document.createElement("div");
    row.className = "msg msg-assistant";
    row.innerHTML = `
      <div class="msg-avatar" aria-hidden="true"><img src="../assets/img/photo-3-avatar.webp" alt="" /></div>
      <div class="msg-body">
        <div class="msg-text"></div>
      </div>`;
    thread.appendChild(row);
    scrollToBottom();
    return row;
  }

  function showTyping(row) {
    const box = $(".msg-text", row);
    box.innerHTML = `<div class="typing" aria-label="Печатает"><span></span><span></span><span></span></div>`;
  }

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async function streamText(row, text, speed = 16) {
    const box = $(".msg-text", row);
    box.innerHTML = "";
    const p = document.createElement("p");
    box.appendChild(p);
    const caret = document.createElement("span");
    caret.className = "stream-caret";
    const words = text.split(/(\s+)/);
    let acc = "";
    for (let i = 0; i < words.length; i++) {
      acc += words[i];
      p.textContent = acc;
      p.appendChild(caret);
      scrollToBottom(false);
      if (words[i].trim()) await sleep(speed);
    }
    caret.remove();
    return box;
  }

  /* =====================================================================
   *  Чат: свободный диалог (макет логики ИИ до подключения модели).
   *  Ход разговора как в эскизе chat-flow:
   *   1) свободный вопрос → ответ по делу + одно уточнение;
   *   2) ответ пользователя → предварительное решение:
   *      «В чём проблема / План действий / Похожий опыт» + мягкая кнопка
   *      «Разобрать с Евгением на консультации →»;
   *   3) карточка «Бесплатная консультация 30 минут».
   *  Никаких шагов квиза, прогресса и карточек с ценами.
   * ===================================================================== */

  /* LLM_HOOK
   * Когда появится модель, замените тело askModel() на вызов бэкенда:
   *   const res = await fetch('/api/chat', { method: 'POST',
   *     headers: { 'Content-Type': 'application/json' },
   *     body: JSON.stringify({ system: await loadSystemPrompt(), messages: state.messages }) });
   * Системный промпт лежит в llm/system-prompt.md.
   * Ответ модели преобразуйте в тот же объект, который возвращает mockModel():
   *   { kind: 'answer' | 'solution' | 'consult' | 'followup', paragraphs: [...], list: [...],
   *     clarify: '...', plan: { problem, steps: [...], caseTitle, caseSub }, softCta: bool }
   * Интерфейс (renderAnswer) менять не нужно.
   */
  async function loadSystemPrompt() {
    if (loadSystemPrompt.cache) return loadSystemPrompt.cache;
    try {
      const r = await fetch("llm/system-prompt.md");
      loadSystemPrompt.cache = r.ok ? await r.text() : "";
    } catch (e) {
      loadSystemPrompt.cache = "";
    }
    return loadSystemPrompt.cache;
  }

  const GARAGE_CASE = {
    title: "Garage Eight",
    sub: "Агентная система освободила 20% времени менеджеров · +20% Share of Voice, 2025"
  };

  const TOPICS = {
    "smm-time": {
      words: ["съедает", "времени", "сам делаю", "всё сам", "все сам", "держу", "держится", "на мне", "руками", "операционк"],
      answer: [
        "Чаще всего так бывает, когда у маркетинга нет системы: контент-план, тон бренда и отчёты живут в голове одного человека, поэтому всё замыкается на нём.",
        "Я бы начал с трёх вещей:"
      ],
      list: [
        "зафиксировать, что бренд обещает и каким тоном говорит, чтобы это мог повторить кто угодно, включая ИИ;",
        "собрать постоянные задачи: план, производство, проверку, отчёт;",
        "отдать повторяющуюся часть агентам, а человеку оставить смысл и решения."
      ],
      fact: "В Garage Eight агентная система освободила 20% времени менеджеров именно за счёт такого разделения.",
      clarify: "Чтобы дать решение точнее: у вас есть команда или подрядчики, или всё сейчас на вас и одном SMM-специалисте?",
      plan: {
        problem: "Маркетинг оценивают по активности, а не по влиянию на бизнес. Пока нет связи «контент → заявка → продажа», кажется, что всё держится на личном участии.",
        steps: [
          "Описать бренд один раз: позиционирование, тон, ключевые сообщения.",
          "Привязать каждую рубрику к цели: охват, заявки или продажи.",
          "Передать план, черновики и сбор отчёта ИИ-агентам, оставить за человеком проверку.",
          "Ввести один еженедельный отчёт: что сработало и что принесло заявки."
        ]
      }
    },
    payoff: {
      words: ["окупа", "эффектив", "результат", "roi", "roas", "метрик", "отчёт", "отчет", "измер", "сколько даёт", "сколько дает", "работает ли"],
      answer: [
        "Окупаемость маркетинга обычно не видна не потому, что её нет, а потому, что отчёты собраны вокруг активности: лайки, охваты, подписчики. Они не отвечают на вопрос, что из этого привело к заявке и продаже.",
        "Я бы связал маркетинг с бизнесом в три шага:"
      ],
      list: [
        "выбрать одну главную метрику, которая важна бизнесу: заявки, продажи или стоимость привлечения;",
        "протянуть цепочку от касания до этой метрики по каждому каналу;",
        "смотреть её раз в неделю на одной странице, а остальное считать шумом."
      ],
      fact: "",
      clarify: "Что для вас сейчас главный признак, что маркетинг работает: заявки, продажи или узнаваемость?",
      plan: {
        problem: "Маркетинг оценивают по активности, а не по влиянию на бизнес. Пока нет связи «контент → заявка → продажа», непонятно, что из вложений реально работает.",
        steps: [
          "Определить одну бизнес-метрику, к которой привязан маркетинг.",
          "Разметить каналы и рубрики по цели: охват, заявки или продажи.",
          "Собрать еженедельный отчёт на одну страницу: охват → переходы → заявки → продажи.",
          "Отдать сбор данных ИИ-агентам, оставить за человеком выводы и решения."
        ]
      }
    },
    ai: {
      words: ["внедрить ии", "внедрение ии", "ии в маркет", "искусствен", "агент", "нейросет", "автоматиз", "gpt", "чат-бот", "чатбот"],
      answer: [
        "Внедрять ИИ в маркетинг лучше не с выбора инструмента, а с описания того, что вы делаете руками снова и снова. Именно эту часть агенты забирают лучше всего.",
        "Обычно порядок такой:"
      ],
      list: [
        "описать бренд: позиционирование, тон и ключевые сообщения, чтобы агент говорил как вы;",
        "выделить повторяющиеся задачи: мониторинг, черновики, контент-план, сбор отчёта;",
        "поставить проверку человеком на выходе, чтобы тон и смысл не уплывали."
      ],
      fact: "В Garage Eight так построенная агентная система освободила 20% времени менеджеров.",
      clarify: "Какие задачи в маркетинге сейчас отнимают у команды больше всего времени?",
      plan: {
        problem: "ИИ часто внедряют точечно, без правил бренда и без проверки. Тогда он ускоряет производство, но размывает тон и не снимает нагрузку с команды.",
        steps: [
          "Описать бренд один раз: позиционирование, тон, ключевые сообщения.",
          "Выбрать 2–3 повторяющиеся задачи, которые можно отдать агентам первыми.",
          "Настроить агентов на этих правилах и поставить проверку качества на выходе.",
          "Измерить, сколько времени команды освободилось, и расширять дальше."
        ]
      }
    },
    "brand-weak": {
      words: ["бренд", "слаб", "не знают", "узнава", "репутац", "позиционир", "отличи"],
      answer: [
        "Бренд выглядит слабо, когда у него нет жёсткого ассоциативного ряда: его нельзя узнать за несколько секунд и нельзя пересказать своими словами.",
        "Я бы начал с основы:"
      ],
      list: [
        "зафиксировать одну конструкцию бренда: позиция, обещание, визуальный и вербальный код;",
        "провести её через все точки контакта, а не вести каждый канал как отдельный проект;",
        "долго бить в одной теме, чтобы появился свой голос на рынке."
      ],
      fact: "",
      clarify: "Где вы сильнее всего чувствуете, что бренд «не считывается»: в соцсетях, на сайте или в продажах?",
      plan: {
        problem: "Коммуникации есть, а идентичности нет. Каналы живут отдельно, тон плавает, и рынок не запоминает вас.",
        steps: [
          "Сформулировать позицию и обещание бренда на одной странице.",
          "Собрать ключевые сообщения и тон, чтобы их можно было повторить без презентации.",
          "Свести точки контакта к одной конструкции бренда.",
          "Проверять, что выходит от имени бренда, по этим правилам."
        ]
      }
    },
    sales: {
      words: ["продаж", "не прода", "мало заяв", "нет заяв", "выручк", "касс", "конверс", "лид"],
      answer: [
        "Чаще всего продажи не растут не потому, что «мало трафика». Трафик может быть, а доверие и оффер не собираются в одну цепочку: человек не понимает, почему вы, почему сейчас и что будет после оплаты.",
        "Я бы проверил три места:"
      ],
      list: [
        "одна формулировка: кто вы, для кого и какую задачу закрываете;",
        "одно обещание и одно действие на пути к заявке или оплате;",
        "метрика не охвата, а стоимости заявки и качества лида."
      ],
      fact: "",
      clarify: "Где, по вашим ощущениям, теряются люди: до заявки или уже после первого контакта?",
      plan: {
        problem: "Слабая связка бренд → оффер → точка входа. На каждом контакте сообщение чуть другое, поэтому даже тёплый трафик не доходит до покупки.",
        steps: [
          "Собрать одну формулировку оффера и провести её через все точки контакта.",
          "Убрать лишние шаги до заявки: одно обещание, одно действие.",
          "Замерить стоимость заявки и качество лида, а не только охват.",
          "Проверить, где в цепочке теряется доверие, и чинить сначала это."
        ]
      }
    },
    generic: {
      words: [],
      answer: [
        "Принял задачу. По моему опыту такие запросы почти всегда сходятся в одной точке: бренд, оффер и система касаний не собраны вместе, поэтому результат сложно предсказать и измерить.",
        "С чего я бы начал:"
      ],
      list: [
        "зафиксировать позицию и обещание так, чтобы их можно было повторить без презентации;",
        "свести коммуникации к одной главной метрике и одному следующему шагу для клиента;",
        "посмотреть, где в цепочке теряется смысл или доверие."
      ],
      fact: "",
      clarify: "Расскажите чуть подробнее: что именно сейчас не устраивает в маркетинге?",
      plan: {
        problem: "Точки контакта работают по отдельности: где-то контент, где-то реклама, где-то продукт, но человек не проходит один понятный путь.",
        steps: [
          "Зафиксировать позицию и обещание на одной странице.",
          "Выбрать одну главную метрику и одно следующее действие для клиента.",
          "Найти место в цепочке, где теряется смысл или доверие, и чинить сначала его.",
          "Отдать повторяющуюся часть работы ИИ-агентам."
        ]
      }
    }
  };

  const CONSULT_RE = /консультац|созвон|созвоним|встрет|записат|поговорить с (вами|тобой)|разобрать с евгением/i;
  const SERVICES_RE = /сколько стоит|цена|стоимость|прайс|какие услуги|что вы предлага|формат(ы)? работы|backstage|ии-отдел/i;

  function detectTopic(text) {
    const t = text.toLowerCase();
    let best = "generic";
    let bestScore = 0;
    for (const [id, topic] of Object.entries(TOPICS)) {
      const score = topic.words.reduce((n, w) => n + (t.includes(w) ? 1 : 0), 0);
      if (score > bestScore) {
        bestScore = score;
        best = id;
      }
    }
    return best;
  }

  /* Макет модели. Возвращает структурированный ответ (см. LLM_HOOK выше). */
  function mockModel(text) {
    if (CONSULT_RE.test(text)) return { kind: "consult" };

    if (SERVICES_RE.test(text)) {
      return {
        kind: "followup",
        paragraphs: [
          "Я помогаю в трёх форматах: ИИ-отдел маркетинга, Backstage Audit и консалтинг «бренд + ИИ». Какой подойдёт именно вам, лучше понять после короткого разбора задачи."
        ],
        softCta: true
      };
    }

    if (state.phase === "idle") {
      state.topic = detectTopic(text);
      const t = TOPICS[state.topic];
      state.phase = "answered";
      return {
        kind: "answer",
        paragraphs: t.answer,
        list: t.list,
        fact: t.fact,
        clarify: t.clarify
      };
    }

    if (state.phase === "answered") {
      const t = TOPICS[state.topic] || TOPICS.generic;
      state.phase = "solution";
      return {
        kind: "solution",
        intro: "Понял. Тогда предварительное решение такое:",
        plan: { ...t.plan, case: GARAGE_CASE },
        outro: "Это предварительная картина. Чтобы адаптировать план под ваши каналы и цифры, лучше разобрать его вместе.",
        softCta: true
      };
    }

    return {
      kind: "followup",
      paragraphs: [
        "Хороший вопрос. Точный ответ здесь зависит от ваших каналов и цифр, поэтому предлагаю разобрать его вместе на бесплатной консультации."
      ],
      softCta: true
    };
  }

  async function askModel(text) {
    /* LLM_HOOK: здесь будет вызов модели с системным промптом из llm/system-prompt.md */
    await loadSystemPrompt();
    return mockModel(text);
  }

  /* ---------- рендер ответа ---------- */
  async function streamParagraphs(box, paragraphs, speed) {
    for (const text of paragraphs) {
      const p = document.createElement("p");
      p.className = "a-para";
      box.appendChild(p);
      if (speed === 0) {
        p.textContent = text;
        continue;
      }
      const caret = document.createElement("span");
      caret.className = "stream-caret";
      const words = text.split(/(\s+)/);
      let acc = "";
      for (const w of words) {
        acc += w;
        p.textContent = acc;
        p.appendChild(caret);
        scrollToBottom(false);
        if (w.trim()) await sleep(speed);
      }
      caret.remove();
    }
  }

  function planHtml(plan) {
    return `
      <div class="plan">
        <div class="plan-sec">
          <p class="kick">В чём проблема</p>
          <p>${escapeHtml(plan.problem)}</p>
        </div>
        <div class="plan-sec">
          <p class="kick">План действий</p>
          <ol class="plan-steps">
            ${plan.steps.map((s, i) => `<li><span class="sn">0${i + 1}</span><span>${escapeHtml(s)}</span></li>`).join("")}
          </ol>
        </div>
        <div class="plan-sec">
          <p class="kick">Похожий опыт</p>
          <p class="plan-case-title">${escapeHtml(plan.case.title)}</p>
          <p class="plan-case-sub">${escapeHtml(plan.case.sub)}</p>
        </div>
      </div>`;
  }

  function softCtaHtml() {
    return `<div class="soft-row"><button type="button" class="soft-chip" data-consult>Разобрать с Евгением на консультации <span aria-hidden="true">→</span></button></div>`;
  }

  function consultCardHtml() {
    return `
      <p class="a-para">С удовольствием разберу вашу ситуацию. Вот как это можно сделать:</p>
      <div class="consult-card">
        <p class="kick">Следующий шаг</p>
        <h3>Бесплатная консультация 30 минут</h3>
        <p class="consult-desc">Созвонимся и пройдём по вашему маркетингу: где он держится на вас, что можно отдать системе и агентам, и как измерять результат.</p>
        <ul class="consult-list">
          <li>Разберём ваш текущий процесс и отчёты</li>
          <li>Сверим план из чата с вашей ситуацией</li>
          <li>Наметим, что делать в первую очередь</li>
        </ul>
        <a class="btn-primary" href="https://t.me/mzchkcom" target="_blank" rel="noopener" data-consult-link>Выбрать время <span aria-hidden="true">→</span></a>
        <a class="consult-tg" href="https://t.me/mzchkcom" target="_blank" rel="noopener">или написать в Telegram</a>
      </div>`;
  }

  function fadeIn(el) {
    el.style.opacity = "0";
    el.style.transform = "translateY(8px)";
    requestAnimationFrame(() => {
      el.style.transition = "opacity .45s cubic-bezier(.22,1,.36,1), transform .45s cubic-bezier(.22,1,.36,1)";
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  }

  async function renderAnswer(resp, instant) {
    const speed = instant ? 0 : 11;
    const row = addAssistantShell();
    if (!instant) {
      showTyping(row);
      await sleep(650);
    }
    const box = $(".msg-text", row);
    box.innerHTML = "";

    if (resp.kind === "consult") {
      box.innerHTML = consultCardHtml();
      fadeIn(box);
      /* TELEGRAM_LEAD_HOOK: отметить, что посетитель дошёл до приглашения на консультацию. */
      state.messages.push({ role: "assistant", type: "consult", text: "Бесплатная консультация 30 минут" });
      scrollToBottom();
      return row;
    }

    if (resp.kind === "solution") {
      await streamParagraphs(box, [resp.intro], speed);
      const plan = document.createElement("div");
      plan.innerHTML = planHtml(resp.plan);
      box.appendChild(plan.firstElementChild);
      await streamParagraphs(box, [resp.outro], speed);
      if (resp.softCta) box.insertAdjacentHTML("beforeend", softCtaHtml());
      state.messages.push({ role: "assistant", type: "solution", text: resp.intro });
      scrollToBottom();
      return row;
    }

    await streamParagraphs(box, resp.paragraphs || [], speed);
    if (resp.list && resp.list.length) {
      const ul = document.createElement("ul");
      ul.className = "a-list";
      ul.innerHTML = resp.list.map((li) => `<li>${escapeHtml(li)}</li>`).join("");
      box.appendChild(ul);
    }
    const tail = [];
    if (resp.fact) tail.push(resp.fact);
    if (resp.clarify) tail.push(resp.clarify);
    await streamParagraphs(box, tail, speed);
    if (resp.softCta) box.insertAdjacentHTML("beforeend", softCtaHtml());
    state.messages.push({ role: "assistant", type: resp.kind, text: (resp.paragraphs || []).join("\n") });
    scrollToBottom();
    return row;
  }

  async function handleUserText(text, instant) {
    if (state.busy) return;
    addUserMessage(text);
    state.busy = true;
    sendBtn.disabled = true;
    const resp = await askModel(text);
    await renderAnswer(resp, instant);
    state.busy = false;
    sendBtn.disabled = !inputEl.value.trim();
  }

  async function showConsultation(instant) {
    if (state.busy) return;
    state.busy = true;
    await renderAnswer({ kind: "consult" }, instant);
    state.busy = false;
  }

  transcriptEl.addEventListener("click", (e) => {
    if (e.target.closest("[data-consult]")) showConsultation(false);
  });

  /* ---------- starter chips on welcome ---------- */
  $("#problem-chips").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-starter]");
    if (!chip || state.busy) return;
    handleUserText(chip.textContent.trim());
  });

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- reset ---------- */
  function resetChat() {
    state.phase = "idle";
    state.topic = null;
    state.busy = false;
    state.messages = [];
    const thread = $(".thread", transcriptEl);
    if (thread) thread.remove();
    emptyEl.hidden = false;
    newBtn.hidden = true;
    inputEl.value = "";
    resizeInput();
  }
  newBtn.addEventListener("click", resetChat);

  window.MZCHK_PROTO = {
    setMode,
    openChat,
    resetChat,
    state,
    /* instant, no animation — for screenshots. kind: empty | answer | solution | consult | card */
    async showPreview(kind) {
      if (kind === "card") {
        setMode("card");
        $("#view-card").scrollTop = 0;
        return;
      }
      setMode("chat");
      resetChat();
      if (kind === "empty") return;
      await handleUserText("У меня маркетинг держится на мне лично. Как перестать делать всё самому и понять, что это вообще даёт?", true);
      if (kind === "answer") return;
      await handleUserText("Я и один SMM-специалист. Отчётов по сути нет: лайки есть, а что из этого даёт продажи, непонятно.", true);
      if (kind === "solution") {
        pinTranscriptTo($(".plan")?.closest(".msg"), 10);
        return;
      }
      if (kind === "consult") {
        await showConsultation(true);
        const cards = $$(".consult-card");
        pinTranscriptTo(cards[cards.length - 1]?.closest(".msg"), 10);
      }
    }
  };

  /* boot from query: ?mode=card | ?preview=answer|solution|consult */
  const params = new URLSearchParams(location.search);
  const preview = params.get("preview");
  const mode = params.get("mode");
  if (mode === "card") setMode("card");
  if (preview) {
    window.MZCHK_PROTO.showPreview(preview === "diagnosis" ? "solution" : preview);
  }

  resizeInput();
})();
