# VATZ Global — Website (project memory)

Static HTML/CSS/JS marketing site for **VATZ Global**, planned to be converted into a **WordPress theme** later.
Source of truth for company content: `Vatz_Global_Profile_3469.pdf`. Logo pack: `VATZ Global Logo_2358/`.

## Company facts (from the profile PDF)
- Name: VATZ Global. VATZ = **V**isual · **A**udio · **T**ech · **Z**one.
- Positioning: "A Creative, Digital & Technology Solutions Company". Tagline: "Beyond digital. Built for growth."
- Hero line: "Creative thinking. Digital impact. Technology in motion."
- Purpose / Approach / Ambition: Build stronger brands · Connect the dots · Grow together.
- Vision: "Be the partner businesses grow with." Mission: "Make progress possible through design."
- Commitment: Understand the need. Bring the right expertise. Deliver with care. Keep evolving.
- 6 services: 01 Digital Marketing & Growth, 02 Branding & Creative Design, 03 Web & Software Development,
  04 UI/UX & Product Design, 05 Photography & Media Production, 06 AI Solutions & Business Automation.
- Delivery model: lean core team + specialists + partners; VATZ owns the client relationship & quality.
- Engagements: monthly retainers, project-based, campaigns. Scope/deliverables/timeline/pricing defined up front;
  ad budgets, hosting and third-party costs quoted separately.
- Contact: vatzglobal@gmail.com · +91 8111 86 88 00
- **Do NOT publish** internal-only PDF content: "where we focus first" priority order, revenue model wording,
  "delivery note" about current capability limits.

## Brand / design system
- Colors (from logo SVGs): violet `#8400f5`, lilac `#be96ff`. Dark neutrals: bg `#08060d`, bg-2 `#0e0a16`,
  bg-3 `#151020`, text `#f3f0f8`, muted `#9d96aa`, ink `#0f0a17` (only for text on white fills). All tokens live in
  `:root` in `assets/css/style.css`.
- Fonts (Google Fonts, Dec 2026): **Instrument Sans** (`--font-sans`: headings + body), **Instrument Serif**
  (`--font-serif`: every italic `<em>` accent word, lilac) and **Geist Mono** (`--font-mono`: labels).
  Do not add other fonts. Same font `<link>` on every page.
- **Direction (Dec 2026): premium DARK theme, image-led** (client asked for this after reviewing mydbucket.com,
  gooseberrymedia.in, oppikka.com). Near-black base, white type, violet glow + lilac accents, glass panels,
  rounded image frames, marquee, big numerals. **Dark is the only theme** (Dec 14 2026: the light theme was removed
  completely — no `theme-dark` class, no paper tokens). Tokens `--bg/--bg-2/--bg-3/--text/--muted/--line/
  --line-strong/--glass` are the base in `:root`; every page is dark by default. Never add light sections.
- Images: Unsplash photos, **downloaded and self-hosted** in `assets/images/<page>/`, sources in `CREDITS.txt`.
  Never hotlink. Always under a dark/violet overlay so they sit in the palette. Framed images ≤1400px q78.
  **Full-bleed / zoomed images need two sizes + srcset** (`name.jpg` 2400–2880w, `name-sm.jpg` 1280–1440w,
  `sizes="100vw"` or more when scaled) or they go soft on large/retina screens. Bake colour grading into the file
  instead of CSS `filter` on animated layers.
- Scroll performance rules: animate only `transform`/`opacity` (never `background-position`, blend modes or
  filters per frame); prefer even-odd paths for cut-outs (the hero word uses one static mask, which measured fine); **never leave a CSS transform on the hero SVG at rest** — phones rasterise it as a bitmap
  (blurry logo); home.js sets `transform: none` until the zoom starts. Never zoom it by narrowing the viewBox either
  (Chrome clamps huge SVG text/paths, the target drifts and dark edges sweep in); JS writes styles only when values change
  (`setVar`/`setStyle` caches in home.js); no header `backdrop-filter` over a moving hero (`body.in-hero`).
  Never fully clip-path/hide an element that IntersectionObserver watches (`.reveal`): a zero-area target never
  intersects, so it never reveals. Clip its contents (`img`, `::after`) instead.
- Logo motifs: lilac dot (`.dot`), triangle notch, concentric rings — reuse as graphics on any page.

## Design concept (carry the IDEAS across pages, not the layouts)
Every page gets its **own layouts**. Do not clone home-page sections onto other pages — only the design
language below is shared. What is shared as code: tokens, fonts, header, footer, buttons/links, `.crumbs`, the inner-page hero `.page-hero`,
`.reveal` / `[data-words]` motion. Everything else is designed fresh per page.

