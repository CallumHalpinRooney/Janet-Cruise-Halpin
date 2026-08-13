# ben mullen architects — captured site export

This is a raw capture of what is currently live at
`https://vercel-deploy-jade-six.vercel.app/`, saved here so it can be
tracked and edited in git.

## What this actually is

The live page is **not** a normal static site build — it's a downloaded
snapshot (`data-standalone-export="true"` on `<html>`) from a bespoke,
self-contained in-browser site editor. The single `index.html` file:

- renders the whole "ben mullen architects" site (Home / Projects /
  Exhibitions / About) with hash-based routing (`#work`, `#about`, …),
- has its own inline "Edit" / "Publish" / "Download" controls (search for
  `editor-toggle`, `publishBtn`, `downloadBtn`),
- optionally syncs shared edits through a Supabase table
  (`replica_state`) — at capture time that table **did not exist**
  (`PGRST205: Could not find the table 'public.replica_state'`), so the
  "Publish" button on the live page currently fails silently.

None of this exists anywhere in the `Janet-Cruise-Halpin` repo's git
history (checked across all 279 commits / every branch) — it was deployed
directly to Vercel from outside this repo, by a session/tool this repo
has no record of. I don't have Vercel deploy access, so pushing here does
**not** update the live URL by itself; whoever owns that Vercel project
needs to point it at this file (or redeploy it) for changes to go live.

## The Kilmantin Road / "All Projects" question

In this captured file, the "Kilmantin Road" project card is **already
present** in the Projects section (`id="work"`, opened via the
`All Projects →` link / `#work` hash) — it's byte-for-byte the same card
(title, image, aspect ratio) as the one on the home page. The other two
project slots in that section (`t2`, `t3`) are unfilled placeholders
("Untitled Project"). I could not find a code path that hides or excludes
the Kilmantin Road card from that view — routing (`route()` /
`showModule()`) looks correct.

If Kilmantin Road still doesn't show there in practice, it's worth
re-checking with a hard refresh / incognito window, since this may be a
stale browser cache of an older export.
