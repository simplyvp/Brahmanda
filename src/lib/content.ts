import { getCollection, type CollectionEntry, type CollectionKey } from 'astro:content';

/**
 * The draft gate.
 *
 * Every entry still carries `status: draft | verified` in its frontmatter —
 * that is the internal ledger for the fact-checking pass, and /review still
 * lists everything unverified.
 *
 * ENFORCE_VERIFICATION is the master switch (decision 2026-07-07: fact-check
 * later, publish everything for now, show no draft marks in the UI):
 *
 * - false (current): all content renders everywhere, including production
 *   builds; no DRAFT badges or amber dots appear anywhere in the UI.
 * - true: production builds contain only verified entries; dev shows drafts
 *   with badges for review. Flip this back when the fact-checking pass begins.
 */
export const ENFORCE_VERIFICATION = false;

/** Whether the UI should mark unverified entries (badges, amber dots). */
export const SHOW_DRAFTS = ENFORCE_VERIFICATION && import.meta.env.DEV;

type Statused = { data: { status: 'draft' | 'verified' } };

export function isVisible(entry: Statused): boolean {
  if (!ENFORCE_VERIFICATION) return true; // publish everything; status stays internal
  return SHOW_DRAFTS || entry.data.status === 'verified';
}

/** getCollection with the draft gate applied. Use this in all browsing UI. */
export async function getVisible<C extends CollectionKey>(
  collection: C,
): Promise<CollectionEntry<C>[]> {
  const entries = await getCollection(collection);
  return entries.filter((e) => isVisible(e as unknown as Statused));
}

export type KinRelation = 'consort' | 'parent' | 'child' | 'sibling';
export type KinEdge = { a: string; b: string; relation: KinRelation; note?: string };

const INVERSE: Record<KinRelation, KinRelation> = {
  consort: 'consort',
  parent: 'child',
  child: 'parent',
  sibling: 'sibling',
};

/**
 * Kin edges across all deities, deduplicated and symmetric. Frontmatter
 * authors each edge once (either direction); this derives the rest.
 * Edge `{a, b, relation}` reads: b is a's <relation>.
 */
export async function getKinGraph(): Promise<KinEdge[]> {
  const deities = await getVisible('deities');
  const seen = new Set<string>();
  const out: KinEdge[] = [];
  for (const d of deities) {
    for (const k of d.data.kin ?? []) {
      const key = [d.id, k.deity.id].sort().join('~') + '~' + [k.relation, INVERSE[k.relation]].sort().join('~');
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ a: d.id, b: k.deity.id, relation: k.relation, note: k.note });
    }
  }
  return out;
}

/** All drafts across publishable collections — powers the /review page. */
export async function getAllDrafts() {
  const keys = ['deities', 'forms', 'stories', 'temples', 'images', 'texts', 'verses', 'schools', 'philosophers', 'lokas', 'mantras'] as const;
  const out: { collection: string; entry: CollectionEntry<(typeof keys)[number]> }[] = [];
  for (const key of keys) {
    const entries = await getCollection(key);
    for (const entry of entries) {
      if (entry.data.status === 'draft') out.push({ collection: key, entry });
    }
  }
  return out;
}