Design ideas to apply everywhere:
- **Premium & editorial** — generous space, content-first, relevant photography in rounded frames under overlays.
  No generic icon sets.
- **Type does the work** — large display type, tight negative tracking; mix weights (300–400 for calm
  statements, 500–600 for punchy headlines). 1–3 words per headline as italic `<em>` in lilac.
- **Hairlines over boxes** — separate content with 1px rules (`--line` / `--line-strong`) rather than shadows
  and heavy containers. When cards are used: 1.25rem radius, subtle hover lift.
- **Small mono labels** — Geist Mono, 0.72rem, uppercase, `letter-spacing: .14em`, violet — to name sections.
- **Restrained colour** — dark base (`--bg`), `--bg-2` for contrast bands, violet for glows/buttons/featured
  borders, lilac for italic `<em>` words and small accents (violet text is too low-contrast on dark).
- **Logo motifs as graphics** — lilac dot, triangle notch, concentric/orbit rings, dashed connector lines.
  Visual theme = *connection*: many capabilities coordinated by one core.
- **Cinematic, smooth motion** — scroll-driven effects run in one rAF loop with eased (lerped) values (see
  `home.js`): hero depth/pointer light, velocity marquee, pinned reel, scroll-activated lists, split-word
  headings (`data-split`), `.hm-hl` sentences that brighten from the paragraph colour, clip-path image reveals +
  parallax (`data-parallax`). Everything has a static state under `prefers-reduced-motion` and without JS.
- **Voice** — confident, plain, short sentences. Only facts from the profile PDF — never invent clients,
  numbers, founding years, team size or locations.

### Per-page CSS convention
- Page-specific styles get their own numbered block in `style.css` (e.g. `5b. ABOUT PAGE`, `5c. CONTACT PAGE`) and a short class
  prefix (`ab-` for About; e.g. `sv-` services, `ap-` approach). Responsive rules go in the existing breakpoints.
- Home sections use the `hm-` prefix (section 5 of style.css) and belong to the home page only.
- **Screen view primitives** (home, used by 05 Engagement): `.hm-screen` (framed screen: bezel,
  starfield, `.hm-screen-beams`, glow position `--beam-at`), `.hm-app` (launcher window: `.hm-app-search` /
  `.hm-app-query` + `.hm-caret` / `.hm-app-filter` / `.hm-app-foot` / `.hm-app-action` + kbd), `.hm-glyph`
  (`is-dot`/`is-notch`/`is-ring` logo motifs as icons). Tabs: `[data-screen-app]` root with `[data-screen-tab]`,
  `[data-screen-panel]`, `[data-screen-query]` -> `initScreenTabs()` in home.js (root gets `.is-tabs`; no JS = all panels).
- **Icons are inline SVG, never text glyphs** (no `→`/`↗` characters; keyboard keys in `<kbd>` are fine): `.ico`
  (1em, stroke currentColor 1.5, round caps; `.ico-fill` for solid dots). Arrow right `M3 8h10M9 4l4 4-4 4`, arrow
  up-right `M4.5 11.5 11.5 4.5M5.5 4.5h6v6` (viewBox 0 0 16 16). `.hm-chip` = mono blueprint label (FIG/STEP/STAT).
  The full-screen menu (`.menu-go`) on every page still uses a text →.
- Helpers usable on any page: `.btn-violet`, `.btn-light`, `.btn-ghost`, `.footer-mark` (oversized VATZ wordmark), and
  the generic home primitives `.hm-h2`, `.hm-head`, `.hm-intro`, `.hm-media`, `.hm-glass-tag`, `.hm-dot`, `.hm-tags`.

