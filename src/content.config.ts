import { defineCollection, reference, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

/**
 * Every publishable entry carries a status. Nothing with status "draft"
 * is rendered by the public browsing UI — the gate lives in src/lib/content.ts
 * and is enforced at build time.
 */
const status = z.enum(['draft', 'verified']);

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

/** Top-level deity (e.g. Vishnu). tier 1 = deep coverage, tier 2 = stub depth. */
const deities = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/deities' }),
  schema: z.object({
    name: z.string(),
    sanskrit: z.string().optional(),
    epithet: z.string().optional(),
    tier: z.union([z.literal(1), z.literal(2)]),
    glyph: z.string(), // path under /public — iconographic placeholder or mark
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
 * A real, visitable temple linked to a specific form.
 * If no verified temple exists for a form, the UI shows
 * "temple documentation pending" — we never invent one.
 */
const temples = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/temples' }),
  schema: z.object({
    name: z.string(),
    form: reference('forms'),
    place: z.string(),
    state: z.string().optional(),
    country: z.string().default('India'),
    lat: z.number().optional(),
    lng: z.number().optional(),
    sources: z.array(z.string()).min(1), // no citation, no draft
    status,
  }),
});

/**
 * Images live as data entries so license + attribution are mandatory,
 * not an afterthought. `target` points at the deity/form/temple the image
 * depicts. Until a public-domain image is verified for an entity, the UI
 * falls back to that entity's iconographic glyph.
 */
const images = defineCollection({
  loader: file('./src/content/images/images.json'),
  schema: z.object({
    id: z.string(),
    target: z.object({
      collection: z.enum(['deities', 'forms', 'temples']),
      id: z.string(),
    }),
    src: z.string(), // /public path or a Wikimedia Commons file URL
    license: z.string(), // e.g. "Public domain", "CC BY-SA 4.0"
    attribution: z.string(), // artist / photographer / "Unknown, via ..."
    source: z.string(), // where it was obtained, e.g. Commons file page URL
    status,
  }),
});

/* ---- Phase 2 stubs — schema present, content intentionally empty. ----
 * Mantra, ritual (prayer method), and symbol entries will attach to a
 * deity or form exactly the way stories and temples do, so adding phase 2
 * content requires no re-architecture. */

const mantras = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/mantras' }),
  schema: z.object({
    name: z.string(),
    deity: reference('deities').optional(),
    form: reference('forms').optional(),
    tradition: reference('traditions').optional(),
    status,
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
  deities,
  forms,
  stories,
  temples,
  images,
  mantras,
  rituals,
  symbols,
};
