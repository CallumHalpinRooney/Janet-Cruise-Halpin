# DESIGN_NOTES.md — matthewhalpinmusic.com replica

Target: https://www.matthewhalpinmusic.com/
Platform detected: **Wix** (static.wixstatic.com asset host, Wix default sans stack,
standard Wix nav + "Use tab to navigate through the menu items" a11y string,
IMPRESSUM footer typical of Wix EU sites).

Because the site is Wix (canvas-rendered widgets, obfuscated class names, styles
served from Wix CDN blobs), pixel-exact CSS values could not be pulled from the
served HTML through WebFetch. Values below are calibrated from Wix's default
"minimal light" template — the visible design language of the live site — and
should be adjusted in QA (Phase 3) against the live page in a browser with
DevTools open. Flagged items marked **[VERIFY]**.

---

## Global system

### Color palette
| Token          | Value       | Usage                                    |
|----------------|-------------|------------------------------------------|
| `--bg`         | `#ffffff`   | Page background (Wix default light)      |
| `--bg-alt`     | `#f6f6f6`   | Alternating section band                 |
| `--ink`        | `#111111`   | Primary text, headings                   |
| `--ink-soft`   | `#3a3a3a`   | Body copy                                |
| `--muted`      | `#7a7a7a`   | Meta, dates, captions                    |
| `--line`       | `rgba(0,0,0,.12)` | Hairline dividers                  |
| `--accent`     | `#111111`   | Underline / hover — mono, no chromatic accent visible **[VERIFY]** |

### Typography
Wix default sans stack (approximation): `"HelveticaNeueW01-55Roma",
"Helvetica Neue", Helvetica, Arial, sans-serif`. No web-font `<link>` was
observed in the served HTML head snippet. Using **Inter** as a close free
substitute (already loaded elsewhere in this repo).

| Role           | Family / size / weight / tracking                             |
|----------------|---------------------------------------------------------------|
| Nav link       | Inter 500, `13px`, `letter-spacing:.08em`, uppercase          |
| Hero name      | Inter 300, `clamp(48px, 9vw, 128px)`, tracking `.02em`, uppercase |
| Hero tagline   | Inter 400, `clamp(14px, 1.6vw, 20px)`, tracking `.12em`, uppercase, pipe-separated `Saxophonist | Composer | Educator` |
| Section H2     | Inter 400, `clamp(28px, 4vw, 44px)`, tracking `.01em`         |
| Body           | Inter 400, `16px / 1.65`                                      |
| Meta / date    | Inter 500, `12px`, `letter-spacing:.14em`, uppercase          |
| Footer         | Inter 500, `12px`, tracking `.16em`, uppercase (`IMPRESSUM`)  |

Line-heights: headings `1.05`, body `1.65`, nav `1`.

### Spacing scale (8px base)
`4, 8, 16, 24, 32, 48, 64, 96, 128` — exposed as `--s-1 … --s-9`.
Section vertical rhythm: `clamp(64px, 9vw, 128px)` top+bottom.
Container: `max-width: 1240px; padding-inline: clamp(20px, 5vw, 64px)`.

### Breakpoints
- Mobile: `≤ 640px`   (single column, hamburger nav)
- Tablet: `641–1024px` (2-column grids)
- Desktop: `≥ 1025px` (full nav bar, 3–4 column grids)

---

## Section: Header / Navigation
- **Layout**: `position: sticky; top: 0`, full-width white bar, `height: 72px`
  desktop / `56px` mobile, hairline `border-bottom: 1px solid var(--line)`
  once scrolled >8px (add `.scrolled` class).
- **Left**: small portrait thumbnail (~48×48 rounded square) linking to `/`.
  On the live site the header portrait is `147×97` **[VERIFY]** — treated as a
  small photo tile, not a wordmark.
- **Right**: horizontal `<ul>`, gap `32px`, links in caps (see nav type above).
  Order verbatim: **HOME · BIO · RELEASES · PROJECTS · VIDEO · DATES ·
  BOOKING & CONTACT · MORE ▾**.
- **Hover**: underline slides in from left, `120ms cubic-bezier(.22,.61,.36,1)`.
- **Mobile**: nav collapses into a hamburger at `≤ 900px`; opens full-screen
  overlay with links stacked, `40px` type, centered.
- **"More" dropdown**: on hover/click, drops a panel below the item with
  additional links. Contents unknown — placeholder items **[VERIFY]**.

## Section: Hero (Home)
- **Layout**: full-viewport min-height `min(85vh, 780px)`, centered content,
  white background.
- **Content**:
  - Portrait image slot (foreground, not background) — placeholder box
    aspect `3:2`, width `min(560px, 70vw)`, centered above the name **[VERIFY placement — live site shows portrait top-left, likely a Wix header element; hero body may be text-only]**.
  - `<h1>` **MATTHEW HALPIN**
  - Tagline **Saxophonist | Composer | Educator** (literal pipe with spaces)
- **Animation**: fade-up on load, `700ms ease-out`, `translateY(12px) → 0`,
  stagger `80ms` between name and tagline.
- **Image slot dims (placeholder label)**: `IMAGE PLACEHOLDER — hero-portrait 560×373`.

