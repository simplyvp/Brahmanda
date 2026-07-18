import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Every publishable entry carries a status. Nothing with status "draft"
 * is rendered by the public browsing UI — the gate lives in src/lib/content.ts
 * and is enforced at build time.
 */
const status = z.enum(['draft', 'verified']);

/**
 * A deity's mount, given real presence on the page (name, what it is, what
 * it represents) instead of a footnote. Forms may override the deity's —
 * some forms carry a different mount (Durga's lion vs Parvati's Nandi).
 */
const vahana = z.object({
  name: z.string(),
  sanskrit: z.string().optional(),
  represents: z.string(), // one line on what the mount means
});

/**
 * An āyudha — an object the deity holds (conch, discus, flute, noose).
 * Rendered as an interactive loadout on the god page: each one carries its
 * one-line meaning, so the idol is explored, not just watched.
 */
const ayudha = z.object({
  name: z.string(),
  sanskrit: z.string().optional(),
  represents: z.string(),
});

/** A Purana, epic, agama, regional tradition, or modern reference a claim cites. */
const traditions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/traditions' }),
  schema: z.object({
    name: z.string(),
    type: z.enum([
      'purana',
      'itihasa',
      'veda-brahmana',
      'kavya',
      'agama',
      'regional',
      'temple-record',
      'academic',
    ]),
    description: z.string().optional(),
  }),
});

/**
 * A loka — one of the fourteen worlds of Puranic cosmology, or one of the
 * eternal abodes beyond them (zone "beyond": Vaikuntha, Kailasa, Manidvipa,
 * Svananda-dhama). `order` sorts the vertical descent top → bottom.
 */
const lokas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/lokas' }),
  schema: z.object({
    name: z.string(),
    sanskrit: z.string().optional(),
    zone: z.enum(['beyond', 'upper', 'earth', 'lower']),
    order: z.number(), // 1 = topmost
    residents: z.string(), // one line: who dwells here
    sources: z.array(z.string()).min(1),
    status,
  }),
});

/**
 * A kin edge, authored one direction only (the helper in src/lib/content.ts
 * derives the inverse): `relation` is what the *referenced* deity is to this
 * one. `note` carries tradition variants honestly (e.g. Devi-as-Parvati).
 */
const kin = z.object({
  deity: reference('deities'),
  relation: z.enum(['consort', 'parent', 'child', 'sibling']),
  note: z.string().optional(),
});

/** Top-level deity (e.g. Vishnu). tier 1 = deep coverage, tier 2 = stub depth. */
const deities = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/deities' }),
  schema: z.object({
    name: z.string(),
    sanskrit: z.string().optional(),
    epithet: z.string().optional(),
    line: z.string().optional(), // ≤9-word poetic line for the mandala surface
    tier: z.union([z.literal(1), z.literal(2)]),
    glyph: z.string(), // path under /public — iconographic placeholder or mark
    loka: reference('lokas').optional(), // where this deity is stationed in the cosmology
    lokaNote: z.string().optional(), // honest caveat, e.g. "beyond the fourteen" or list variants
    vahana: vahana.optional(),
    ayudhas: z.array(ayudha).optional(),
    kin: z.array(kin).optional(),
    status,
  }),
});

/** An avatar/form/manifestation of a deity, with its own meaning. */
const forms = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/forms' }),
  schema: z.object({
    name: z.string(),
    sanskrit: z.string().optional(),
    deity: reference('deities'),
    group: z.string().optional(), // e.g. "Dashavatara"
    order: z.number().optional(), // position within the group
    represents: z.string(), // one-line meaning; body elaborates
    iconography: z.string().optional(),
    listVariantNote: z.string().optional(), // e.g. Buddha vs Balarama in avatar lists
    glyph: z.string(),
    vahana: vahana.optional(), // overrides the parent deity's where a form rides differently
    ayudhas: z.array(ayudha).optional(),
    status,
  }),
});

