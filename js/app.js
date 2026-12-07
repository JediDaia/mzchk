/* MZCHK prototype chat engine.
 *
 * LLM_HOOK
 * Replace scripted replies in `respond()` / `buildDiagnosis()` with a real model call:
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
  const modal = $("#modal");
  const modalBody = $("#modal-body");

  const state = {
    mode: "chat",
    phase: "idle", // idle | questions | diagnosis | done
    path: null,
    answers: { niche: null, stage: null, tried: null },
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
      <div class="msg-avatar" aria-hidden="true">ЕМ</div>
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

  /* ---------- classification ---------- */
  function classify(text) {
    const t = text.toLowerCase();
    for (const entry of window.MZCHK_KEYWORDS) {
      if (entry.words.some((w) => t.includes(w))) return entry.path;
    }
    return "generic";
  }

  const PROBLEM_LABEL = {
    sales: "Низкие продажи",
    conversion: "Низкая конверсия",
    brand: "Мой бренд не знают",
    launch: "Запускаю продукт",
    smm: "Не понимаю, что с соцсетями",
    start: "Не знаю, с чего начать"
  };

  /* ---------- flow ---------- */
  async function handleUserText(text) {
    if (state.busy) return;
    addUserMessage(text);

    if (state.phase === "idle") {
      const path = classify(text);
      await startQuestions(path);
      return;
    }
    if (state.phase === "questions") {
      parseFreeAnswers(text);
      await maybeDiagnose(true);
      return;
    }

    /* LLM_HOOK: follow-up after diagnosis should go to the model.
       For the prototype, keep a short honest closer and remind of next steps. */
    await assistantFollowup(
      "Зафиксировал. Чтобы разобрать это на ваших данных, лучше короткий созвон или аудит — там я уже смотрю материалы, а не общие причины. Если вопрос точечный по кейсу, напишите ещё раз конкретнее, после подключения модели я смогу отвечать живее."
    );
  }

  function parseFreeAnswers(text) {
    const t = text.toLowerCase();
    if (/финтех|trad|брокер|банк/.test(t)) state.answers.niche = "fintech";
    else if (/крипт|web3|nft|токен/.test(t)) state.answers.niche = "crypto";
    else if (!state.answers.niche) state.answers.niche = "other";

    if (/запуск|старт|только выш|ещё нет продаж/.test(t)) state.answers.stage = "launch";
    else if (/масштаб|растём|растет|растёт/.test(t)) state.answers.stage = "scale";
    else if (!state.answers.stage) state.answers.stage = "selling";

    if (/реклам|таргет|перформанс|закуп/.test(t)) state.answers.tried = "ads";
    else if (/smm|смм|органик|контент|соцсет/.test(t)) state.answers.tried = "smm";
    else if (!state.answers.tried) state.answers.tried = "none";
  }

  async function startQuestions(path) {
    state.path = path;
    state.phase = "questions";
    state.answers = { niche: null, stage: null, tried: null };
    state.busy = true;

    const row = addAssistantShell();
    showTyping(row);
    await sleep(700);
    const intro =
      "Понял задачу. Чтобы не гадать и не выдать универсальный рецепт, уточню три вещи — от них зависит, куда смотреть в первую очередь.";
    await streamText(row, intro, 14);
    const body = $(".msg-body", row);
    body.appendChild(renderQuestions());
    state.messages.push({ role: "assistant", text: intro, type: "questions" });
    state.busy = false;
    sendBtn.disabled = !inputEl.value.trim();
    scrollToBottom();
  }

  function renderQuestions() {
    const wrap = document.createElement("div");
    wrap.className = "q-block";
    wrap.id = "q-block";
    window.MZCHK_QUESTIONS.forEach((q, i) => {
      const item = document.createElement("div");
      item.className = "q-item";
      item.innerHTML = `<p class="q-label"><span class="q-num">0${i + 1}</span> ${escapeHtml(q.label)}</p>`;
      const chips = document.createElement("div");
      chips.className = "chips";
      q.chips.forEach((c) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip";
        btn.dataset.q = q.id;
        btn.dataset.id = c.id;
        btn.textContent = c.label;
        btn.addEventListener("click", () => selectAnswer(q.id, c.id, chips, btn));
        chips.appendChild(btn);
      });
      item.appendChild(chips);
      wrap.appendChild(item);
    });
    const row = document.createElement("div");
    row.className = "continue-row";
    const go = document.createElement("button");
    go.type = "button";
    go.className = "btn-continue";
    go.id = "btn-continue";
    go.textContent = "Продолжить";
    go.disabled = true;
    go.addEventListener("click", () => maybeDiagnose(true));
    row.appendChild(go);
    wrap.appendChild(row);
    return wrap;
  }

  function selectAnswer(qid, id, chips, btn) {
    if (state.phase !== "questions" || state.busy) return;
    state.answers[qid] = id;
    $$(".chip", chips).forEach((c) => c.classList.toggle("is-selected", c === btn));
    const ready = Object.values(state.answers).every(Boolean);
    const go = $("#btn-continue");
    if (go) go.disabled = !ready;
    if (ready) {
      // slight pause so the last chip click is visible
      setTimeout(() => maybeDiagnose(false), 280);
    }
  }

  let diagnosing = false;
  async function maybeDiagnose(force) {
    if (diagnosing || state.phase !== "questions") return;
    const ready = Object.values(state.answers).every(Boolean);
    if (!ready && !force) return;
    if (!ready && force) {
      // fill leftovers with 'other' / 'selling' / 'none' only if user explicitly continued
      if (!state.answers.niche) state.answers.niche = "other";
      if (!state.answers.stage) state.answers.stage = "selling";
      if (!state.answers.tried) state.answers.tried = "none";
    }
    diagnosing = true;
    const go = $("#btn-continue");
    if (go) go.disabled = true;
    await deliverDiagnosis();
    diagnosing = false;
  }

  function nicheHint() {
    const n = state.answers.niche;
    if (n === "fintech") return "В финтехе это особенно критично: доверие и ясность обещания весят больше, чем ещё один креатив.";
    if (n === "crypto") return "В крипте и web3 ставка ещё выше: без репутации и понятного обещания запуск сгорает вместе с первым циклом хайпа.";
    return "";
  }

  async function deliverDiagnosis() {
    state.busy = true;
    state.phase = "diagnosis";
    const path = window.MZCHK_PATHS[state.path] || window.MZCHK_PATHS.generic;
    const row = addAssistantShell();
    showTyping(row);
    await sleep(900);
    let intro = path.intro;
    const hint = nicheHint();
    if (hint) intro = intro + " " + hint;
    await streamText(row, intro, 13);

    const body = $(".msg-body", row);
    const diag = document.createElement("div");
    diag.className = "diagnosis";
    diag.innerHTML = `
      <section class="diag-section">
        <p class="diag-kicker">Вероятная причина</p>
        <p>${escapeHtml(path.cause)}</p>
      </section>
      <section class="diag-section">
        <p class="diag-kicker">Что делать</p>
        <ol class="steps">
          ${path.steps
            .map(
              (s, i) =>
                `<li><span class="step-n">${i + 1}</span><span>${escapeHtml(s)}</span></li>`
            )
            .join("")}
        </ol>
      </section>
      ${renderCaseCard(path.caseId)}
      <section class="next-block">
        <p class="diag-kicker">Следующий шаг</p>
        <p>${escapeHtml(path.closer)}</p>
        <div class="next-actions">
          <button type="button" class="btn-primary" data-act="consult">Записаться на консультацию</button>
          <button type="button" class="btn-outline" data-act="product">Посмотреть продукт</button>
          <button type="button" class="btn-ghost" data-act="lead">Оставить контакт</button>
        </div>
        <div class="lead-slot"></div>
      </section>
    `;
    body.appendChild(diag);
    diag.style.opacity = "0";
    diag.style.transform = "translateY(8px)";
    requestAnimationFrame(() => {
      diag.style.transition = "opacity .45s cubic-bezier(.22,1,.36,1), transform .45s cubic-bezier(.22,1,.36,1)";
      diag.style.opacity = "1";
      diag.style.transform = "none";
    });

    diag.addEventListener("click", onNextAction);
    state.messages.push({
      role: "assistant",
      type: "diagnosis",
      path: state.path,
      answers: { ...state.answers },
      text: intro + "\n" + path.cause
    });
    state.phase = "done";
    state.busy = false;
    sendBtn.disabled = !inputEl.value.trim();
    scrollToBottom();
  }

  function renderCaseCard(caseId) {
    const c = window.MZCHK_CASES[caseId];
    if (!c) return "";
    const metrics = c.metrics
      .map(
        ([k, v]) =>
          `<li><b>${escapeHtml(k)}</b>${v ? " " + escapeHtml(v) : ""}</li>`
      )
      .join("");
    return `
      <article class="case-card">
        <p class="diag-kicker">Похожий кейс</p>
        <h3>${escapeHtml(c.title)}</h3>
        <p>${escapeHtml(c.text)}</p>
        <ul class="metrics">${metrics}</ul>
      </article>`;
  }

  function onNextAction(e) {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === "consult") openConsult();
    if (act === "product") openProduct();
    if (act === "lead") openLeadForm(btn.closest(".next-block"));
  }

  function openConsult() {
    /* TELEGRAM_LEAD_HOOK: also ping Telegram that someone asked for a consult. */
    openModal(`
      <p class="diag-kicker">Консультация</p>
      <h2 id="modal-title">Короткий разбор задачи</h2>
      <p>Календарь подключим в следующей версии. Пока напишите мне напрямую в Telegram — так быстрее.</p>
      <a class="btn-primary" href="https://t.me/mzchkcom" target="_blank" rel="noopener">Написать в Telegram</a>
    `);
  }

  function openProduct() {
    const p = window.MZCHK_PRODUCT;
    openModal(`
      <p class="diag-kicker">Продукт</p>
      <h2 id="modal-title">${escapeHtml(p.name)}</h2>
      <p class="price">${escapeHtml(p.price)}</p>
      <p>${escapeHtml(p.title)}</p>
      <ul>${p.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>
      <p>${escapeHtml(p.note)}</p>
      <button type="button" class="btn-primary" data-close-modal data-act-consult>Записаться на консультацию</button>
    `);
    modalBody.querySelector("[data-act-consult]")?.addEventListener("click", () => {
      closeModal();
      openConsult();
    });
  }

  function openLeadForm(block) {
    const slot = block.querySelector(".lead-slot");
    if (slot.querySelector("form") || slot.querySelector(".success-note")) return;
    slot.innerHTML = `
      <form class="lead-form" id="lead-form">
        <label>Имя
          <input name="name" type="text" required autocomplete="name" placeholder="Как к вам обращаться" />
        </label>
        <label>Telegram или email
          <input name="contact" type="text" required autocomplete="off" placeholder="@username или name@email.com" />
        </label>
        <button type="submit" class="btn-primary">Отправить</button>
      </form>
    `;
    slot.querySelector("form").addEventListener("submit", submitLead);
    slot.querySelector("input").focus();
    scrollToBottom();
  }

  function submitLead(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = form.name.value.trim();
    const contact = form.contact.value.trim();
    if (!name || !contact) return;

    /* TELEGRAM_LEAD_HOOK
       Send this payload to Telegram / backend. Prototype only shows success UI.
       payload = {
         name, contact,
         path: state.path,
         answers: state.answers,
         transcript: state.messages,
         source: "site-chat"
       }
    */
    const slot = form.parentElement;
    const safeName = escapeHtml(name);
    slot.innerHTML = `<div class="success-note">Спасибо, ${safeName}. Контакт записан. На следующем шаге такие заявки будут приходить мне в Telegram — я выйду на связь.</div>`;
  }

  async function assistantFollowup(text) {
    state.busy = true;
    const row = addAssistantShell();
    showTyping(row);
    await sleep(600);
    await streamText(row, text, 14);
    state.messages.push({ role: "assistant", text });
    state.busy = false;
    sendBtn.disabled = !inputEl.value.trim();
    scrollToBottom();
  }

  /* ---------- modal ---------- */
  function openModal(html) {
    modalBody.innerHTML = html;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.hidden = true;
    modalBody.innerHTML = "";
    document.body.style.overflow = "hidden";
  }
  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close-modal]")) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  /* ---------- reset ---------- */
  function resetChat() {
    state.phase = "idle";
    state.path = null;
    state.answers = { niche: null, stage: null, tried: null };
    state.busy = false;
    state.messages = [];
    diagnosing = false;
    const thread = $(".thread", transcriptEl);
    if (thread) thread.remove();
    emptyEl.hidden = false;
    newBtn.hidden = true;
    inputEl.value = "";
    resizeInput();
  }
  newBtn.addEventListener("click", resetChat);

  /* ---------- chips on empty state ---------- */
  $("#problem-chips").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-problem]");
    if (!chip || state.phase !== "idle") return;
    const id = chip.dataset.problem;
    const label = PROBLEM_LABEL[id] || chip.textContent.trim();
    addUserMessage(label);
    startQuestions(id);
  });

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- preview helpers for screenshots / QA ---------- */
  async function jumpToDiagnosis(pathId = "smm", answers) {
    resetChat();
    const label = PROBLEM_LABEL[pathId] || window.MZCHK_PATHS[pathId]?.label || pathId;
    addUserMessage(label);
    state.path = pathId;
    state.answers = answers || { niche: "fintech", stage: "selling", tried: "smm" };
    // render a compact questions recap so the thread looks mid-conversation
    const recap = addAssistantShell();
    const a = state.answers;
    const nicheMap = { fintech: "Финтех", crypto: "Крипта / web3", other: "Другое" };
    const stageMap = { launch: "Запуск", selling: "Уже есть продажи", scale: "Масштабируемся" };
    const triedMap = { ads: "Реклама", smm: "Органика и SMM", none: "Пока ничего системного" };
    await streamText(
      recap,
      "Понял задачу. Чтобы не гадать, уточнил нишу, стадию и что уже пробовали.",
      0
    );
    addUserMessage(
      [nicheMap[a.niche], stageMap[a.stage], triedMap[a.tried]].filter(Boolean).join(" · ")
    );
    await deliverDiagnosis();
  }

  window.MZCHK_PROTO = {
    setMode,
    openChat,
    resetChat,
    jumpToDiagnosis,
    state,
    /* instant, no animation — for screenshots */
    async showPreview(kind) {
      if (kind === "card") {
        setMode("card");
        $("#view-card").scrollTop = 0;
        return;
      }
      setMode("chat");
      if (kind === "empty") {
        resetChat();
        return;
      }
      if (kind === "diagnosis") {
        await jumpToDiagnosis("smm", {
          niche: "fintech",
          stage: "selling",
          tried: "smm"
        });
        // scroll so diagnosis + next steps are in frame
        pinTranscriptTo($(".diagnosis"), 10);
      }
    }
  };

  /* boot from query: ?mode=card | ?preview=diagnosis */
  const params = new URLSearchParams(location.search);
  const preview = params.get("preview");
  const mode = params.get("mode");
  if (mode === "card") setMode("card");
  if (preview === "diagnosis" || preview === "smm") {
    setMode("chat");
    window.MZCHK_PROTO.showPreview("diagnosis");
  } else if (preview === "card") {
    setMode("card");
  }

  resizeInput();
})();