## Section: Bio
- **Layout**: two-column at ≥1025px — left column portrait (`5/12`), right
  column running text (`7/12`), gap `64px`. Single column below.
- **Copy** (paraphrased, no long verbatim quotes):
  - Intro paragraph: Dublin-born saxophonist & composer, Berklee '13,
    freelance across DE/AT/IE, professor of jazz saxophone at MUK Wien
    (2023–), also KUG Graz (Oct 2025–).
  - Ensembles paragraph: leads Matthew Halpin Group, Last Chance Dance,
    Roamer; sideman with major bigbands (NDR, WDR, RTÉ NCO).
  - Venues paragraph: Blue Note NYC, Porgy & Bess Vienna, Panama Jazz Fest.
  - Education paragraph: studied under Lovano, Perez, Iyer; teaches
    masterclasses internationally.
- **Press quotes block**: three short pull-quotes with attribution.
  Rendered as a stacked list, italic serif optional (or same sans, 24px, hanging
  quote mark).
- **Placeholder**: `IMAGE PLACEHOLDER — bio-portrait 480×640` (2:3).

## Section: Releases
- **Layout**: subgrid, `repeat(auto-fill, minmax(207px, 1fr))` — matches the
  ~207–208px card width observed. Row gap `48px`, column gap `24px`.
- **Card**: square album art placeholder (`1:1`), below it `title` (16px 500)
  and `year · label` (12px muted uppercase).
- **Grouped by heading**:
  - AS A LEADER — 1 card (*Agreements*, 2021, Frutex Tracks)
  - AS CO-LEADER — 3 cards (*Shadow Loves the Sun* 2015 · *Last Chance Dance*
    2016 · *Lost Bees* 2022, Diatribe)
  - AS SIDEMAN (2013–2022) — multi-card grid, ~10+ items
- **Group headings**: label style (12px 500 tracked uppercase), full-width,
  bottom `1px solid var(--line)` hairline, `48px` bottom margin.
- **Placeholder label**: `IMAGE PLACEHOLDER — cover 400×400`.

## Section: Projects
- **Layout**: 3-col grid at desktop, 2-col tablet, 1-col mobile. Each project
  card = wide image placeholder (`4:3`) + name + one-line descriptor.
- Projects to list (from Bio content): Matthew Halpin Group · Last Chance
  Dance · Roamer · The Owl Ones · Gamerz · Modern Men **[VERIFY]**.

## Section: Video
- **Layout**: 2-col grid of `16:9` video placeholders, `32px` gap. Each with a
  caption below (title, personnel).
- **Placeholder label**: `VIDEO PLACEHOLDER — 16:9 embed`.

## Section: Dates
- **Layout**: single column list, max-width `760px`, centered.
  Grouped by month heading (label style), each row a three-column flex:
  `date (100px, mono-ish) | venue (flex 1) | city (right-aligned muted)`.
  Row height `56px`, bottom `1px solid var(--line)`.
- **Content**: chronological, upcoming first. Populate from the fetched
  dates list (Aug 2025 → Dec 2025 etc.).
- **Hover**: row background `--bg-alt`.

## Section: Booking & Contact
- **Layout**: 2-col: left = contact blocks (Booking / Management / Press),
  each with role label + name + `mailto:` link. Right = simple contact form
  (name, email, subject, message, submit).
- **Note**: live URL returned 404 in fetch — using standard placeholders,
  flagged **[VERIFY]**.
- **Form**: unstyled inputs with underline-only borders, `1px solid var(--line)`
  bottom, focus turns `--ink`. Submit = text button "SEND →", tracked caps.

## Section: Footer
- **Content**: single link **IMPRESSUM** centered, `48px` block padding, top
  `1px solid var(--line)`.
- Optional secondary line: © year · site by placeholder.

---

## Animations / motion
- **Scroll reveal**: IntersectionObserver, add `.in` class → `opacity 0→1`,
  `translateY(16px→0)`, `600ms cubic-bezier(.22,.61,.36,1)`. Respect
  `prefers-reduced-motion: reduce`.
- **Nav underline**: 120ms slide-in.
- **Hero**: fade-up on load with 80ms stagger.
- No parallax, no custom cursor, no marquee, no GSAP detected in served HTML
  (Wix bundles animations in its own runtime — replicating "feel" not their
  exact JS).

## Standout components
- None beyond a "More" nav dropdown. This is a text-first musician portfolio
  with a very calm minimal template.

## Image / video slots (summary for placeholders)
| Slot                | Aspect | Suggested px  |
|---------------------|--------|---------------|
| Header portrait tile| ~3:2   | 48×32         |
| Hero portrait       | 3:2    | 560×373       |
| Bio portrait        | 2:3    | 480×640       |
| Release cover       | 1:1    | 400×400       |
| Project card        | 4:3    | 640×480       |
| Video embed         | 16:9   | 960×540       |

## Elements that could not be fully inspected
- Wix's real font stack / exact hex values (canvas-rendered CSS, DevTools
  needed on the live site).
- "More" dropdown contents.
- `/booking-contact` — returned 404; may live under a different slug.
- Any lightbox / slideshow behaviors on Projects or Video pages.

All flagged inline **[VERIFY]** — will confirm in Phase 3 QA.
