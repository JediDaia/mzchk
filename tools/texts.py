# -*- coding: utf-8 -*-
"""Single source for EN/RU UI strings and EN case texts.
Run: python3 texts.py  -> writes ../js/i18n-dict.js, ../js/cases-data.js, ../texts-en.md
RU case texts are taken unchanged from the live site data (../../../mzchk-proto/js/cases-data.js)."""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RU_SRC = Path('/workspace/mzchk-proto/js/cases-data.js')

# ---------------------------------------------------------------- UI strings
UI = {
 'meta.title': ('Evgeniy Muzychuk — Brand × AI × Finance Strategist', 'MZCHK — Евгений Музычук'),
 'meta.desc': ('Brand × AI × Finance. I build brands, reputation and communications that earn trust.',
               'Brand × AI × Finance. Строю бренды, репутацию и коммуникации, которым доверяют.'),
 'tab.card': ('Card', 'Визитка'),
 'tab.chat': ('Chat', 'Чат'),
 'topbar.toggle': ('Site mode', 'Режим сайта'),
 'topbar.lang': ('Language', 'Язык'),
 # hero / wheel
 'hero.aria': ('Brand wheel', 'Колесо бренда'),
 'hero.kicker': ('Evgeniy Muzychuk', 'Евгений Музычук'),
 'hero.link': ('Get in touch', 'Обсудить в чате'),
 'hero.hint': ('Pick a sector of the wheel', 'Выберите сектор колеса'),
 'hero.neutral': ('More on this area — get in touch.', 'Остальное по этому направлению — в чате.'),
 # about
 'about.kicker': ('About', 'Обо мне'),
 'about.title': ('Evgeniy<br />Muzychuk', 'Евгений<br />Музычук'),
 'about.p1': ("Hi, I'm Evgeniy. 10&nbsp;years in marketing: 500% ROAS, $1M in sales, 300M reach, CPM 7×&nbsp;lower, and AI agents that save the team 20% of its time and scale results.",
              'Привет, я Евгений. 10&nbsp;лет в маркетинге: ROAS 500%, $1&nbsp;млн продаж, 300&nbsp;млн охвата, CPM ниже в&nbsp;7&nbsp;раз и ИИ-агенты, которые экономят команде 20% времени и скейлят результат.'),
 'about.p2': ("I'm a <strong>Brand × AI × Finance Strategist</strong>. I build brands and marketing where AI works as part of the team.",
              'Я <strong>Brand × AI × Finance Strategist</strong>. Строю бренды и маркетинг, в котором ИИ работает как часть команды.'),
 'about.p3': ("At Garage Eight I led the SMM department: quarterly reach grew 4×, CPM fell 7×, and an AI-agent system freed up 20% of managers' time.",
              'В Garage Eight я руководил SMM-отделом: охват вырос в&nbsp;4&nbsp;раза за квартал, CPM снизился в&nbsp;7&nbsp;раз, а система ИИ-агентов освободила 20% времени менеджеров.'),
 'about.p4': ("Among my cases: Apple Music × Scriptonite with 300M reach, a music label that grew from 0 to 1M followers, IC3PEAK with 400% ROAS, and Project Hive with $1M in sales.",
              'Среди моих кейсов — Apple Music × Скриптонит с охватом 300&nbsp;млн, музыкальный лейбл, выросший с нуля до 1&nbsp;млн подписчиков, IC3PEAK с ROAS 400% и Project Hive с продажами на $1&nbsp;млн.'),
 'about.cta': ('Get in touch', 'Задать вопрос моему ИИ'),
 'about.alt1': ('Evgeniy Muzychuk among snowy firs', 'Евгений Музычук среди снежных елей'),
 'about.alt2': ('Evgeniy Muzychuk on a sofa with a dog', 'Евгений Музычук на диване с собакой'),
 'about.alt3': ('Evgeniy Muzychuk in an office chair with a laptop', 'Евгений Музычук в офисном кресле с ноутбуком'),
 # cases
 'cases.kicker': ('Cases', 'Кейсы'),
 'cases.h': ('Brands, launches<br />and systems', 'Бренды, запуски<br />и системы'),
 'cases.count': ('<b>15</b> projects', '<b>15</b> проектов'),
 'case.kicker': ('Case', 'Кейс'),
 'case.task': ('Task', 'Задача'),
 'case.did': ('What I did', 'Что сделал'),
 'case.res': ('Result', 'Результат'),
 'case.cta': ('Discuss a similar task', 'Обсудить похожую задачу'),
 'case.next': ('Next case', 'Следующий кейс'),
 'case.close': ('Close', 'Закрыть'),
 'g8.role': ('SMM Team Lead', 'SMM Team Lead'),
 'g8.reach': ('reach', 'охват'),
 'g8.cpm': ('lower CPM', 'ниже CPM'),
 # agents
 'agents.kicker': ('System', 'Система'),
 'agents.title': ('My AI agents<br />at work', 'Мои ИИ-агенты<br />в работе'),
 'agents.lead': ('They run the brand process the way I do: meaning first, then tone, then review.',
                 'Они ведут бренд-процесс так же, как я сам: сначала смысл, потом тон, потом проверка.'),
 'agents.fact': ("of managers' time freed by the agent system at&nbsp;Garage&nbsp;Eight",
                 'времени менеджеров освободила агентная система в&nbsp;Garage&nbsp;Eight'),
 'agents.cta': ('Put them on your task', 'Запустить на моей задаче'),
 'agents.log': ('Agent run log', 'Лог работы агентов'),
 'agents.meta': ('Social media', 'Соцсети'),
 # contacts
 'contacts.cta': ('Discuss a task', 'Обсудить задачу в чате'),
 # chat placeholder
 'chat.back': ('Back to card', 'К визитке'),
 'case.back': ('Back', 'Назад'),
 'hero.hint.m': ('Scroll or swipe: the ring turns', 'Листайте или свайпайте: кольцо вращается'),
 'chat.kicker': ('Chat · in progress', 'Чат · в разработке'),
 'chat.title': ('Chat is under development.', 'Чат в разработке.'),
 'chat.sub': ('Meanwhile, you can message me directly.',
              'А пока можно написать мне напрямую.'),
 'chat.soon': ("Soon you'll be able to connect to my brain via MCP.",
               'Скоро к моему мозгу можно будет подключиться через MCP.'),
 'chat.msg': ('Message me', 'Написать мне'),
 'chat.note': ('Links are placeholders in this mockup.', 'Ссылки в макете — заглушки.'),
 'chat.term': ('mzchk — agent.log', 'mzchk — agent.log'),
}

