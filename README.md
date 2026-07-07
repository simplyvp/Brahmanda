# Devata Archive

**A visual, browsable archive of Hindu deities** — avatars, forms and manifestations; what each represents; the stories, with their traditions named; and real temples per form. Not a wiki with a search box: a dark, draggable canvas you explore the way you'd explore a family tree.

## Stack

- [Astro](https://astro.build) 5.x, static output — no server, no database.
- Content lives as **plain markdown/JSON files** in `src/content/` (Astro content collections, schema-validated with zod).
- Zero runtime dependencies beyond Astro; the canvas is ~100 lines of vanilla JS.

Astro is intentionally pinned to the 5.x line for stability; upgrade deliberately, not automatically.

## Commands

Homebrew is not on the default PATH here — prefix with:

```sh
eval "$(/opt/homebrew/bin/brew shellenv)"
```

```sh
pnpm dev       # local dev server → http://localhost:4321
pnpm build     # production build → dist/ (drafts are excluded here)
pnpm preview   # serve the production build locally
```

## Content model

```
src/content/
  deities/      one .md per deity            (tier 1 = deep, tier 2 = stub)
  forms/        avatars/forms, ref → deity   (e.g. the Dashavatara)
  stories/      ref → form/deity + tradition + citation
  temples/      ref → form, place + sources
  traditions/   the Puranas, epics, records that stories/temples cite
  images/       images.json — every image carries license + attribution
  mantras/      ┐
  rituals/      ├ phase 2 — schemas exist, content intentionally empty
  symbols/      ┘
```

Schemas live in [src/content.config.ts](src/content.config.ts).

## The accuracy pipeline (the most important part)

Every deity, form, story, temple and image has `status: draft | verified`.

- **Drafts never reach the published site.** The gate is [src/lib/content.ts](src/lib/content.ts): `astro build` filters drafts out before any page sees them. Verified: a production build of an all-draft archive contains zero content.
- **In `pnpm dev`, drafts ARE shown**, marked with an amber dot / `DRAFT` badge, so you can review entries in place.
- **Review queue: http://localhost:4321/review** (dev only) — every draft with its citation and file path. To verify an entry: check it against the cited source, open the file, change `status: draft` to `status: verified`.
- **Conflicting traditions are never merged.** Give each telling its own story file with the same `variantGroup`; the UI renders them side by side, each labeled with its tradition (see the Matsya flood and the Buddha avatar for the pattern).
- **No verified temple? Say so.** A form with no temple entries shows "temple documentation pending" — never invent one.
- **No citation, no draft.** `stories.citation` and `temples.sources` are required by schema.

## Images

No AI-generated depictions. Use public-domain / Wikimedia Commons images, recorded in `src/content/images/images.json` with mandatory `license`, `attribution` and `source` fields. Until a real image is verified for an entity, the UI uses its iconographic line-art glyph from `public/glyphs/`.

## Where v1 stands

- [x] Schema for all entities, phase-2 types stubbed
- [x] Pilot deity end to end: Vishnu + full Dashavatara, 12 stories, 14 temples — all **draft**, awaiting verification
- [x] Canvas UI: draggable/zoomable dark canvas, deity→form graph, hover metadata, detail panels
- [x] Review workflow at `/review`
- [ ] Verification pass on the Vishnu pilot (agree the acceptable-source list first)
- [ ] Real Commons imagery with attribution
- [ ] Tier 1: Shiva, Brahma, Devi, Ganesha to the same depth
- [ ] Tier 2 breadth · polish · deployment (static host — Netlify / Vercel / GitHub Pages all fit)
