import { getCollection, type CollectionEntry, type CollectionKey } from 'astro:content';

/**
 * The draft gate.
 *
 * In a production build (`astro build`), only entries with status "verified"
 * exist as far as the browsing UI is concerned — drafts are filtered out here,
 * before any page or component sees them, so unverified content cannot leak
 * into the published site.
 *
 * In local dev (`astro dev`), drafts ARE shown, marked with a DRAFT badge,
 * so the archive can be reviewed in situ. The /review page lists every draft
 * with its citations for the verification pass.
 */
export const SHOW_DRAFTS = import.meta.env.DEV;

type Statused = { data: { status: 'draft' | 'verified' } };

export function isVisible(entry: Statused): boolean {
  return SHOW_DRAFTS || entry.data.status === 'verified';
}

/** getCollection with the draft gate applied. Use this in all browsing UI. */
export async function getVisible<C extends CollectionKey>(
  collection: C,
): Promise<CollectionEntry<C>[]> {
  const entries = await getCollection(collection);
  return entries.filter((e) => isVisible(e as unknown as Statused));
}

/** All drafts across publishable collections — powers the /review page. */
export async function getAllDrafts() {
  const keys = ['deities', 'forms', 'stories', 'temples', 'images', 'texts', 'schools', 'philosophers', 'lokas'] as const;
  const out: { collection: string; entry: CollectionEntry<(typeof keys)[number]> }[] = [];
  for (const key of keys) {
    const entries = await getCollection(key);
    for (const entry of entries) {
      if (entry.data.status === 'draft') out.push({ collection: key, entry });
    }
  }
  return out;
}