# wheel panel (title, [num, name, sub])
DEPT = {
 'en': {
  'marketing': ('Marketing', [['300M', 'Apple Music × Scriptonite', 'campaign reach · 500+ creatives'],
                              ['1M', 'Music label', 'followers in a year · Spotify, Apple Music, VK'],
                              ['+20%', 'Garage Eight', 'Share of Voice · fintech, since 2025']]),
  'emerging': ('Emerging', [['$1M', 'Project Hive · P2E NFT', 'sold out · 85% of the collection still held by collectors'],
                            ['−2 hours', 'Omanko editorial bots', 'of news monitoring every day']]),
  'corporate': ('Corporate', [['20%', 'Garage Eight', "of managers' time freed by the agent system"]]),
  'sales': ('Sales', [['+50%', 'Apple Music × Scriptonite', "label's streaming revenue"],
                      ['ROAS 400%', 'IC3PEAK in Istanbul', 'performance campaign · 700 attendees'],
                      ['3,233', 'International CV/ML summit', 'expert leads']]),
  'cx': ('CX', [['85%', 'Project Hive', 'of the collection still held by collectors'],
                ['86%', 'Kazan Summit game on VK', 'engagement · 0 → 5,465 followers']]),
  'product': ('Product', [['5 days', 'Backstage Audit', 'AI marketing audit — a plan instead of a generic deck']]),
 },
 'ru': {
  'marketing': ('Маркетинг', [['300 млн', 'Apple Music × Скриптонит', 'охват кампании · 500+ креативов'],
                              ['1 млн', 'Музыкальный лейбл с нуля', 'подписчики за год · Spotify, Apple Music, VK'],
                              ['+20%', 'Garage Eight', 'Share of Voice · финтех, с 2025']]),
  'emerging': ('Новое', [['$1 млн', 'Project Hive · P2E NFT', 'sold out · 85% коллекции до сих пор у держателей'],
                         ['−2 часа', 'Боты для редакции Omanko', 'мониторинга новостей каждый день']]),
  'corporate': ('Корпоративное', [['20%', 'Garage Eight', 'времени менеджеров освободила агентная система']]),
  'sales': ('Продажи', [['+50%', 'Apple Music × Скриптонит', 'стриминговая выручка лейбла'],
                        ['ROAS 400%', 'IC3PEAK в Стамбуле', 'перформанс-кампания · 700 зрителей'],
                        ['3 233', 'Международный CV/ML-саммит', 'лида-эксперта']]),
  'cx': ('CX', [['85%', 'Project Hive', 'коллекции до сих пор у держателей'],
                ['86%', 'Игра к Kazan Summit во VK', 'вовлечённость · 0 → 5 465 подписчиков']]),
  'product': ('Продукт', [['5 дней', 'Backstage Audit', 'AI-аудит маркетинга — план вместо общей презентации']]),
 }
}

