# Lonrú Compliance

Internal GDPR risk assessment tool for auditing Irish SME clients, generating a
branded report, and pitching a follow-up implementation package.

Next.js (App Router) · TypeScript · Tailwind v4 · Supabase · `@react-pdf/renderer`

## Setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. In Supabase Auth, disable public sign-ups and create the single admin user
   (Authentication → Users → Add user).
4. Copy `.env.example` to `.env.local` and fill in the project URL and anon key.
5. `npm install && npm run dev`

Deploying to Vercel: set the same two environment variables in the project
settings. Nothing else is required.

## How it works

1. **New client** creates the `clients` row and an empty `Draft` assessment.
2. **Questionnaire** is a data-entry screen — one section at a time, with a
   progress bar. Every change autosaves to Supabase after a short debounce, and
   flushes again if the tab is hidden or closed.
3. **Complete** runs the scoring engine, writes a `reports` row, and moves the
   assessment to `Completed`.
4. **Report** is viewable in-app and downloadable as a branded PDF.
5. **Dashboard** lists every assessment with its score, risk rating and status
   (Draft / Completed / Report Sent / Follow-up Booked), editable inline.

## Demo mode

To click through the whole UI without setting up Supabase at all:

```bash
npm run dev:demo
```

(Works on Windows PowerShell too — `DEMO_MODE=1 npm run dev` is bash-only
syntax and silently fails there, hence the script.)

This bypasses auth, serves three fixture clients from `src/lib/demo/data.ts`
(one high risk, one low risk, one part-finished draft), and turns every write
into a no-op, so nothing you click can corrupt anything. A "Demo data" badge
sits in the header so a demo screen is never mistaken for real client data.
Leave `DEMO_MODE` unset and the app talks to Supabase as normal.

## Editing the questionnaire

`src/config/questionnaire.ts` is the single source of truth — add, remove or
reword questions there and the UI, scoring and report follow automatically. No
component changes needed.

Each question has:

- `id` — stable key; answers are stored against it, so don't reuse an old id
  for a different question
- `type` — `yesno`, `select`, `multi` or `text` (`text` questions never score)
- `options` — choices for `select` and `multi`
- `risk` — maps an answer value to `0` (compliant), `1` (partial) or `2` (high
  risk). Values not listed score 0.
- `allowNa` — adds a "not applicable" choice that always scores 0
- `help` — optional hint shown under the question

Category `weight` is the enforcement-severity multiplier. Anything at or above
`HIGH_WEIGHT_THRESHOLD` (1.5) counts as a high-weight category, which is what
promotes its findings into higher action tiers.

The plain-English wording used in the report's action list lives in
`src/config/recommendations.ts`, keyed by question id and risk score. A question
with no entry falls back to a generic line.

Branding (colours, contact details, disclaimer, default closing pitch) is in
`src/config/branding.ts`. The logo path there is a placeholder — drop the real
asset into `/public` and point `logoPath` at it.

## Scoring

- Each answer scores 0, 1 or 2. Multi-selects take the worst selected option.
- Per-category percentage is `(max - raw) / max`, over answered questions only.
- Overall percentage weights each category by its `weight`.
- Ratings: ≥80% Low, ≥55% Medium, below that High.
- Action tiers: score 2 in a high-weight category is **Critical**; score 2 in a
  low-weight category or score 1 in a high-weight one is **Important**; score 1
  in a low-weight category is **Recommended**.
- Unanswered questions are excluded from the score rather than assumed
  compliant. The report shows a separate completeness figure so a
  half-finished questionnaire cannot masquerade as a good result.

`npx tsx scripts/smoke.tsx` exercises the engine at both extremes and renders a
sample PDF to `/tmp/lonru-sample-report.pdf` — useful after editing the
questionnaire or the PDF layout.

## Note on the report

The report is a risk assessment, not a certificate or statement of compliance,
and says so in the footer of every page.
