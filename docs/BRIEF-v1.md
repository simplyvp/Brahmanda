# Brahmāṇḍa — v1 Brief (revised; project renamed from "Devata Archive" 2026-07-07, see v2 plan for the loka cosmology + 3D Darshana)

**Date:** 2026-07-07 · **Owner:** Vishnu · **Scope set by:** Fable, per Vishnu's direction

## The idea

One site, two rivers. The archive showcases **Indian religion and spirituality** as two intertwined but distinct experiences:

- **देवता · Devata** — the gods. The living pantheon: deities, their forms and avatars, the stories with their traditions named, and real temples. Visual, image-forward, explored on a draggable dark canvas (phantom.land energy, mythological soul).
- **दर्शन · Darshana** — the ways of seeing. Indian philosophy: the Vedas and Upanishads, the schools (darshanas), and the philosophers on a timeline from the Rigveda's poets to the twentieth century.

## The landing

A full-screen WebGL (three.js) split. Left half burns warm — ember, vermilion, temple-fire — for Devata. Right half runs cool — indigo, ash, moonlight — for Darshana. The seam between them breathes. Hovering a side wakes it; clicking wipes the screen in that side's element (fire / ink) and enters the realm. No scroll, no menu, two doors.

## Scope for this v1 iteration

### Religion (Devata)

**Tier 1, deep** — Vishnu (done: full Dashavatara), **Shiva**, **Devi**, **Ganesha**, **Brahma**:
forms with meanings, stories with tradition + citation (conflicts side by side), temples with sources.

**Tier 2, stub depth** — Hanuman, Murugan, Lakshmi, Saraswati, Surya, Indra, Ayyappan, Agni:
deity entry, one-paragraph meaning, a temple or two where genuinely documentable ("pending" where not — Indra and Agni will honestly have few).

**Imagery** — public-domain / freely-licensed images (Wikimedia Commons; Raja Ravi Varma and temple-art traditions are rich here) for as many deities and forms as licensing allows, each with stored license + attribution + source URL. Glyph placeholders remain wherever licensing is unclear. **No AI-generated deities.**

### Philosophy (Darshana)

- **Texts:** the four Vedas; the principal Upanishads (~11); Bhagavad Gita, Brahma Sutras, Yoga Sutras. Dating uses mainstream scholarly ranges, marked "c." and flagged where contested.
- **Schools:** the six astika darshanas (Samkhya, Yoga, Nyaya, Vaisheshika, Mimamsa, Vedanta) + Vedanta's great subschools (Advaita, Vishishtadvaita, Dvaita) + the nastika traditions (Charvaka, Jainism, Buddhism) — each with founder-figure, key text, core idea.
- **Philosophers (~16):** Yajnavalkya, Kapila, the Buddha, Mahavira, Patanjali, Nagarjuna, Gaudapada, Adi Shankara, Ramanuja, Madhva, Abhinavagupta, Kabir, Chaitanya, Ramakrishna, Vivekananda, Ramana Maharshi, Aurobindo — dates, school, contributions, works; quotes only with a named source.
- **Experience:** a scroll-driven river of time through six eras (Vedic → Upanishadic → Shramana & Epic → Darshana systematization → Vedanta & Bhakti → Modern), texts and thinkers surfacing along the flow; a darshana map showing the school landscape at a glance.

## Unchanged non-negotiables (from the original brief)

1. `status: draft | verified` on every entry; **drafts never render in a production build** (gate in `src/lib/content.ts`); `/review` is the verification queue. Everything new ships as `draft` for Vishnu's review.
2. No citation, no draft. Conflicting traditions render side by side, labeled. No invented temples — "documentation pending" instead. Images carry mandatory license/attribution.
3. Content is plain files; a non-engineer can maintain it.

## Still out of scope

Mantras, prayer methods, symbols (phase 2 — schemas already stubbed) · accounts · search · multi-language.

## Definition of done for this iteration

- Landing split works and is genuinely striking; both realms reachable.
- Religion canvas shows the full pantheon above (5 deep + 8 stubs) with real imagery where licensed.
- Philosophy timeline covers texts, schools, philosophers as scoped.
- All new content `draft`, citable, visible in `/review`; production build stays clean of drafts.