# agent log on the card: time, mark, text, extra, who
LOG = {
 'en': [["14:02:11", "→", "reading the client brief", "", "brand-agent"],
        ["14:02:14", "→", "checking against brand tone", "Tone of voice", "brand-agent"],
        ["14:02:18", "→", "analyzing competitors", "Social media", "brand-agent"],
        ["14:02:23", "→", "building the content plan", "", "brand-agent"],
        ["14:02:27", "✓", "quality check passed", "", "qa-gate"],
        ["14:02:28", "✓", "content plan ready", "", "qa-gate"]],
 'ru': [["14:02:11", "→", "читаю бриф клиента", "", "brand-agent"],
        ["14:02:14", "→", "сверяю с тоном бренда", "Тон коммуникации", "brand-agent"],
        ["14:02:18", "→", "анализирую конкурентов", "Соцсети", "brand-agent"],
        ["14:02:23", "→", "собираю контент-план", "", "brand-agent"],
        ["14:02:27", "✓", "проверка качества пройдена", "", "qa-gate"],
        ["14:02:28", "✓", "контент-план готов", "", "qa-gate"]],
}

# chat placeholder terminal (decorative, not real data)
TERM = [
 ("cmd",  "$ mzchk run --agents brand,listening,media-mix"),
 ("agent","[agent:brand]", "parsing brief…", "ok"),
 ("agent","[agent:brand]", "tone of voice → matched", "ok"),
 ("agent","[agent:listening]", "scanning 12 geos…", "run"),
 ("tool", "[tool:search]", "query=\"brand mentions\" geo=12", "200"),
 ("agent","[agent:media-mix]", "mapping channels → funnel", "ok"),
 ("tool", "[tool:analytics]", "reach · CPM · SoV → dashboard", "200"),
 ("agent","[agent:ambassadors]", "checking presence in key geos…", "run"),
 ("agent","[qa-gate]", "quality check passed", "ok"),
 ("agent","[agent:brand]", "content plan ready", "ok"),
 ("mcp",  "[mcp]", "server mzchk · stdio · listening", "run"),
]

