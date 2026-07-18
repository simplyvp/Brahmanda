# Brahmāṇḍa — Design Inspiration Catalog

A working reference of every animation and experience pattern borrowed for this project: where it comes from, what it does, and where Brahmāṇḍa uses (or plans to use) it. Keep this file updated as new references arrive.

---

## 1. himachal.cloud (by liquidink.design)

The strongest single reference for the **Loka Yatra**.

| Pattern | What it does | Where Brahmāṇḍa uses it |
|---|---|---|
| Scroll-as-travel | Vertical scroll moves a WebGL camera through a 3D dusk landscape along a glowing golden path — scrolling is *journeying*, not paging | Loka Yatra descent through the fourteen worlds; Darshana River of Time (camera on a spline) |
| Story stations | The camera arrives at 3D "stops" (a dish on a lake, a temple on a ridge) where content appears, then travels on | Loka bands: each world is a station where its resident gods appear |
| Waypoint dot rail | Right-edge column of dots marking journey progress; current stop highlighted | Loka rail (18 dots, click-to-jump); era rail on the River of Time |
| Atmosphere-first palette | Dusk gradient sky, silhouetted terrain, glowing accents — light *is* the navigation cue | Per-loka palette morphing (gold ether → sky → ember earth → jeweled dark) |
| Firefly particles | Slow drifting warm particle motes give the scene life | Already in the pantheon web view (embers); adapted per loka tier |
| Mouse-pill scroll cue | Animated mouse outline bottom-left teaching the interaction | Scroll cues on Yatra + deity pages |
| Sound toggle | Corner audio control, ambience opt-in | Mantra sound layer toggle |
| Minimal corner chrome | Site name TL, credit TR, nothing else competes with the world | All Brahmāṇḍa realm pages |

## 2. pahari.vercel.app (Swaraj Singh)

The reference for **art galleries and manuscript warmth**.

