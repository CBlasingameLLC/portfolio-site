import { getCollection, type CollectionEntry } from 'astro:content';
import { showDrafts } from '../config/stage';

export type Resource = CollectionEntry<'resources'>;

/** Drafts (tools nobody else can open yet) are visible in dev and on previews only. */
export async function publishedResources(): Promise<Resource[]> {
  const all = await getCollection('resources', ({ data }) => showDrafts || !data.draft);
  return all.sort((a, b) => a.data.order - b.data.order);
}