# ---------------------------------------------------------------- EN case texts (index = case number - 1)
EN = [
 dict(title="Garage Eight: built the media mix and tied memes to business metrics",
      sub="Reach ×4, CPM 7× lower, an AI-native team and agent-run work cycles",
      task="Tie SMM metrics to the business and the marketing funnel, and grow the department from running brand accounts into omnichannel support for brand activity.",
      did=["Built the department's media mix: community, social ORM, branded and non-branded channels.",
           "Moved SMM to KPIs for reach, CPM and Share of Voice and won CMO backing, so social became one of the brand's core channels.",
           "Launched UGC campaigns and contests that activate the community.",
           "Built an AI-agent system for content analysis, planning and production, and moved more than half of creatives into AI production (Figma, Higgsfield).",
           "Handed social listening and the presence of ambassadors and the brand in key geos to the agents."],
      res=["Quarterly reach grew 4×.", "CPM dropped 7×.", "Share of Voice up 20%.",
           "AI agents free up 20% of managers' time.",
           "AI produces over 50% of creatives; design and copywriting headcount is down by a third."],
      tags=["SMM", "AI agents", "Media mix"]),
 dict(title="Apple Music global promo campaign",
      sub="300M reach, 1M new MAU for Apple Music",
      task="Release Kazakh hip-hop artist Scriptonite's first exclusive album on Apple Music worldwide. The main barrier: a culture of free music, especially in the CIS.",
      did=["Built a strategy to move listeners from other streaming services to Apple Music: ease of use, sound quality, recommendations.",
           "Set up explainer content across social networks: text guides, short videos and Telegram bots.",
           "Added a three-month free trial for new Apple Music users.",
           "Ran paid traffic on Google Ads, Yandex Direct and Facebook Ads. Tested 500+ visuals and formats and found the best audiences and channels for each country."],
      res=["300M people reached worldwide", "5M album listeners",
           "1M new monthly active users (MAU) for Apple Music", "Label's streaming revenue +50%",
           "Almost 70% of listeners switched to Apple Music from other platforms",
           "A new Apple Music record for user acquisition"],
      tags=["Music", "Performance marketing", "Global campaign"]),
 dict(title="Minaeva: social media strategy and growth",
      sub="Streams +640%, Forbes 30 Under 30 shortlist",
      task="Grow the artist's popularity with digital tools: more streams, more monthly listeners, a recognizable presence in the market. The challenge was keeping marketing, content and PR working as one team.",
      did=["Developed a full artist positioning strategy and content plan.",
           "Led execution of the strategy and launches of special projects for maximum reach.",
           "Aligned the marketing, content and PR teams."],
      res=["Streams +640%", "Monthly listeners grew to millions on Yandex Music and VK",
           "Forbes 30 Under 30 shortlist", "Snob magazine's “Album of the Year”",
           "Numerous invitations to concerts and radio shows"],
      tags=["Music", "Positioning", "Team leadership"]),
 dict(title="International computer vision summit promo",
      sub="3,233 expert leads, 1,500 attendees",
      task="Run the world's largest online summit on computer vision. The goals: low-cost registrations, audience analysis by country and expertise, and retention after the event. A narrow topic and few specialists made every lead expensive.",
      did=["Ran a full performance strategy across Google, Facebook, LinkedIn, Twitter, MyTarget and VK.",
           "Positioned the speakers as experts from top universities and companies, with an emphasis on exclusive first-hand knowledge.",
           "Launched a dedicated landing page, tested creatives by country, used low-frequency search queries and worked with niche communities on Reddit, LinkedIn, Telegram and Facebook.",
           "Optimized the campaign based on data."],
      res=["3,233 leads from experts in machine learning, computer vision, language models and hardware engineering",
           "1,500 attendees at lectures by leading scientists",
           "50% of attendees interested in products, jobs and research collaboration",
           "A record number of registrations and attendees"],
      tags=["Performance marketing", "B2B / Science", "Lead generation"]),
 dict(title="First NFT collection mint for a P2E game (Project Hive)",
      sub="Sold out, $1M in sales, 85% of the collection still held by collectors",
      task="Launch the debut NFT mint for a P2E game project and get collectors to hold. The collection was only part of a larger game due later, and the team had no established content processes.",
      did=["Designed a content strategy built on storytelling: the game mechanics and the lore of the collection.",
           "Worked with influencers from the P2E industry and ran a series of giveaways to create buzz and engagement.",
           "Set up team processes: introduced Jira and Notion to organize the work and a single approach to content creation."],
      res=["Collection sold out, $1M in sales", "85% of the collection still held by collectors",
           "Project followers and mentions +56%"],
      tags=["NFT / Web3", "Content strategy", "Team processes"]),
 dict(title="NFT collection for ravers",
      sub="Reach +200% vs. a typical promo campaign",
      task="Build an information flow that draws attention to the brand and grows a community. The main challenge: mass audiences were slow to accept NFT technology.",
      did=["Launched a support bot: user requests were first handled by hand, then the bot became a permanent support service.",
           "Prepared, with crypto-industry experts, a step-by-step guide to buying NFTs on Ethereum.",
           "Supported holders for several months."],
      res=["Reach +200% compared with a typical promo campaign", "Reposts +20%",
           "Created our own NFT collection and made several sales"],
      tags=["NFT / Web3", "Community", "Bots & support"]),
 dict(title="Influencer marketing: a multi-region product launch",
      sub="Brand mentions +74% before launch",
      task="Launch a new product across several regions and beat the results of earlier agency-run launches. That meant coordinating regional influencers and local community admins and managing the brand's online reputation (ORM).",
      did=["Developed a full ORM strategy.",
           "Worked with local influencers and community admins so the brand message sounded the same in every region.",
           "Managed the brand's Twitter account: real-time engagement and buzz ahead of the official launch."],
      res=["Brand mentions +74% before the platform launch",
           "The best result of any product launch previously run by other agencies"],
      tags=["Influencer marketing", "ORM", "Product launch"]),
 dict(title="Content promo for an international summit in Kazan",
      sub="Event group from 0 to 5,465 followers, 800 organic registrations",
      task="Bring people into the summit's social channels and show the value of its speakers: leading urbanists, politicians and architects from around the world. It needed an interactive experience that sparks organic interest.",
      did=["Created and launched an interactive game on VK, “Feel like a mayor”, where users solved real cases presented by the speakers.",
           "Used gamification to pull the audience into the summit's themes and build an active community."],
      res=["Event group followers: from 0 to 5,465", "86% engagement in the interactive game",
           "800 organic registrations for the summit"],
      tags=["Gamification", "Events", "Social media"]),
 dict(title="Content strategy and activations for a music label",
      sub="From 0 to 1M followers in a year, YouTube Silver Play Button",
      task="Build and run a social media strategy for a music label, expand its online presence and engage audiences across several platforms. The target: 1M followers within a year.",
      did=["Developed a full social strategy: cross-platform collaborations, interactive content, audience engagement.",
           "Launched a series of activations across platforms in partnership with major streaming services.",
           "Built a scalable growth model and grew the social function to the point where contractors were regularly brought in for specific tasks."],
      res=["From 0 to 1M followers in a year", "Joint campaigns with Spotify, Apple Music and VK",
           "YouTube Silver Play Button"],
      tags=["Music label", "Social strategy", "Audience growth"]),
 dict(title="COVID-free music festivals in Moscow",
      sub="5,000+ attendees, Telegram subscribers +50%",
      task="Run 2 large festivals during the pandemic, admitting only vaccinated people or those with a negative PCR test. The difficulty: conflicting sources about access, low trust, and fear.",
      did=["Made access rules clear: a detailed Telegram guide to PCR tests and vaccination, pointing to the city health department's website.",
           "Built a digital access system via Telegram to make entry easier.",
           "Placed mobile vaccination points next to the venues and promoted them with ads.",
           "Ran round-the-clock user support."],
      res=["5,000+ attendees", "Telegram subscribers +50%", "Traffic to the city's COVID information site +17%",
           "1,000+ vaccinations", "The country's largest socially responsible music event"],
      tags=["Events", "Telegram", "Social projects"]),
 dict(title="User acquisition strategy for a mobile app",
      sub="10,000+ users with falling CPI and CPA",
      task="Launch and run performance campaigns to acquire users for a mobile app for musicians. The job was to grow the base while cutting acquisition costs and keeping the audience on target.",
      did=["Launched targeted performance campaigns on the key platforms popular with musicians.",
           "Set up a continuous optimization loop: targeting and creative strategy changed with the data.",
           "Built partnerships with influential music communities.",
           "Led the team that produced the creatives."],
      res=["10,000+ users acquired", "CPI and CPA fell steadily", "Successful collaboration with music communities"],
      tags=["User acquisition", "Performance marketing", "Mobile apps"]),
 dict(title="IC3PEAK in Istanbul",
      sub="700 attendees, ROAS 400%, 5M media reach",
      task="Organize a concert for IC3PEAK, a band banned in Russia, in an unfamiliar international market with its own rules.",
      did=["Built a database of local influencers through geo-specific searches in the target areas.",
           "Ran ads in Turkish on Google Ads, TikTok, Instagram and Facebook, with creatives made for the local audience.",
           "Used Reels edits with the songs translated into Turkish."],
      res=["700 people at the concert", "ROAS 400%", "Media reach of 5M people",
           "Relationships built with local influencers and media"],
      tags=["Concerts", "International market", "Influencers"]),
 dict(title="Promotion and growth of a city social brand",
      sub="Charity donors +21% in a year",
      task="Create and promote a city's social brand in support of local NGOs and charities. That meant understanding their needs and building one voice across PR, GR and social media.",
      did=["As part of the agency team, ran in-depth research into the problems of local NGOs and charities.",
           "Developed a full brand identity and visual system for consistent communication on every platform.",
           "Launched a special project: an interactive map and catalog of organizations, so residents can find and support the causes they care about."],
      res=["Charity donors +21% in a year", "A special project with a map and catalog of charities delivered"],
      tags=["Branding", "Social projects", "Special projects"]),
 dict(title="Electoral strategy for a parliamentary candidate",
      sub="Engagement rate +137%, the candidate won the election",
      task="Develop a long-term social media and media strategy for a candidate running for federal parliament. It had to meet the expectations of local voters, balance the interests of different stakeholders and keep a steady media presence.",
      did=["Ran comprehensive research: focus groups and stakeholder interviews to understand regional specifics and voter concerns.",
           "Built a long-term strategy on that data, with targeted social and media campaigns that put the candidate's key messages and values front and center.",
           "Coordinated execution based on data."],
      res=["Candidate's social media engagement rate (ER) +137%", "Followers +37%",
           "The candidate won the election and took a seat on the desired committee"],
      tags=["Political marketing", "Research", "Strategy"]),
 dict(title="Internal bots for the Omanko editorial team",
      sub="Saves 2 hours of news monitoring a day",
      task="Build internal bots that streamline the editorial workflow and save time on daily news monitoring. They had to fit smoothly into the team's work and deliver reliable, timely information.",
      did=["Designed and shipped a suggestion bot: team members propose stories straight to the editors.",
           "Built an aggregator bot that collects news from many sources and sends the team condensed summaries."],
      res=["A bot for submitting news suggestions to the editors, with better communication in the team",
           "The aggregator bot cut daily news monitoring by 2 hours",
           "The newsroom spends more time on content and decisions"],
      tags=["Automation", "Bots", "Editorial workflows"]),
]

