import { getCollection, type CollectionEntry } from 'astro:content';

export type Resource = CollectionEntry<'resources'>;

/** Drafts (tools nobody else can open yet) are visible in `astro dev` only. */
export async function publishedResources(): Promise<Resource[]> {
  const all = await getCollection('resources', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => a.data.order - b.data.order);
}