/**
 * A mythological account. When traditions conflict, each version is its own
 * story file sharing a variantGroup — the UI renders them side by side,
 * each labeled with its tradition. Never silently pick one.
 */
const stories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/stories' }),
  schema: z.object({
    title: z.string(),
    deity: reference('deities').optional(),
    form: reference('forms').optional(),
    tradition: reference('traditions'),
    citation: z.string(), // e.g. "Bhagavata Purana, Skandha 8, chapters 24"
    variantGroup: z.string().optional(),
    status,
  }),
});

/**
 * A real, visitable temple linked to a specific form, or to a deity
 * directly (e.g. a jyotirlinga is Shiva's, not one narrative form's).
 * If no verified temple exists, the UI shows "temple documentation
 * pending" — we never invent one.
 */
const temples = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/temples' }),
  schema: z
    .object({
      name: z.string(),
      form: reference('forms').optional(),
      deity: reference('deities').optional(),
      place: z.string(),
      state: z.string().optional(),
      country: z.string().default('India'),
      lat: z.number().optional(),
      lng: z.number().optional(),
      sources: z.array(z.string()).min(1), // no citation, no draft
      status,
    })
    .refine((t) => t.form || t.deity, { message: 'temple needs a form or a deity' }),
});

/**
 * Images live as data entries so license + attribution are mandatory,
 * not an afterthought. One JSON file per image (the filename is the id);
 * `target` points at the deity/form/temple the image depicts. Until an
 * image with acceptable licensing exists for an entity, the UI falls
 * back to that entity's iconographic glyph.
 */
const images = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/images' }),
  schema: z.object({
    target: z.object({
      collection: z.enum(['deities', 'forms', 'temples', 'texts', 'philosophers']),
      id: z.string(),
    }),
    src: z.string(), // /public path or a Wikimedia Commons file URL
    license: z.string(), // e.g. "Public domain", "CC BY-SA 4.0"
    attribution: z.string(), // artist / photographer / "Unknown, via ..."
    source: z.string(), // where it was obtained, e.g. Commons file page URL
    status,
  }),
});

/**
 * A single verse/mantra of a text — the unit the stepped reader plays
 * (docs/ROADMAP.md, V-series). One file per verse under
 * verses/<text-id>/NN.md so a text's verses sit together and `order`
 * sorts the reading. `meaning` is our own plain-language rendering
 * written from the Sanskrit: published translations are consulted and
 * cited in `sources`, never reproduced.
 */
const verses = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/verses' }),
  schema: z.object({
    text: reference('texts'),
    order: z.number(), // 1-based position within the text
    devanagari: z.string(),
    transliteration: z.string(), // IAST
    meaning: z.string(), // our own rendering, a few short sentences
    note: z.string().optional(), // one quiet line of context after the meaning
    concepts: z.array(z.string()).optional(), // graph tags: 'om', 'turiya', …
    citation: z.string(), // e.g. "Māṇḍūkya Upaniṣad, mantra 1"
    sources: z.array(z.string()).min(1),
    status,
  }),
});

/* ---- the Darshana side: texts, schools, philosophers ---- */

/**
 * A foundational text — Veda, Upanishad, sutra, epic. `periodStart` is an
 * approximate composition year (negative = BCE) used only to place the
 * entry on the timeline; `period` is the honest human-readable range.
 */
const texts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/texts' }),
  schema: z.object({
    name: z.string(),
    sanskrit: z.string().optional(),
    category: z.enum(['veda', 'upanishad', 'itihasa', 'sutra', 'gita', 'other']),
    veda: z.string().optional(), // for an upanishad: which Veda it attaches to
    period: z.string(), // e.g. "c. 800–500 BCE (contested)"
    periodStart: z.number(), // approx year for ordering; negative = BCE
    coreIdea: z.string(), // one line
    sources: z.array(z.string()).min(1),
    status,
  }),
});

