# Brahmāṇḍa · ब्रह्माण्ड

*(formerly "Devata Archive")*

**The cosmic egg — Sanatana Dharma as two rivers.** A three.js split landing offers two doors:

- **/religion — देवता Devata:** the pantheon on a dark draggable canvas — deities, avatars and forms with real (licensed) imagery, stories with their traditions named, real temples.
- **/philosophy — दर्शन Darshana:** the ways of seeing — Vedas, Upanishads, the nine schools, and the philosophers on a scroll-driven river of time.

Current scope: see [docs/BRIEF-v1.md](docs/BRIEF-v1.md).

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
  temples/      ref → form OR deity, place + sources
  traditions/   the Puranas, epics, records that stories/temples cite
  images/       one .json per image — license + attribution mandatory
  texts/        Vedas, Upanishads, sutras     (philosophy timeline)
  schools/      the darshanas                 (philosophy map)
  philosophers/ thinkers on the timeline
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
