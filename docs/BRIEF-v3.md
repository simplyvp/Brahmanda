# Brahmāṇḍa — v3 Brief: the God page, the Author page, the first Chat

**Date:** 2026-07-10 · **Owner:** Vishnu · **Scope set by:** Vishnu, drafted for Fable

Grounded in the live schema (`src/content.config.ts`), the live templates (`src/pages/religion/[deity].astro`, `src/pages/philosophy.astro`), and what's already built (`MayaImage.astro` WebGL dissolve, `sound.ts` ambient layer, `karma.ts` ripples). Nothing below invents new infrastructure where existing infrastructure already does the job.

---

## 0. Read this first — one collision with a locked decision

"One big animated idol that can morph into the different avatars" has two very different readings, and they lead to opposite builds:

- **(a) Morph between existing licensed artwork** — sequence the real Wikimedia images already in the `images` collection (Matsya → Kurma → Varaha → …) using the dissolve transition `MayaImage.astro` already does. Cheap, on-brand, zero new asset production, uses only real historical/traditional art.
- **(b) One animated 3D hero character that reshapes itself** — a rigged, stylized 3D god model. This requires producing new deity imagery (almost certainly AI-assisted or commissioned illustration to model from), which collides directly with the locked decision "no AI-generated deities" in `CLAUDE.md`.

This brief scopes **(a)**. If you actually want (b), that's a real conversation about relitigating the imagery rule first — don't let Fable default into it because "animated idol" sounds like a 3D model.

**Vishnu's call (2026-07-10): "morph should be realistic and cool."** Read as the quality bar for (a), not a vote for (b) — a still-static-image dissolve that just crossfades will look cheap; invest in a *good* transition (directional shimmer, form-aware masking so the new image assembles from where the old one dissolved, not a flat opacity fade — `MayaImage.astro`'s noise-driven approach already has the bones for this). If "realistic and cool" actually meant something closer to an animated character, say so explicitly — that reopens the imagery-rule conversation above, it doesn't get decided by default.

---

## 1. Devata — the God Detail Page, rebuilt for the bhakti seeker

Current page (`[deity].astro`): portrait, Sanskrit name, epithet, home-world link, one prose block, a drag-ring gallery of forms, a temple list (mostly "documentation pending"). Tier 1 only. It's a reference entry. Vishnu wants a page a seeker can *sit with*.

### 1.1 The morphing hero (per §0a)
Hero region cycles through the deity's licensed form images using `MayaImage`'s existing dissolve, in `forms` order. Add a scrub control (the existing drag-ring interaction, repurposed) so a visitor can stop on one form. Each frame shows that form's `represents` line as it settles — the animation isn't decorative, it's the gallery, upgraded from a static ring to a living sequence.

### 1.2 Mantra on repeat
**Schema gap:** `mantras` currently has no text or audio fields — just `name`, `deity`/`form`/`tradition` refs, `status`. Needs:
```
sanskrit: z.string()        // Devanagari
transliteration: z.string()
translation: z.string()
audio: z.string().optional()      // /public path or hosted URL
audioLicense: z.string().optional()   // e.g. "Public domain", "CC BY-SA 4.0"
audioAttribution: z.string().optional() // reciter/source, "Unknown, via ..."
audioSource: z.string().optional()    // where it was obtained
sources: z.array(z.string()).min(1)   // textual citation, same as everywhere else
```
**Vishnu's call (2026-07-10): source real audio from the internet.** Fine — but apply the exact same discipline the `images` collection already enforces (license + attribution + source, mandatory, no exceptions) to audio too. The risk hasn't gone away just because the direction is "go find it": a wrongly pronounced or misattributed chant recording is the audio equivalent of the temple-hallucination risk this whole project exists to prevent — arguably worse, since a practitioner might chant along to it. Concretely: prioritize sources with clear public-domain/CC licensing and a credible chain of attribution (e.g. Internet Archive recordings, institutionally-published chant collections) over random YouTube rips with unclear rights or unverified pronunciation. Where a specific mantra can't be sourced cleanly, ship it text-only (Devanagari + transliteration + translation) rather than force a shaky recording — same "documentation pending" honesty pattern as temples.