### Page log
- **Home** (`hm-`, dark) — intro curtain (logo + bar); **aperture hero** (first section, pinned 270vh / 240vh mobile; client asked
  for this exact original look back on Dec 11 2026, replacing a big-title hero and a Design/Build/Market word scene):
  the real VATZ logo path (from `vatz-logo-white.svg`) cut out of the dark (even-odd cover path) as a window onto a
  moving violet image; lilac logo marks, faint lilac outline, sheen, pointer parallax, no letterbox bars or corner
  lines (client removed both: too much dark top/bottom); logo ~46% of width (72% phones), ≤32% of height; minimal UI = small 2-line h1 + scroll cue + "Visual · Audio · Tech · Zone"; on scroll the SVG scales
  ×66 into the "T" stem (CSS scale, `none` when unzoomed so the logo stays sharp) while the image pulls back (dolly
  zoom), then "Beyond digital. Built for *growth.*"; velocity marquee, **Design · Build · Market** (`hm-dbm`, pinned 320vh / 280vh mobile, after the marquee):
  plain white Instrument Sans 400 words (no image/fill), one at a time — letters rise out of one mask with a slight
  tilt, first letter leading, old word fully out before the new one rises; lilac logo dot as full stop; mono service
  line under each (2 services per word, names from the PDF); behind it a thin lilac outline morphs circle → square →
  triangle (96 polar samples, corners on samples) and turns, landing upright; dashed echo on a softer spring turning
  the other way; the logo dot travels round the outline; no bottom index or progress line (client removed them, Dec 22 2026); static list without
  JS / reduced motion; company
  (`hm-co-`, Dec 23 2026: client asked for the old **2-column** layout back, replacing the screen view): title +
  `[data-words]` statement left, framed `company-team.jpg` right (`hm-media`, parallax, glass tag); below "connect the
  dots" — a dashed line draws left → right (CSS, on reveal) lighting the 3 pillars Purpose/Approach/Ambition, triangle
  notch at its end, halo on the last dot; line turns vertical ≤860px. pinned "name, decoded" reel (frame expands to full-bleed,
  Visual → Audio → Tech → Zone with crossfading photos), services = **blueprint grid** (`hm-bp-`, Dec 22 2026, ref
  raycast.com "Build the perfect tools"; replaced the 6 pointer-light cards): hairline cells (3/2/1 cols via `--bp-cols`),
  column guides fade above/below, row lines run past the grid and fade (`.hm-services` is `overflow: hidden`); title cell
  spans 2 + intro cell (`.hm-hl`); 6 cards = mono `FIG_0X` chip + ↗, inline isometric SVG (`.hm-iso`, GENERATED by a
  Python script — true 30° prisms drawn back to front; classes o/v/l = grey outline / violet / bright lilac, `-t/-a/-b`
  faces, `-s` strokes; `.hm-iso-lift` group rises 9px on hover), h3, text, mono "·" list of what's included; no JS.
  Drawings animate on reveal (Dec 23 2026, CSS only): rise in, lilac part drops on with a bounce, then floats
  (`translate`, so the hover `transform` still adds) and lilac/dashed lines breathe; staggered via `--ai`; the grid has
  `data-pause-offscreen`; static under reduced motion.
  Drawings: marketing = bars + dashed trend, branding = card with notch + swatches, web = exploded layers,
  UI/UX = toggle + check button, media = camera lens, AI = chip. "at a glance" kept simple (client rejected a pinned odometer): mono label + 4 facts in **blueprint cells** (hairline
  grid like 02, mono `STAT_0X` chips; 06/03/04/01, last numeral lilac; on reveal a lilac top line draws in and each digit spins
  through 0–9 twice and lands — one-shot CSS transitions, digit strips built by home.js; facts only), commitment = **focus reel** (Dec 22 2026, client asked for a cinematic effect; title "Connected to *outcomes.*"):
  sticky aside (label, h2, link + rolling counter 01→04 with "/ 04" and a progress bar, desktop only); steps = hairline
  rows ~52vh tall with a key (SVG line icon), `STEP_0X` chip, large h3, text. home.js (`[data-commit]`,
  `[data-commit-track]`): step nearest mid-screen gets focus `--f` (others dim + drift right, `--drift`), active one
  `.is-on` (key lights + ring); one lilac rail behind the keys fills via scaleY(`--cm-p`) with a glowing dot riding it
  (`--cm-h` = rail length); counter strip rolls via `--cm-i`. Transform/opacity only. Without motion: static rows with
  dashed connectors that draw in on reveal. delivery model = **3 cards in one row** (Dec 22 2026; client rejected both the vertical stacking cards and a
  pinned horizontal slide — no scroll animation here, only `.reveal`; 1 column ≤860px). Cards: plain `--bg-3` fill (no grid),
  mono `LAYER_0X` chip, generated isometric drawing top-right (core → + specialists → inside a wireframe partner
  layer; lilac part lifts on hover), text at the bottom, mono "·" list, core card = same fill + lilac border (no violet shade), Partners dashed border;
  06 engagements as **screen view** (Dec 22 2026, ref raycast.com, own layout): centred label/h2/intro, one `.hm-screen`
  with a centred launcher window (search types the model name; lead left: kicker/h3/text; "Typical work" result
  rows right; footer "Switch ← →" + "Start a project ↵"), a dock of 3 keys under it (ring/notch/dot, tooltip on the
  active key) switching Retainers / Defined projects / Campaigns, caption "No surprises." below; vision/mission over full-bleed photo, **05 Insights** (`hm-in-`, Dec 23 2026, placed after 04 delivery and before 06 engagement: latest 3 blog
  posts; header row label + "Latest *thinking.*" + "All insights" on a hairline, 3 bordered cards (1px `--line-strong`, 1.5rem radius, inner padding,
  lilac border + 4px lift on hover) = rounded 16:9 photo under a violet
  overlay (zoom + white up-right arrow on hover), mono category · date, title with lilac em, excerpt, "Read article";
  1 column ≤860px). Posts are SAMPLE placeholders (no real blog yet; reuse svc-*.jpg) linking to `page-templates/insights/<slug>.html` (planned single posts; same 3 as the newest on the Insights page);
  in WordPress replace the list with a WP_Query loop (posts_per_page 3), CTA = **simple, centred** (Dec 22 2026; client rejected a screen-view CTA and an oversized title): mono eyebrow,
  "Let's build what's *next.*" at normal `.hm-h2` size (data-split, serif lilac em), short line, Start a project /
  Meet VATZ Global buttons, then email + phone as icon-only round links (SVG mail / phone, aria-label + title).
  No rings, no glow.