def load_ru():
    s = RU_SRC.read_text(encoding='utf-8')
    return json.loads(s[s.index('=') + 1:s.rindex(';')])

def main():
    ru = load_ru()
    assert len(ru) == 15 == len(EN)
    cases = []
    for r, e in zip(ru, EN):
        c = dict(num=r['num'], img=r.get('img'), logo=r.get('logo'))
        c['ru'] = {k: r[k] for k in ('title', 'sub', 'task', 'did', 'res', 'tags')}
        c['en'] = e
        cases.append(c)
    (ROOT / 'js' / 'cases-data.js').write_text(
        '/* Case texts, EN + RU. Generated by tools/texts.py (RU copied unchanged from the live site). */\n'
        'window.MZ_CASES=' + json.dumps(cases, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
    d = {'ui': {k: {'en': v[0], 'ru': v[1]} for k, v in UI.items()}, 'dept': DEPT, 'log': LOG,
         'term': TERM}
    (ROOT / 'js' / 'i18n-dict.js').write_text(
        '/* UI strings EN + RU. Generated by tools/texts.py */\nwindow.MZ_I18N=' + json.dumps(d, ensure_ascii=False, indent=1) + ';\n',
        encoding='utf-8')
    # texts-en.md
    L = ['# MZCHK business card: English texts for review', '',
         'Default language of the card is EN; the RU switch shows the current Russian texts (unchanged).',
         'Numbers are identical to RU; only formatting follows English conventions (3,233; $1M; 5M).', '',
         '## Interface and sections', '']
    sec = [('Top bar', ['tab.card', 'tab.chat']), ('Hero (wheel)', ['hero.kicker', 'hero.link', 'hero.hint', 'hero.neutral']),
           ('About', ['about.kicker', 'about.title', 'about.p1', 'about.p2', 'about.p3', 'about.p4', 'about.cta']),
           ('Cases block', ['cases.kicker', 'cases.h', 'cases.count', 'case.task', 'case.did', 'case.res', 'case.cta', 'case.next']),
           ('Agents', ['agents.kicker', 'agents.title', 'agents.lead', 'agents.fact', 'agents.cta']),
           ('Contacts', ['contacts.cta']),
           ('Navigation (new)', ['case.back', 'chat.back', 'hero.hint.m']),
           ('Chat placeholder', ['chat.kicker', 'chat.title', 'chat.sub', 'chat.msg', 'chat.soon'])]
    strip = lambda s: re.sub(r'[ ]+', ' ', re.sub(r'<[^>]+>', '', s.replace('<br />', ' / ')).replace('&nbsp;', ' ')).strip()
    for name, keys in sec:
        L.append(f'### {name}')
        for k in keys:
            L.append(f'- `{k}`: {strip(UI[k][0])}')
        L.append('')
    L.append('### Wheel panel (hover a sector)')
    for did, (t, items) in DEPT['en'].items():
        L.append(f'- **{t}**')
        for n, nm, sb in items:
            L.append(f'  - {n} — {nm} — {sb}')
    L.append('')
    L.append('### Agent log (Agents section)')
    for r_ in LOG['en']:
        L.append(f'- {r_[1]} {r_[2]}' + (f' ({r_[3]})' if r_[3] else '') + f' · {r_[4]}')
    L += ['', '### Chat placeholder terminal (decorative lines)']
    for t in TERM:
        L.append('- ' + ' '.join(x for x in t[1:3] if x) if t[0] != 'cmd' else '- ' + t[1])
    L += ['', '## Cases (15)', '']
    for i, e in enumerate(EN, 1):
        L += [f'### {i}. {e["title"]}', f'*Card subtitle:* {e["sub"]}', '', f'**Task.** {e["task"]}', '', '**What I did**']
        L += [f'- {x}' for x in e['did']]
        L += ['', '**Result**'] + [f'- {x}' for x in e['res']] + ['', f'**Tags:** {" · ".join(e["tags"])}', '']
    (ROOT / 'texts-en.md').write_text('\n'.join(L), encoding='utf-8')
    print('ok')

if __name__ == '__main__':
    main()
