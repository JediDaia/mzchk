# MZCHK business card — EN-first mockup (en-v1)

Deployed to JediDaia/mzchk (Dec 10, 2026) after Eugene approved the EN card; this folder is the source.
Custom domain (Dec 10, 2026): https://mzchk.com/ (DNS at GoDaddy: A @ → GitHub Pages IPs, CNAME www → jedidaia.github.io).

## What changed vs the live site
- **Card is the default and first tab** (toggle: `Card | Chat`). Chat is second.
- **English is the main language** for everything on the card (wheel + panel, about, all 15 cases, agents log, contacts). Minimal `EN / RU` switch in the top bar. RU shows the current Russian texts unchanged. Default is always EN (no browser sniffing); the choice is saved in localStorage; `?lang=ru` forces a language.
- **Chat tab = placeholder**: animated node/edge agent network (canvas) + a terminal-style agent log + "Chat is under development…" and two buttons.
- The working chat lives on a separate hidden test page (see below).

## Structure
```
index.html              public page (card + chat placeholder)
css/styles.css          shared (unchanged)   css/cases.css  shared (unchanged)
css/site.css            NEW: language switch, chat placeholder
js/i18n-dict.js         GENERATED: all UI/wheel-panel/log/terminal strings EN+RU
js/i18n.js              EN|RU switch ([data-i18n], data-i18n-alt, data-i18n-aria)
js/site.js              Card|Chat mode, wheel panel, agent log (re-renders on language change)
js/cases-data.js        GENERATED: 15 cases, {num,img,logo,ru:{…},en:{…}}
js/cases.js             cases grid + side panel/sheet, bilingual
js/chat-placeholder.js  terminal typewriter + node/edge canvas
tools/texts.py          SINGLE SOURCE of texts → run `python3 tools/texts.py`
                        (regenerates js/i18n-dict.js, js/cases-data.js, texts-en.md)
tools/build_wheel_i18n.py  builds EN + RU wheel SVGs from tools/wheel-data.json into index.html
texts-en.md             all English texts for review
lab/                    hidden chat test page (below)
robots.txt              Disallow /lab/ (custom domain mzchk.com, site at root)
CNAME                   mzchk.com (GitHub Pages custom domain; keep on every deploy)
shots/                  screenshots
```
Edit texts in `tools/texts.py`, then `python3 tools/texts.py && python3 tools/build_wheel_i18n.py`.
Static screenshots: append `?still=1` (freezes typewriter/animations); `?mode=chat`, `?lang=ru`, `?case=N` also work.

## Chat placeholder links
- `Message me` → https://t.me/muzychuke (personal Telegram, opens in a new tab).
- The "Connect via MCP" button was removed; MCP is a teaser line (not a button): "Soon you'll be able to connect to my brain via MCP." / RU "Скоро к моему мозгу можно будет подключиться через MCP."
- The top bar / contacts "Telegram" links still point to the channel t.me/mzchkcom.
- Location line in About removed (EN and RU), nothing added instead.

## Chat test page (the real chat, kept working)
- Path: `https://mzchk.com/lab/` (`lab/index.html`; old `https://jedidaia.github.io/mzchk/lab/` redirects there). It is the previous full proto page: the real chat (RU) with its own `lab/js/app.js, data.js, card.js, cases.js` and `lab/llm/system-prompt.md`.
- It shares `../css` and `../assets` with the public page, so design stays in sync; JS/LLM prompt are independent, so chat can be developed without touching the card.
- Not linked from anywhere on the public site; `<meta name="robots" content="noindex, nofollow, noarchive">` (+ googlebot), a visible badge "LAB · chat test page · not public · noindex", title "MZCHK lab — chat test".
- `robots.txt` disallows `/lab/` and now works, since the site is served at the root of mzchk.com; the meta noindex is the extra protection. It is not secret (anyone with the URL can open it) — if needed later: unlisted custom path or a password gate.
- Public Chat tab no longer loads the chat engine; the chat only runs in `lab/`.
- When the chat is ready: copy `lab/js/app.js` logic into the public Chat tab (or swap the placeholder in `#view-chat`) and remove the lab page.

## Local preview
`cd en-v1 && python3 -m http.server 8895` → http://127.0.0.1:8895/ (lab: /lab/).
Screenshots script: `/workspace/mzchk-sketches/tools/en-shots.js` (puppeteer-core).

## Screenshots (shots/)
01-card-en-desktop-top · 02-card-en-desktop-cases (+02b agents, 02c about) · 03-card-ru-desktop-top · 04-chat-placeholder-desktop · 05-card-en-mobile (full length, 390; 05b top) · 06-chat-placeholder-mobile · 07-chat-lab-desktop · extras: 08 Garage Eight panel EN desktop, 09 RU cases, 10 Garage Eight RU, 11 RU mobile full, 12 Garage Eight EN mobile.