| Pattern | What it does | Where Brahmāṇḍa uses it |
|---|---|---|
| Floating sphere/cylinder gallery | Miniature paintings float in a 3D cloud orbiting the camera; scroll/drag rotates the constellation of images | Deity-page floating art galleries (each god's paintings orbit) |
| View-mode toggle pill | "Change the View: sphere / cylinder" — one control, two spatial arrangements | Deity gallery ring/cloud toggle (nice-to-have); Devata loka-view ↔ web-view switch pill |
| Parchment world | Aged-paper texture, etched cloud/mountain corner illustrations, deep green serif type — a *light* theme that still feels ancient | Optional "manuscript" treatment for Darshana text cards / era interludes |
| Title-behind-content | The wordmark sits at center while artwork floats in front of it | Deity-page hero name behind the gallery |
| Narrative nav | Collection / History / Making-Of — three lenses on one subject | Future: deity pages could gain Story / Art / Temples tabs |

## 3. cobloc.archi

The reference for **HUD chrome and utility personality** (see screenshot in project chat).

| Pattern | What it does | Where Brahmāṇḍa uses it |
|---|---|---|
| Corner-pinned HUD | Menu TL, contact TR, locale/lang toggles, copyright + socials pinned to corners; center stays pure canvas | Realm chrome layout (already partly adopted) |
| Dual-timezone clock | "France, 15:19 / Bénin, 14:19" widget — grounding + personality | Later-list: panchang/tithi or IST clock widget |
| Radial image graph | Images spread radially from a crosshair center with hairline connective lines | Pantheon web view (already built); crosshair center → our ॐ node |
| Mono uppercase micro-labels | All chrome text is small caps mono — content imagery carries all the color | Site-wide chrome typography (adopted) |
| Muted sound icon | Speaker-off glyph, audio as opt-in | Mantra sound toggle states |
| Utility pills | "Accès client", language switch — flat, bordered, right-aligned | Pill system (adopted) |

## 4. k95.it/en

The reference for **typographic play and loaders**.

| Pattern | What it does | Where Brahmāṇḍa uses it |
|---|---|---|
| Doubled/stretched display type | Headlines render with doubled letters ("AAllll WWoorrkkss") creating a glitch rhythm on hover/transition | Era + loka heading hover states (letters stretch/double briefly) |
| Rings spiral loader | Concentric rings motif as loading/transition device | Mandala/rings page-transition loader (pairs with Maya dissolve) |
| SCROLL prompt | Explicit, styled scroll instruction | Journey cue on Yatra/River |
| Image-led work grid + category tags | Cards are image-first with tiny mono tags | Darshana image-first event cards (image leads, tag chips: VEDA / THINKER) |
| Full-screen hamburger overlay | Menu as a full-canvas moment | Later: global menu overlay if nav grows |

## 5. phantom.land (original v1 reference)

| Pattern | What it does | Where Brahmāṇḍa uses it |
|---|---|---|
| Draggable dark canvas | Content on a pannable plane, not a scrolling page | Pantheon web view (built) |
| Image-forward tiles, hover metadata | Picture leads; name/tags appear in small caps mono on hover | Node tiles (built) |
| World-clock + sound personality | Small live widgets that make a site feel inhabited | With cobloc's clock → later-list widget |

## 6. Loka diagram references (content-side)

- **iskcon-truth.com fourteen-worlds** — vertical stack of the 14 worlds; cosmic egg / lotus framing; Virāṭ-rūpa body mapping (Atala at the waist … Pātāla at the soles). → The Yatra's vertical order, zone grouping, and residents lines follow this Bhagavata framing (Canto 5, chs. 16–26).
- **YouTube loka explainer (user-supplied)** — same tradition; used as the placement reference for which god lives where. All placements ship as drafts for review against it.
- Design takeaway: the fourteen worlds read best as **one continuous vertical descent** with Earth (Bhūloka) as the hinge — above it, light thins into subtlety; below it, light becomes jewel-glow in darkness (Pātāla is lit by gems on serpent hoods, not the sun — Bhagavata 5.24.13).

## 7. User-shortlisted immersive concepts (from the Gemini ideation)

**In this version:**
- **Karma ripples** — touching a node pulses light along its connection lines; cause-and-effect made visible (`src/scripts/karma.ts`).
- **Maya dissolve** — noise-driven WebGL dissolve/heat-haze as the transition language; the world assembles out of shimmer (`src/components/MayaImage.astro`).
- **Mantra sound layer** — synthesized tanpura drone + interaction chimes + Om swell on deity pages, corner toggle, muted by default (`src/scripts/sound.ts`).

**Parked (later list):** Pancha Bhoota elemental theming per loka · Vishwaroopa 360 cosmic zoom · Dialogues content type (Nachiketa–Yama; the Gita staged as conversation) · shadow-puppet/AR storytelling · projection-cycling Trimurti murti · panchang/tithi HUD widget.

## 8. Darshana 3D concepts (user-supplied, adopted)

- **Cosmic Constellation** — schools as stars in two nebulae (āstika amber / nāstika indigo); hover strings line connections + one-line cards; click zooms the camera into the star, resolving its texts and thinkers as satellites. Text always in HTML overlays above the canvas, never rasterized in WebGL.
- **Deconstructive Timeline River** — vertical scroll drives the camera horizontally along a CatmullRom spline through cinematic era zones (Vedic dust + light beams; the environment splitting at the Śramaṇa break; dense node-fields for the Age of Systems); floating manuscript-image planes with mouse-ripple distortion as "memory fragments"; chromatic-aberration flash on era thresholds; "step into this era" deep-dives.

## 9. New references (added 2026-07-10)

| Pattern | What it does | Where Brahmāṇḍa might use it |
|---|---|---|
| Content-anchored minigame + Locker | cloudstudio.es/play — a single arcade minigame ("Dot Shot") bolted onto a portfolio: dark modal on pastel field, score/lives HUD, unlockable cosmetics "Locker" | If a Loka Yatra minigame happens (navigate/descend the 14 worlds), this is the polish bar — but only if it teaches the cosmology, not generic arcade filler. See `BRIEF_Playground_Dual_Cursors.md` (Projects/Brahmanda) |
| Scroll/hover technique menu | roshan-sahu.com — not one effect but a playground of techniques: depth scroll (z-axis gallery), 3D-scroll model transforms, hover-triggered infinite-scroll background swap, interactive 2D "immersive sphere," scroll-driven SVG path reveal, video-as-scroll. GSAP + Three.js/R3F | Pull individual techniques into deity pages/pantheon web as needed — don't import the whole toolkit at once |
| Drag-scrub year timeline + cluster zoom | dorot.tali.org.il — continuous year-axis (not era buckets), dense clusters zoom in on approach, category filters, globe view, bookmarking, AI guide | Complements, not replaces, the Deconstructive Timeline River above: the River is the cinematic journey; a Dorot-style cluster-zoom could be the fallback/detail view for dense eras (Age of Systems currently crams in) once inside a river zone. Full writeup: `BRIEF_Darshana_Timeline_Redesign.md` (Projects/Brahmanda) |
| Glossy chrome type + CRT/glitch overlay + grid-HUD | planetooote.tote.co.jp — deep-space "target lock" radar UI (crosshair reticle, TOP/BOTTOM/LEFT/RIGHT corner labels, minimap), reflective 3D chrome typography, scanline/glitch distortion over content | Unresolved — flagged by Vishnu as "crazy, wonder how to incorporate without the funky." The grid-HUD/corner-label framing fits the existing corner-chrome language (cobloc.archi, already adopted). The glitch/chrome type is the harder fit against Brahmāṇḍa's spare, declarative voice — candidate: use chrome/reflective material and scanline *sparingly*, as a one-time reveal moment (e.g. entering an eternal abode), not as ambient site-wide texture. Needs a real decision, not a default yes |
