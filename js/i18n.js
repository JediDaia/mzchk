/* EN | RU switch. EN is the default. Strings: js/i18n-dict.js (generated from tools/texts.py). */
(function () {
  const D = window.MZ_I18N;
  const KEY = "mzchk-lang";
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let lang = "en";

  function detect() {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "en" || q === "ru") return q;
    try {
      const s = localStorage.getItem(KEY);
      if (s === "en" || s === "ru") return s;
    } catch (e) {}
    return "en";
  }

  const t = (k) => (D.ui[k] ? D.ui[k][lang] : k);

  function apply() {
    document.documentElement.lang = lang;
    document.title = t("meta.title");
    const m = document.querySelector('meta[name="description"]');
    if (m) m.setAttribute("content", t("meta.desc"));
    $$("[data-i18n]").forEach((el) => (el.innerHTML = t(el.dataset.i18n)));
    $$("[data-i18n-alt]").forEach((el) => el.setAttribute("alt", t(el.dataset.i18nAlt)));
    $$("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
    $$(".lang-btn").forEach((b) => {
      const on = b.dataset.lang === lang;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    document.dispatchEvent(new CustomEvent("mz:lang", { detail: { lang } }));
  }

  function setLang(l, persist = true) {
    if (l !== "en" && l !== "ru") return;
    lang = l;
    if (persist) try { localStorage.setItem(KEY, l); } catch (e) {}
    apply();
  }

  window.MZ = { t, getLang: () => lang, setLang, D };
  lang = detect();
  document.addEventListener("DOMContentLoaded", () => {
    $$(".lang-btn").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
  });
})();
