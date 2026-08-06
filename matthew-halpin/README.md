# matthew halpin — website

Single-page replica of [matthewhalpinmusic.com](https://www.matthewhalpinmusic.com/),
served at `/matthew-halpin/` on the same Vercel deployment as the rest of the
repo.

## Design

Built to match the visible design language of the live site — a minimal light
Wix template — while keeping the code plain HTML/CSS/JS.

- **Canvas** — near-white paper (`#fff` / `#f6f6f6`), near-black type
  (`#111`), a single grey (`#7a7a7a`) for secondary text, hairline rules.
- **Type** — `Inter` throughout (Wix's proprietary sans stack is not available
  as a web font; Inter is used as a close free substitute).
- **Structure** — sticky nav → full-viewport hero (portrait tile + name +
  `Saxophonist | Composer | Educator` tagline) → Bio (two-col + press quotes)
  → Releases (grouped auto-fill grid of square covers) → Projects (3-col grid)
  → Video (2-col 16:9 embeds) → Dates (month-grouped list) → Booking &
  Contact (info blocks + form) → Impressum footer.
- **Motion** — CSS + IntersectionObserver reveal, nav underline slide,
  mobile menu overlay. Respects `prefers-reduced-motion`. No JS dependencies.

## Placeholders

Every image and video is a neutral grey box (`#e0e0e0`) at the correct
aspect ratio, labelled with its intended dimensions (see `data-ratio` on
`.ph` blocks in `index.html`).

## Files

- `index.html` — single-file build (HTML + inline CSS + inline vanilla JS)
- `DESIGN_NOTES.md` — Phase 1 analysis notes