- **About** (`ab-`, dark; Dec 23 2026 updated to the newer home design system) — no page scroll JS (only global
  `.reveal` / `[data-words]`; `.hm-hl` intros are static, fully lit; the 04 diagrams pause off-screen via
  `data-pause-offscreen`). Icons are inline SVG (`.ico`), no text arrows. Hero (Dec 23 2026: client removed the photo and
  asked for a more professional title): **typographic, no image** — this is the shared `.page-hero` pattern (classes
  `.page-hero`, `-grid`, `-kicker`, `.page-title`(+`-dot`), `.page-hero-foot`, `.page-lede`, `.page-hero-actions`; CSS at
  the top of 5b) that EVERY inner page uses (client asked, Dec 23 2026) — crumbs, mono kicker "About VATZ Global", title at
  weight 500 / -0.045em / line-height 1 with ONE serif lilac word ("better") + glowing dot, lede + 2 buttons on a hairline;
  behind it only a faint static blueprint grid (radial mask) — no violet glow (client removed the shade, Dec 23 2026); min-height ~92svh, content at the bottom.
  01 Who we are (copy with `.hm-hl` + `[data-words]` statement + 3 pillars as **blueprint cells** with `PILLAR_0X` chips
  and dot/notch/ring `.hm-glyph`, tall photo right); 02 The name on `--bg-2`: `.ab-bp` 4-col hairline grid (4/2/1 via
  `--ab-cols`, column guides fade above/below like home 02), each cell `LETTER_X` chip + index, rounded photo with giant
  gradient letter, h3, text, mono `.ab-tags` list, lilac top line on hover; vision & mission (VISION / MISSION chips)
  centred over full-bleed vision-summit joined by lilac line + dot; 03 values = 2×2 blueprint cells, equal height:
  `VALUE_0X` chip + glyph on top, large name + line pinned to the bottom (no numerals — they doubled the chips and broke
  the alignment), lilac top line on hover; 04 How we're built on `--bg-2` (Dec 23 2026 redesign, replaced orbit + rows):
  hm-head, then `.ab-tm` = 3 blueprint cells joined by one dashed connector (`.ab-tm-line`, draws on reveal, runs through the
  diagram centres via `--tm-art` / `--tm-top`; hidden ≤860px). Each cell: `LAYER_0X` chip, inline SVG that adds a layer
  (core = violet dot with a pulse + two ripples; specialists = ring of 6 nodes with dashed spokes that turns while the
  nodes light up in turn; partners = inner ring and dashed outer ring with 4 square nodes turning opposite ways, outer
  nodes blink). All three drawn to the same outer radius (~50 of the 200 viewBox) so they read as one size. CSS only, transform/opacity; drawings grow in one after another on reveal, ease up on hover; paused
  off-screen; static under reduced motion, mono kicker, h3, text, mono tags; core cell has a lilac top edge. 05 commitment = sticky aside
  (label, "Behind every *project.*", link) + 4 large hairline rows with `STEP_0X` chips and glyphs; CTA = **same as home**
  (`hm-cta` markup, client asked; `.reveal` instead of `data-split` since About has no home.js); footer wordmark.
  `.ab-glyph-dash` = 4th logo motif (dashed ring) alongside `.hm-glyph` dot/notch/ring.
  **Rounded cards only in 04** (Dec 23 2026: client tried rounded cards everywhere, then asked to keep the hairline
  cells for pillars, 02 The name and 03 values). The 3 layer cards: 1px `--line-strong` border, 1.5rem radius, `--bg-3`,
  small gap, hover lilac border + 4px lift; core lilac border, partners dashed; connector shows only in the gaps.
  Override block "Rounded cards — 04" at the end of 5b in style.css.
  03 values = ONE rounded card (1.5rem radius, `--line-strong` border) holding the 4 values, divided by hairlines
  (1px grid gap over a line-coloured background; client rejected separate cards); short cells (~12–14.5rem), hover
  lightens a cell, no lift. Block "03 Values: ONE rounded card" after the 04 block. 02 stays hairline cells. 01 pillars = the same ONE rounded card with
  inner hairlines (block "01 pillars"). The 01 photo frame also gets `clip-path: inset(0 round 1.5rem)`: the drifting
  composited image otherwise shows square bottom corners despite `overflow: hidden` + radius.