### 1.3 The vahana, given real presence
**Schema gap:** no vahana field exists anywhere. Add to `deities` (and optionally override on `forms`, since some forms carry a different mount — Durga's lion, for instance):
```
vahana: z.object({ name: z.string(), sanskrit: z.string().optional(), represents: z.string() }).optional()
```
Give it a small character treatment on the page — name, what it is, one line on what it represents — same honesty/citation standard as everything else. On the "superhero" framing: useful as a *design* metaphor for giving the vahana and the āyudhas (weapons/objects held) real presence instead of a footnote — keep the actual copy in Brahmāṇḍa's existing voice (spare, declarative, cited), not comic-book register. Don't let "superhero" leak into the prose.

### 1.4 Interactive āyudha loadout
The idol already shows the conch, discus, mace, lotus, trident, etc. Make each one a hover/tap hotspot on the hero image with its one-line meaning (mostly already written in the deity's prose — this is a presentation upgrade, not new content). Turns the "big animated idol" into something explored, not just watched.

### 1.5 Temples — Google Earth / Street View
**Good news:** `temples` already has `lat`/`lng` in schema. Cheapest path: an outbound "view the approach ↗" link built from coordinates (`google.com/maps?layer=c&cbll=lat,lng`) — zero API key, zero cost. An embedded Street View iframe is possible via the Maps Embed API but needs a key and billing; don't reach for it unless the outbound link feels insufficient.

**Say this honestly on the page:** Street View essentially never covers a temple's interior sanctum (garbhagriha) for religious/access reasons. Expect exterior/approach coverage where it exists, and nothing where it doesn't — same "documentation pending" honesty pattern you already use, just extended to "360 view unavailable."

### 1.6 Immersive stories — using what's already built, not new tech
- Sequence story beats against the existing `MayaImage` dissolve + `sound.ts` ambient layer, so mood/palette shift per beat instead of staying static.
- Surface `tradition` + `citation` (already in schema) as a visible badge per story, not inline text buried in the paragraph — when traditions conflict (`variantGroup`), make the toggle between versions a real UI moment, not a scroll-past.

### 1.7 What else — genuinely new, not in your list
- **Dhyana śloka.** Many deities have a specific visualization verse (distinct from a name-mantra) describing exactly the form to picture. If you can source one with citation, it's the natural caption for the morphing hero (§1.1) — the animation illustrates an actual textual source instead of being decorative.
- **Guna/epithet tags.** Short devotional qualities pulled from stotras ("the compassionate," "the fear-dispelling") — a quick emotional register next to the analytical prose that's already there.
- **Scoped mini relationship view.** The pantheon web already exists site-wide; a small view scoped to just this deity's immediate relations (consort, children, vahana) could live on the page itself, so a visitor doesn't have to leave to see who's connected.
- **Client-side "ishta devata" mark.** Let a visitor mark one deity as their personal focus — pure `localStorage`, no backend, **not an account** (that stays out of scope per the locked decision). On return, that deity's mantra/page could surface first. Small, and it's the one feature that actually serves "a space for a bhakti seeker to connect," not just read.

---

## 2. Darshana — the Author (Philosopher) Detail Page

**Reality check:** there currently is no author page. `philosophy.astro` is a single canvas — thinkers appear as inline cards, no drill-down route exists. "Dramatically improve the author page" means *build* it, then make it good, in that order.

### 2.1 New route
`src/pages/philosophy/[philosopher].astro`, mirroring `[deity].astro`'s pattern (`getStaticPaths` over the `philosophers` collection, `render()` for body content).

### 2.2 Content enrichment — a research task, not just an engineering one
Existing schema (`contributions`, `works`, one `quote`, `sources`) already renders reasonably (checked `adi-shankara.md` — a real two-paragraph bio, four contributions, three works, two sources). "More detail from wiki/specific sources" means going back to each of the 16 philosophers and substantially expanding body prose, sources, and works — same `status: draft` discipline as everything else, nothing skips Vishnu's review.

### 2.3 Schema additions worth making
```
quotes: z.array(z.object({ text: z.string(), source: z.string() })).optional() // was singular
works: z.array(z.object({           // was string[]; upgrade so works carry real content
  title: z.string(),
  note: z.string().optional(),      // what it is / why it matters, one line
  excerpt: z.string().optional(),   // a short sourced verse/passage, in their own words
  excerptSource: z.string().optional(),
})).optional()
places: z.array(z.object({ name: z.string(), lat: z.number(), lng: z.number(), note: z.string() })).optional()
```
**Lineage (`influencedBy`/`influenced`) — deferred per Vishnu (2026-07-10).** Parked, not killed; it's still the highest-value *structural* addition when you're ready (parampara is central to how Indian philosophy actually works), but it's real relationship-mapping work across all 16 entries. Not in this iteration.

**Works & verses — this iteration, and it's the real upgrade.** "Some cool insights from mantra/poems" (Vishnu, 2026-07-10) means treating `works` as content, not a bibliography line. Adi Shankara didn't just write the Brahmasutra Bhashya — he wrote Bhaja Govindam. Kabir left dohas. Chaitanya left kirtan. Where a philosopher has actual short-form verse/hymn writing (not just long commentarial works), pull a real sourced excerpt into the page as a highlight module — "in their own words," properly cited, same rule as the existing single `quote` field just applied at the work level and multiplied. This is a research pass per philosopher, same as the biography expansion in §2.2, not a schema-only change.

- **Places.** Same lat/lng pattern as temples — where they taught, the four mathas, etc. Reuses a pattern you already trust. Lower priority than works/verses — include if it's easy to source, don't block the page on it.
- **Multiple quotes.** One quote per thinker is thin; a small pull-quote block of 2–4 sourced lines does more work.

### 2.4 "In dialogue with" — apply the site's own honesty rule one level down
You already refuse to flatten conflicting *traditions* on the Devata side. Do the same for conflicting *philosophers*: Shankara, Ramanuja, and Madhva read the same Brahma Sutras three incompatible ways. A visible "how this differs" module linking the three Vedanta readings is the philosopher-page equivalent of showing two Kailasas side by side — it's not a new principle, it's the existing one applied where it's currently missing.

### 2.5 What else
- **Doctrine-in-one-line, up top.** Before the biography, one sentence stating the core claim (you already have `coreIdea` on `schools` — pull it up, or add `coreClaim` to `philosophers` directly).
- **Mini constellation view.** The "Cosmic Constellation" 3D concept already adopted for the schools map (per `DESIGN-INSPIRATION.md` §8) could scope down to a per-philosopher view: this thinker's star, their school's nebula, lines to who they agreed/disagreed with. Reuses a concept you've already committed to, applied at one more zoom level.

---

## 3. God Chat — one god, one text, for now

Per the earlier brief (`BRIEF_God_Persona_Chat.md`), scoped to ship. **Confirmed 2026-07-10: Krishna/Gita is the pilot.**

- **Krishna, grounded only in the Bhagavad Gita.** Smallest surface area, and it sits at the exact seam between Devata and Darshana — Krishna has forms/stories on the religion side and speaks the Gita on the philosophy side.
- **The chat interface itself lives on the Krishna deity page** (`/religion/krishna` — note: Krishna is currently a *form* under Vishnu, not a top-level deity; confirm whether this chat needs Krishna promoted to his own page or nests within Vishnu's, since `[deity].astro` only generates routes for `deities`, not `forms`, today).
- **Site-wide floating entry point.** A minimal icon, fixed bottom-right, present on every page (Devata and Darshana both) — tapping it opens/navigates to the Krishna chat regardless of where the visitor currently is. This is the actual "bridge" mechanic between the two doors: no matter which realm you're in, the chat is one tap away.
- **Remove the current homepage brand icon's dead state.** On `index.astro`, `<BrandMark />` renders with no `href` — it's a static, unclickable mark in the header ("not going anywhere," literally: `Tag = href ? 'a' : 'span'`, and no `href` is passed). Confirm this is the icon meant — if so, either give it a real destination or drop it from the homepage header entirely; don't leave a decorative icon sitting where a functional one used to be implied.
- **Study-aid framing, not life-advice framing.** "Ask about a verse, a concept, a story" in the UI copy — not "ask for guidance."
- **Every answer traceable to a verse/chapter,** or the persona says it can't ground the claim. No improvising in character.
- **Visible tradition label** — "Speaking as Krishna in the Bhagavad Gita" — consistent with the site never presenting one reading as the only one.
- **Declines anything shaped like medical/legal/financial/personal-crisis advice**, redirects instead of answering in character.

---

## 4. Dual cursors — realm-level, not per-god

One custom cursor for everything under `/religion`, one for everything under `/philosophy` — applied via the shared layout based on route prefix. No per-god cursor set (that's real asset-production scope for ~13 deities with no clear payoff over two well-made realm cursors). Cheap, ships independent of everything else above.

---

## 5. Explicitly not in this iteration

- Mini-games / Playground (`BRIEF_Playground_Dual_Cursors.md`'s game half) — parked, not killed.
- Full pantheon of chat personas — one god only, see §3.
- Accounts of any kind — the "ishta devata" mark in §1.7 is client-side only, by design.
- Embedded Street View iframe (Maps Embed API + billing) — start with the outbound link in §1.5.

## 6. Unchanged non-negotiables

Everything new still ships `status: draft`, cited, reviewed by Vishnu before going live. No invented mantra audio, no invented lineage claims, no invented places — "documentation pending" beats a confident guess, same as it always has here.

## 7. Resolved (2026-07-10) and what's still open

Resolved: §0 morph approach is (a) with a "realistic and cool" quality bar, not a 3D character. §1.2 mantra audio gets sourced from the internet, with license/attribution/source required. §3 Krishna/Gita confirmed as the chat pilot, chat lives on the Krishna page with a site-wide floating entry point. §2.3 lineage deferred; works/verses enrichment is in this iteration instead.

Resolved (2026-07-10, second pass — Vishnu's calls):
1. **Krishna is promoted to his own page** — `/religion/krishna` as a static route (built); he stays a `form` of Vishnu in the data model, only the route is special. The Dashavatara card on Vishnu's page links through.
2. **Chat hosting: Vercel** — Astro's Vercel adapter, chat endpoint as a serverless function; everything else stays prerendered.
3. **Chat model: DeepSeek** — key provided later; endpoint built env-var-driven (model + key configurable) with a graceful "not configured" state until then.
4. **Floating chat icon: a distinct motif** (peacock-feather/flute direction), *not* the cosmic-egg mark — brand and chat entry stay visually separate. The dead homepage `BrandMark` is a separate cleanup.
5. **Mantra audio: candidates proposed, never auto-published** — Fable proposes sourced candidates per mantra (license + attribution + pronunciation chain), Vishnu approves before anything ships. Text-only until then.
6. **Krishna persona: profile-first** — a detailed persona doc (`docs/KRISHNA-PERSONA.md`: characteristics, personality, tone, language, dos/don'ts, grounding rules) is the single source the system prompt compiles from; Vishnu reviews the doc, not the prompt.

## 8. Suggested build order

1. Darshana author page (§2.1–2.2, §2.3 works/verses) — biggest gap (doesn't exist at all), least risky, and the "in their own words" module is a real differentiator.
2. God page rebuild (§1.1, 1.3–1.6) — uses existing components; resolve open question 1 (Krishna's route) before starting, since it affects both this section and §3.
3. Schema additions (mantra fields incl. audio provenance, vahana, philosopher works/quotes) — land alongside 1 and 2 as needed.
4. Dual cursors (§4) — quick, independent, do whenever.
5. God Chat pilot (§3) — last: the one genuinely new piece of infrastructure (live generation, not static content), and it benefits from the Krishna page and Gita content both being in good shape first. The floating site-wide icon can ship slightly ahead of the chat itself being fully ready, as a "coming soon" if useful — Vishnu's call.