/** A school of thought — the six darshanas, Vedanta subschools, nastika traditions. */
const schools = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/schools' }),
  schema: z.object({
    name: z.string(),
    sanskrit: z.string().optional(),
    category: z.enum(['astika', 'nastika', 'vedanta-subschool']),
    founderFigure: z.string().optional(), // traditional attribution, flagged as such
    keyText: z.string().optional(),
    coreIdea: z.string(),
    period: z.string(),
    periodStart: z.number(),
    sources: z.array(z.string()).min(1),
    status,
  }),
});

/** A philosopher on the timeline. Quotes only with a named source. */
const philosophers = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/philosophers' }),
  schema: z.object({
    name: z.string(),
    sanskrit: z.string().optional(),
    period: z.string(), // e.g. "c. 788–820 CE (trad.); 8th c. CE (scholarly)"
    periodStart: z.number(),
    school: reference('schools').optional(),
    epithet: z.string().optional(), // e.g. "the great reconciler"
    coreClaim: z.string().optional(), // the doctrine in one sentence, shown before the biography
    contributions: z.array(z.string()).min(1), // key ideas, short phrases
    /* works carry real content, not a bibliography line — where a thinker
     * left short-form verse (Bhaja Govindam, a doha, a kirtan), a sourced
     * excerpt renders as an "in their own words" module. */
    works: z
      .array(
        z.object({
          title: z.string(),
          note: z.string().optional(), // what it is / why it matters, one line
          excerpt: z.string().optional(), // a short sourced verse/passage, in their own words
          excerptSource: z.string().optional(), // required in practice when excerpt is present
        }),
      )
      .optional(),
    quotes: z.array(z.object({ text: z.string(), source: z.string() })).optional(),
    /* where they taught, the four mathas, etc. — same lat/lng pattern as temples */
    places: z
      .array(z.object({ name: z.string(), lat: z.number(), lng: z.number(), note: z.string() }))
      .optional(),
    sources: z.array(z.string()).min(1),
    status,
  }),
});

/* ---- Phase 2 stubs — schema present, content intentionally empty. ----
 * Mantra, ritual (prayer method), and symbol entries will attach to a
 * deity or form exactly the way stories and temples do, so adding phase 2
 * content requires no re-architecture. */

/**
 * A mantra ships text-first: Devanagari, transliteration, translation, all
 * cited. Audio is optional and carries the same mandatory provenance the
 * images collection enforces — a wrongly pronounced or misattributed chant
 * is the audio equivalent of a hallucinated temple. No clean license and
 * attribution chain, no audio; the mantra ships text-only instead.
 */
const mantras = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/mantras' }),
  schema: z
    .object({
      name: z.string(),
      deity: reference('deities').optional(),
      form: reference('forms').optional(),
      tradition: reference('traditions').optional(),
      sanskrit: z.string(), // Devanagari
      transliteration: z.string(),
      translation: z.string(),
      audio: z.string().optional(), // /public path or hosted URL
      audioLicense: z.string().optional(), // e.g. "Public domain", "CC BY-SA 4.0"
      audioAttribution: z.string().optional(), // reciter/source, "Unknown, via ..."
      audioSource: z.string().optional(), // where it was obtained
      sources: z.array(z.string()).min(1), // textual citation, same as everywhere else
      status,
    })
    .refine((m) => !m.audio || (m.audioLicense && m.audioAttribution && m.audioSource), {
      message: 'mantra audio needs license + attribution + source, same as images',
    }),
});

const rituals = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/rituals' }),
  schema: z.object({
    name: z.string(),
    deity: reference('deities').optional(),
    form: reference('forms').optional(),
    tradition: reference('traditions').optional(),
    status,
  }),
});

const symbols = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/symbols' }),
  schema: z.object({
    name: z.string(),
    deity: reference('deities').optional(),
    form: reference('forms').optional(),
    status,
  }),
});

export const collections = {
  traditions,
  lokas,
  deities,
  forms,
  stories,
  temples,
  images,
  verses,
  texts,
  schools,
  philosophers,
  mantras,
  rituals,
  symbols,
};