- **Contact** (`ct-`, dark; Dec 23 2026 aligned with the updated About page) — no page motion JS (contact.js =
  validation only). Hero = shared `.page-hero` (title "Let's start a *conversation*", buttons Send an enquiry ↓ / Email us);
  right below it (`.ct-direct-band`) email/phone = ONE rounded card split by a hairline (1.5rem radius, `--line-strong`),
  round SVG up-right arrows.
  01 Your project: aside (hm-h2, short text, "what happens next" rounded panel with `STEP_0X` chips; sticky on desktop)
  beside the form on a dark panel (no violet shade; boxed dark fields, lilac focus + violet ring, dark autofill, pill chips
  -> violet when checked, mono labels, SVG arrow on submit); 02 Good to know on `--bg-2`: hm-head with `.hm-hl` intro +
  ONE rounded card split by hairlines into 3 cells (`NOTE_0X` chip + dot/notch/ring `.hm-glyph`, h3, text; hover lightens).
  Footer wordmark. Form markup/hooks unchanged.
- **Services** (`sv-`, dark; Dec 23 2026; block 5d in style.css; `pages/services.js`) — hero = shared `.page-hero` (title "Creative, digital and
  technology, *connected*", buttons Start a project / Ways to engage ↓; client removed an orbit diagram, Dec 23 2026);
  right below it (`.sv-idx-band`) ONE rounded **index card** (3×2 hairline cells, jump links to the chapters). 01 Core services (01–03) and 02 Specialist capabilities
  (04–06, on `--bg-2`, mirrored) — the PDF's own split: hm-head, then **chapters beside a sticky photo frame**
  (`[data-sv-group]`; services.js: chapter crossing mid-screen gets `.is-on`, frame crossfades photo/caption/tick,
  others dim on desktop). Group gets `.is-live` when JS runs; without it / ≤860px the frame is hidden and each chapter
  shows its own photo. Chapter: `SERVICE_0X` chip + outlined numeral, h3 with lilac em, PDF line, "What's included"
  (the PDF's 4 items, 2-col hairline list), "Ways to engage" tags (mapped from the PDF's engagement lists), link to
  `services/<slug>.html`. 03 "Six services. *One way* of working." = 4 commitment steps on a dashed line that draws
  on reveal (2 cols ≤1100, line hidden). 04 Ways to engage = ONE rounded comparison card (Model / What it is /
  Typical work rows + UP_FRONT / SEPARATE footer). CTA = home/About `hm-cta`. Photos reuse `home/svc-*.jpg`.
- **Approach** (`ap-`, dark; Dec 23 2026; block 5e in style.css; `pages/approach.js`) — hero = shared `.page-hero`
  (title "Strategy, creativity and technology, *in step*", buttons Start a project / How a project runs ↓). 01 Connect the
  dots: copy (`[data-words]` positioning line, 3 hairline keys) + **hub diagram** (`.ap-hub`, inline SVG: Creative /
  Marketing / Media / Technology nodes on a turning dashed orbit, lilac pulses travel the dashed spokes into a violet
  "Your goals" core with ripples; HTML labels with `CAP_0X` chips; CSS only, `data-pause-offscreen`). 02 How a project
  runs (on `--bg-2`): the 4 commitment steps as **phases** (`PHASE_0X`, lead, "What happens" list + "Who's involved"
  tags) beside a **sticky dial** (4 arc segments light up to the active phase, lilac hand turns, centre numeral rolls,
  mono caption); approach.js (`[data-ap-run]`) = mid-screen IntersectionObserver like services.js, root gets
  `.is-live`; without JS / ≤860px the dial is hidden. 03 Our role: framed `approach-meeting.jpg` (glass tag) + ONE
  rounded 2×2 hairline card (`OWN_0X`: relationship, requirements, coordination, quality). 04 Clear from day one (on
  `--bg-2`): **project brief card** (Scope / Deliverables / Timeline / Pricing rows, ticks pop in on reveal, "Quoted
  separately" tags) + slim hairline row of the 3 engagement models linking to services#sv-engage-title. 05 What guides
  us: centred "A clear purpose. A future-ready *mindset.*" + quality / innovation / collaboration / continuous
  improvement as large words in hairline columns (4/2/1). CTA = `hm-cta`.
- **Work** (`wk-`, dark; Dec 23 2026; block 5f in style.css; `pages/work.js`) — **no real client work yet**, so the
  page shows KINDS of work (deliverable types from the PDF's service lists), never invented clients, names or results.
  Hero = shared `.page-hero` ("Ideas, made *real*", buttons Start a project / Browse the work ↓). 01 The work: filter
  chips (All + 6 services with counts, `aria-pressed`, live "Showing X of 12") over an editorial grid of 12 image
  tiles (3 equal cards per row, client asked Dec 23 2026; 2 ≤1100px, 1 ≤560px; photo under violet overlay, text at the
  bottom: `WORK_0X` chip + mono service, title with lilac em, one line; glass up-right arrow; each links to
  `services/<slug>.html`). work.js toggles `hidden` per `data-wk-cat`; filtered matches fade in, same 3 columns;
  the bar starts `hidden` (no JS = all tiles, no filter). Swap tiles for real case studies when supplied (WordPress:
  "project" CPT loop + service taxonomy -> `data-wk-cat`). 02 How the work connects (on `--bg-2`): 3 example goals
  (Launch a brand / Grow your presence / Simplify operations) as hairline rows, each a chain of 4 capability nodes on
  a dashed line that draws in (nodes pop in turn, triangle notch at the end; vertical ≤560px). 03 full-bleed
  vision-summit band (srcset) with the PDF hero line "Creative thinking. Digital impact. Technology in *motion.*".
  CTA = `hm-cta`.
- **Insights** (`ins-`, dark; Dec 23 2026; block 5g in style.css; `pages/insights.js`) — client asked for the SAME
  card as the home 05 Insights section: every article is a `.hm-in-card` / `.hm-in-link` (section 5 CSS, unchanged)
  with an added "N min read" in the meta. Hero = shared `.page-hero` ("Thinking that moves brands *forward*"). 01 The
  journal: hm-in-head ("Latest *thinking.*"), toolbar = topic chips (reuses the Work chip classes `.wk-chip` /
  `.wk-filter-btns` / `.wk-count`) + pill search field + live count; ONE list (3 per row, 2 ≤1100, 1 ≤860): the
  newest post `.ins-feature` spans the row with the photo left and a FEATURED chip while unfiltered, and becomes a
  normal card when a topic/search is active (`.is-filtered`). Search = every word must appear in category, title or
  excerpt (typing debounced 180ms); changes animate (FLIP in insights.js: leaving fade out, staying glide, new fade in; featured fades when it changes shape; instant under reduced motion); tight card gap (~1rem); no match -> dashed empty state (fades in) + "Show all articles". `?topic=<slug>` preselects a topic. Toolbar starts
  `hidden` (no JS = all cards). 9 SAMPLE posts (placeholders; the newest 3 = the home cards); cards link to
  `insights/<slug>.html` (planned single-post pages; home cards link there too). WordPress: main loop with category
  slug -> `data-ins-cat`, first post = feature, `the_posts_pagination()`. CTA = `hm-cta`.

## File structure
```
index.html                 Home page (the ONLY page at the root)
page-templates/            ALL inner pages live here
  about.html               About page (own layouts — see Page log)
  contact.html             Contact page + project enquiry form
  services/                Service detail pages (planned)
assets/css/style.css       All styles (1 tokens → 2 base → 3 utilities → 4 header + menu → 5 home →
                           5b+ per-page blocks → 6 footer → 7 motion → 8 responsive)
assets/js/main.js          GLOBAL JS only (header, full-screen menu, current page, reveals, word highlight,
                           off-screen animation pause, WhatsApp bubble, year)
assets/js/pages/           Page-specific JS, one file per page that needs it
  home.js                  Scroll/pointer engine for the home page (hero, marquee, reel, card light, headings)
  contact.js               Contact form validation + mailto fallback
  services.js              Services chapters: active chapter -> sticky frame photo/caption/tick
  approach.js              Approach phases: active phase -> sticky dial (segments, hand, numeral, caption)
  work.js                  Work grid filter (chips -> tiles by data-wk-cat, live count)
  insights.js              Insights list: topic chips + search, featured card, empty state, ?topic=
assets/images/favicon.svg
assets/images/home/        Self-hosted Unsplash photos for the home page (+ CREDITS.txt). svc-*.jpg are no longer
                           used on home; kept for the service detail pages.
assets/images/logo/        vatz-logo(.svg/-white), vatz-icon(.svg/.png/-white), vatz-global(.svg/-white)
```

## Navigation / pages (multi-page site, NOT one-page anchors)
Header = full width (no `.container`; `.header-inner` uses `padding-inline: var(--gutter)`, the same spacing as the
full-screen menu, whose `.site-menu-inner` is also uncapped on every page) with logo + an icon-only round menu button (no text; two lines → x, ring on hover). On home the header logo is hidden
while the big hero logo is readable (`body.hero-logo-on`, set by home.js; back when the zoom passes zs .22 or the menu
opens). Hide-on-scroll moves the header 100% + 12px up and sets `visibility: hidden` after the slide (high-DPI phones
left a 1px strip of line/blur with plain -100%). All navigation is in a
**full-screen menu** (`.site-menu#site-menu[data-menu]`, right after the header on every page, `inert` when closed;
open state = `html.menu-is-open`, logic in `initMenu()` in main.js: Esc, focus trap, focus return, bfcache reset).
Layout: rounded photo frame left (one photo + caption per link, crossfade on hover/keyboard focus; resting photo =
current page, else hero-abstract; photos use `data-src` and load on first button hover/open or 2.5s after load) and
6 hairline rows right (mono number, big name, mono descriptor, white arrow circle on hover; siblings dim; current
page gets the lilac dot + lilac descriptor), foot = email, phone, Start a project. Open: dark panel expands as a
clip-path circle from the button (`--mx/--my` set by JS), frame wipes up, hairlines draw, names rise from masks;
close reverses. `scrollbar-gutter: stable` on html so locking scroll never shifts the layout. Always dark (all logos are the
white versions). ≤860px: photo hidden, number + name only (no arrow/descriptor), type sized by min(vw, vh). Portrait tablets
(600–1100px): rows on top, photo as a wide band filling the space below. Short landscape (≤500px tall): no photo,
compact rows. Verified to fit without scrolling from 320×568 to 2560×1440 (rules at the end of style.css).
Captions reuse site lines only.
**All inner pages go in `page-templates/`** (built: `about.html`, `contact.html`, `services.html`, `approach.html`, `work.html`, `insights.html`). Planned:
`services/{digital-marketing,branding,web-software,ui-ux,media-production,ai-automation}.html`,
`insights/<slug>.html` (single posts), `privacy.html`, `terms.html` — all inside `page-templates/`.

Path rules:
- `index.html` (root) links to inner pages as `page-templates/<page>.html`.
- `page-templates/*.html`: assets `../assets/…`, home `../index.html`, other inner pages as siblings (`approach.html`,
  `services/branding.html`).
- `page-templates/services/*.html`: assets `../../assets/…`, home `../../index.html`, inner pages `../<page>.html`,
  other services as siblings.

**Floating WhatsApp button** (`.wa-float`, Dec 23 2026) right after `</footer>` on every page: fixed bottom-right,
WhatsApp green round button (inline SVG glyph) linking to `https://wa.me/918111868800` with a short pre-filled message
(new tab, `rel="noopener noreferrer"`); icon only (client removed the hover label); hidden while the menu is open;
visible from first load on every page, incl. over the home hero (`.hm-hero-ui` has right padding to clear it). Wrapped in `.wa-float-wrap[data-wa]` with an auto **chat bubble**
(`.wa-tip[data-wa-tip]`, starts `hidden`): `initWhatsApp()` in main.js shows it on every page load, 3s after
`html.is-loaded` (client wants it on first load, not after scroll); auto-hides after 12s (paused while hovered); closing it
(×, Esc, "Start a chat") keeps it away for the session (sessionStorage `vatz-wa-dismissed`). Hovering or focusing the button always shows it
(stays while the pointer is on the button or bubble; touch taps just open WhatsApp). Copy the whole wrap to every new page.
When adding a page: copy the header/footer from `page-templates/about.html` (and the `.wa-float` link) (paths already relative to that folder;
adjust depth for `services/`), change `<title>`/meta description, `body` class `page-<slug>`, update the `.crumbs`
breadcrumb, then design the page's own layouts (see Design concept).
JS auto-sets `aria-current="page"` on nav links by comparing resolved paths, so it works at any folder depth.

## Coding standards
- Local CSS/JS links carry a cache-busting `?v=YYYYMMDD` (currently `20261223z`); bump it on every page when CSS/JS
  changes so browsers fetch the new files (WordPress: use the `ver` argument of `wp_enqueue_*`).
- Semantic HTML5, one `<h1>` per page, sections use `aria-labelledby`, skip link, visible `:focus-visible`.
- Accessibility: keyboard-operable menus (Esc closes, `aria-expanded`), `prefers-reduced-motion` respected,
  decorative elements `aria-hidden`.
- Animation classes: `.reveal` (scroll-in), `[data-words]` (word-by-word highlight). `.js` class is set by
  main.js (loaded in `<head>`, intentionally not deferred) so content is visible if JS fails.
- No frameworks, no jQuery, no build step. Keep JS ES5-compatible style, IIFE, `'use strict'`.
  home.js is one IIFE, so `var` names are shared across sections: give helpers section-specific names
  (`measureHero`, `measureStack`) — a duplicate `var measure` silently replaced the hero's once.
- JS split: `main.js` = site-wide behaviour only (loaded in `<head>`, NOT deferred, on every page).
  Anything used by a single page goes in `assets/js/pages/<page>.js`, loaded only on that page, right after
  main.js: `<script src="../assets/js/pages/<page>.js" defer></script>`. Page files are their own IIFE, start
  with a guard (`if (!el) return;`) and run immediately (defer = DOM is ready). Only create one if the page
  needs JS. Shared helpers used by 2+ pages (e.g. `[data-words]`) stay in main.js.
  Looping CSS animations (spins, pulses): add `data-pause-offscreen` to a sized ancestor (not a 0×0 box) — main.js
  toggles `.is-paused` and CSS pauses every animation inside it. Page files: home.js, contact.js, services.js, approach.js, work.js, insights.js.
- Breakpoints: 1100px (mobile nav), 860px (stacking), 560px (small phones).

## Security rules
- Strict CSP via `<meta>` (script-src 'self', no inline scripts/styles/handlers, no `style=""` attributes).
  If adding a third-party (analytics, maps, forms), update the CSP explicitly — never add `'unsafe-inline'`.
- Never use `innerHTML`/`eval` with dynamic data; build DOM with `createElement`/`textContent`.
- External links: `rel="noopener noreferrer"` + `target="_blank"` only when needed.
- Production: send CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`,
  `frame-ancestors 'none'` (cannot be set via meta), HSTS as HTTP headers. Consider self-hosting fonts.
- Contact form (`[data-contact-form]` in `page-templates/contact.html`, logic in `assets/js/pages/contact.js`):
  client-side validation is UX only. Static build has `data-endpoint=""`, so a valid submit opens a pre-filled
  `mailto:` instead of posting. To go live: set `action` + `data-endpoint` to the handler (WP: `admin-post.php`
  or a REST route), add `wp_nonce_field`, validate/sanitize server-side, reject when the `website` honeypot is
  filled, add rate limiting/CAPTCHA, and update CSP `form-action` / `connect-src` if posting off-site.

## WordPress conversion notes
- header → `header.php` (nav via `wp_nav_menu`, mega menu via custom walker), footer → `footer.php`,
  home → `front-page.php`, sections → `template-parts/`. Enqueue CSS/JS with `wp_enqueue_style/script`. Enqueue `pages/<page>.js` conditionally
  (e.g. `if ( is_page( 'contact' ) )`) with `main` as a dependency and the `defer` strategy.
- Services can become a custom post type; keep class names as-is (they are flat and theme-friendly).
- Escape all output (`esc_html`, `esc_url`, `esc_attr`).

## Status
- [x] Home page (index.html) — redesigned dark/premium (Dec 2026); awaiting client review.
- [x] About page (page-templates/about.html) — dark (Dec 14 2026), updated to the newer home design system (Dec 23 2026); awaiting client review.
- [x] Contact page (page-templates/contact.html) — dark (Dec 14 2026); form uses mailto fallback until a backend exists.
- [x] Services page (page-templates/services.html) — Dec 23 2026; awaiting client review.
- [x] Approach page (page-templates/approach.html) — Dec 23 2026; awaiting client review.
- [x] Work page (page-templates/work.html) — Dec 23 2026; work types only until real projects are supplied.
- [x] Insights page (page-templates/insights.html) — Dec 23 2026; sample posts until a blog exists.
- [ ] Remaining inner pages (service detail pages, single insight posts, privacy, terms).
- [ ] Real project/portfolio imagery (Unsplash used for now; swap in client work when supplied).
